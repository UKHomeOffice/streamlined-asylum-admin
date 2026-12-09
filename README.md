# Send information for your asylum claim

Send information for your asylum claim (SAA) is built using the [HOF (Home Office Forms) framework](https://github.com/UKHomeOfficeForms/hof).

It allows a person who has claimed asylum, or someone helping them, to update details or send evidence for an existing claim. After verifying their email address, the user can:

- send evidence to help their claim
- update personal details
- add or remove a dependant
- tell us that someone on the claim has died

The user can review their answers before submitting. Progress is saved for 7 days, and uploaded documents are stored using File Vault.

## Contents

1. [Install and run](#install-and-run)
2. [Environment variables](#environment-variables)
3. [Skip email verification](#skip-email-verification)
4. [Journeys and routes](#journeys-and-routes)
5. [Session timeout and error pages](#session-timeout-and-error-pages)
6. [Pausing the service](#pausing-the-service)
7. [Microservices](#microservices)
8. [Testing](#testing)
9. [Deployment](#deployment)
10. [Maintainer notes](#maintainer-notes)

## Install and run

### Prerequisites

- [Node.js](https://nodejs.org/en/) - for the supported version see `engines.node` in [package.json](package.json)
- [Yarn](https://classic.yarnpkg.com/) 1.x
- [Redis server](https://redis.io/download) running on the default port `6379`. Redis stores sessions and email verification tokens.
- [hof-rds-api](https://github.com/UKHomeOffice/hof-rds-api) running locally for the SAA service, to save and resume applications

On macOS, Redis can be installed and started with:

```bash
brew install redis
brew services start redis
redis-cli ping
```

`PONG` confirms that Redis is running.

### GOV.UK Notify

A GOV.UK Notify API key is needed to send verification and submission emails. Save it as `NOTIFY_KEY` in your `.env` file.

> **Note:** In non-production environments, any email address used for testing must be added to the appropriate GOV.UK Notify team or guest list. Otherwise Notify rejects the request and the user is shown the invalid team email page.

### Run the application

Clone this repository, then:

```bash
cd streamlined-asylum-admin
touch .env
yarn install
yarn start:dev
```

Then visit [http://localhost:8080/](http://localhost:8080/) for the start page.

## Environment variables

Create a `.env` file in the root directory. Do not commit it. Values for shared credentials are available from the HOF team.

### Core

| Variable | Description |
|---|---|
| `NODE_ENV` | Set to `development` for local development. HOF shows debug output in development mode. |
| `SESSION_SECRET` | Secret used to sign and encrypt sessions. Must be exactly 32 bytes. |
| `SESSION_TTL` | Session length in seconds. Defaults to `1800` (30 minutes). |
| `REDIS_HOST` / `REDIS_PORT` | Redis connection. Defaults to `127.0.0.1:6379`. |
| `LOG_LEVEL` | Set to `debug` for more verbose logging. |

### GOV.UK Notify

| Variable | Description |
|---|---|
| `NOTIFY_KEY` | GOV.UK Notify API key. |
| `USER_VERIFY_EMAIL_TEMPLATE_ID` | Template for the email verification link. |
| `APPLICATION_SUBMISSION_CONFIRMATION_TEMPLATE_ID` | Template for the submission confirmation email. |
| `CASEWORKER_EMAIL` | Address that receives caseworker submission emails. |

### Data service (hof-rds-api)

| Variable | Description |
|---|---|
| `DATASERVICE_SERVICE_HOST` | Host of hof-rds-api. Defaults to `127.0.0.1`. |
| `DATASERVICE_SERVICE_PORT_HTTPS` | Port of hof-rds-api. Defaults to `10443`. |
| `DATASERVICE_USE_HTTPS` | Set to `false` to connect over HTTP, for example locally. |

### File uploads

| Variable | Description |
|---|---|
| `FILE_VAULT_URL` | URL of File Vault. |
| `KEYCLOAK_TOKEN_URL` | Keycloak token URL used to authenticate with File Vault. |
| `KEYCLOAK_CLIENT_ID` / `KEYCLOAK_CLIENT_SECRET` | Keycloak client credentials. |

### Optional

| Variable | Description |
|---|---|
| `ALLOW_SKIP` / `SKIP_EMAIL` | Skip email verification. See [Skip email verification](#skip-email-verification). |
| `SERVICE_UNAVAILABLE` | Set to `true` to pause the service. See [Pausing the service](#pausing-the-service). |
| `FEEDBACK_URL` | URL for the feedback link in the phase banner. |
| `DISALLOW_INDEXING` | Set to `true` to serve a `robots.txt` that blocks search engines. |
| `GA_4_TAG` / `GTM_TAG` | Google Analytics and Tag Manager IDs. |

## Skip email verification

You can skip email verification locally, or in branch and UAT environments, by setting:

- `ALLOW_SKIP=true`
- `SKIP_EMAIL=<test-email-address>`

When the email address entered on `/email-address` matches `SKIP_EMAIL`, the application redirects straight to:

```text
http://localhost:8080/changes/continue-to-form?token=skip
```

`ALLOW_SKIP` is only enabled in branch and UAT deployments.

## Journeys and routes

The service has two HOF apps:

| App | Base URL | Purpose |
|---|---|---|
| `common` ([apps/common](apps/common)) | `/` | Start page, claimant details and email verification |
| `saa` ([apps/saa](apps/saa)) | `/changes` | Verified journey for updating a claim, from `/changes/continue-to-form` to `/changes/declaration` |

Shared templates and Markdown page content live in [apps/common/views](apps/common/views). Page content is stored as Markdown files in [apps/common/views/content/en](apps/common/views/content/en).

The Update personal details journey uses checkbox-driven follow-up routing. See [Checkbox-driven follow-up routing](docs/multi-select-follow-ups.md) for its design, configuration and change guide.

## Session timeout and error pages

The service overrides HOF's default pages with custom content:

| Page | Template | Content | When it is shown |
|---|---|---|---|
| Session ended | `session-ended.html` | `session-ended.md` | The user selects the exit link in the timeout warning |
| Session timeout | `session-timeout.html` | `session-ended.md` | The session has expired (`/session-timeout`, HTTP 401) |
| Page not found | `404.html` | `page-not-found.md` | No route matches (HTTP 404) |
| Error | `error.html` | `error.md` | An unexpected error such as an API failure (HTTP 500). The URL does not change. |
| Cookies required | `cookie-error.html` | HOF translations | The browser does not accept cookies (HTTP 403) |
| Service unavailable | `service-unavailable.html` | `service-unavailable.md` | `SERVICE_UNAVAILABLE=true` (HTTP 503) |

### Session timeout

HOF shows a warning dialog 5 minutes before the session expires, and redirects to `/session-timeout` when it expires. By default this is after 25 and 30 minutes of inactivity.

`/session-timeout` only shows the custom page if the server session has expired. If the session is still active, for example because the service was used in another tab, HOF returns a 404 instead.

### Error details

HOF shows error stack traces on error pages when `NODE_ENV=development`. If `NODE_ENV` is unset, HOF also treats it as development, even though `config.js` defaults to `production`. That `config.js` default only affects this app's logging. Set `NODE_ENV=production` to hide stack traces.

Errors are always written to the application logs.

### Nginx error pages

Deployed environments run an nginx proxy in front of the application. By default it replaces 500, 501, 502, 503 and 504 responses with its own generic error page.

To let the custom error and service unavailable pages through, nginx is configured to only intercept the other codes:

```yaml
- name: ERROR_REDIRECT_CODES
  value: "501 502 504"
```

This is set in the nginx settings in `hof-services-config`. If you see a generic "Sorry, something went wrong" page with Back and Start again buttons, it was produced by nginx, not this application.

To check what the application returns in a deployed environment, port-forward to the `saa` container's port (`8080`). This bypasses the nginx sidecar, which listens on `10443`:

```bash
kubectl --context=<context> --namespace=<namespace> get pods
kubectl --context=<context> --namespace=<namespace> port-forward pod/<saa-pod-name> 18080:8080
```

Leave the command running, then visit http://localhost:18080 in your browser. This connects to the deployed pod, not a local instance. Press Ctrl+C to stop the port-forward.

## Pausing the service

Set `SERVICE_UNAVAILABLE` to `true` to pause the service. All requests are redirected to `/service-unavailable`. Set it back to `false` to restore access.

The value is set in `hof-services-config` and is changed by raising a PR. Follow the team's runbook for pausing the service, including the approvals required.

Pausing affects all users in that environment. Live ConfigMap changes may be overwritten by the next deployment.

## Microservices

SAA uses the following services:

- [hof-rds-api](https://github.com/UKHomeOffice/hof-rds-api) - saves and resumes applications
- [File Vault](https://github.com/UKHomeOffice/file-vault) - stores and retrieves uploaded documents
- [GOV.UK Notify](https://www.notifications.service.gov.uk) - sends verification and submission emails
- Redis - stores sessions and email verification tokens

> **Note:** You need Redis and hof-rds-api running locally to complete the main user journeys. File Vault is only needed to test document uploads.

## Testing

### Lint

```bash
yarn test:lint
```

### Unit tests

```bash
yarn test:unit
```

To run lint and unit tests together:

```bash
yarn test
```

### End-to-end tests

End-to-end tests use Playwright with `playwright-bdd`:

```bash
yarn test:e2e
```

Other options include `yarn test:e2e:headed`, `yarn test:e2e:debug` and `yarn test:e2e:report`. See the [E2E test README](e2e-tests/README.md) for details.

## Deployment

The application is containerised and deployed to Kubernetes through Drone. The Kubernetes manifests are in [kube](kube), and environment-specific configuration comes from `hof-services-config`.

| Environment | Namespace |
|---|---|
| Branch | `sas-saa-branch` |
| UAT | `sas-saa-uat` |
| Staging | `sas-saa-stg` |
| Production | `sas-saa-prod` |

Redis uses persistent storage in staging and production only. The `REDIS_PERSISTENCE_*` settings are in [.drone.yml](.drone.yml).

Redis startup, liveness and readiness probes run `redis-cli -e ping`, with a
5-second timeout to tolerate brief scheduling delays. The `-e` option makes Redis
error replies fail the probe. Readiness failures remove the pod from service
endpoints; three consecutive liveness failures restart the container.

## Maintainer notes

### Application reference helper

The `generateApplicationReference` function exported by `utils/index.js` returns a promise
resolving to `COC-` followed by ten cryptographically random uppercase letters or
digits. It takes no arguments:

```js
const { generateApplicationReference } = require('./utils');

const reference = await generateApplicationReference();
```

The declaration saves the final application and its reference before sending
either email. After the save succeeds, the reference is stored in the session and
used by both emails and the confirmation page. Retries reuse the same reference.

### Dependabot auto-merge

Dependabot uses short, meaningful branch names such as `deps-hof-<hash>` and
`deps-patch-minor-<hash>`. Group hashes are appended automatically by Dependabot.
Branch names are capped at 27 characters using `pull-request-branch-name.max-length`.
This leaves room for the longest Kubernetes resource prefix with `APP_NAME=saa`,
keeping branch-derived names within 63 characters. Longer names are shortened
with a hash; exceptionally long dependency names may become hash-only branches
and are not eligible for auto-merge.
The `deps` commit-message prefix is independent of branch naming and is retained.

The auto-merge job accepts `deps-...`, `dependabot-...`, and `dependabot/...`
branches authored by Dependabot. For `deps-...` branches, it provides a temporary
event file with a standard `dependabot/npm_and_yarn/...` branch name to
`dependabot/fetch-metadata`. The official action bundle is checked out at a pinned
commit without persisted credentials (no PR code is checked out) and run in a
shell process that sets `GITHUB_EVENT_PATH` after the runner has initialised the
step. A step-level override is insufficient because the runner restores this
reserved variable before launching actions. This adapter assumes npm updates at
the repository root; update it if more ecosystems or directories are added. The actual PR,
commit SHA, and signature verification are unchanged. Approval still requires
patch/minor metadata with no maintainer changes.

Drone accepts `deps-*` branches. Deployment retains general sanitisation for
engineering branches but no longer rewrites Dependabot-specific names. New
Dependabot group names survive sanitisation unchanged. Configuration changes
apply to newly created branches; existing long branches are not renamed.
Tear down deployments created with the old `dependabot-pr-...` rewrite before
adopting the updated deployment script; otherwise they need manual cleanup
under their original resource names.

The workflow uses `pull_request`, because GitHub blocks `pull_request_target` on public repositories by default. Dependabot-triggered runs can only read Dependabot secrets, so `DEPENDABOT_APPROVER_APP_ID` and `DEPENDABOT_APPROVER_PRIVATE_KEY` must be stored under Settings → Secrets and variables → Dependabot. Existing failed runs remain failed; a new supported PR event (such as closing and reopening the PR) is needed to evaluate the updated guard.
