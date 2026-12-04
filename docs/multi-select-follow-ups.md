# Checkbox-driven follow-up routing

This document explains how SAA turns answers from a checkbox question into an ordered set of follow-up journeys. It is intended for developers maintaining or changing this journey.

## Contents

1. [Summary](#summary)
2. [Source files](#source-files)
3. [Responsibilities](#responsibilities)
4. [Concepts](#concepts)
5. [Runtime flow](#runtime-flow)
6. [Configuration reference](#configuration-reference)
7. [Session state](#session-state)
8. [Route wiring](#route-wiring)
9. [Navigation rules](#navigation-rules)
10. [Data clean-up](#data-clean-up)
11. [SAA configuration](#saa-configuration)
12. [How to make changes](#how-to-make-changes)
13. [Testing](#testing)
14. [Troubleshooting](#troubleshooting)
15. [Implementation constraints](#implementation-constraints)

## Summary

The user selects one or more options on a checkbox page. Each selected option activates one or more **sections**. The behaviour:

- sends the user to the first incomplete active section, using configured order rather than browser submission order
- marks sections complete when the user posts a configured completion route
- moves to the next incomplete section, or to the configured exit route
- prioritises newly added sections when the checkbox page is edited
- clears saved answers when sections are deselected
- supports a shared “no changes made” confirmation page
- manages Back links into dynamically reached section start pages

HOF step configuration remains responsible for page-to-page navigation *within* a section, including `next`, `forks`, local check-your-answers pages and aggregate loops.

## Source files

| File | Purpose |
|---|---|
| [`apps/saa/behaviours/multi-select-follow-ups.js`](../apps/saa/behaviours/multi-select-follow-ups.js) | Generic routing and state behaviour |
| [`apps/saa/config/configure-multi-select-follow-ups.js`](../apps/saa/config/configure-multi-select-follow-ups.js) | Attaches the behaviour and HOF route metadata to configured steps |
| [`apps/saa/config/multi-select-follow-ups-config.js`](../apps/saa/config/multi-select-follow-ups-config.js) | SAA-specific options, sections, conditions and clean-up rules |
| [`apps/saa/index.js`](../apps/saa/index.js) | SAA steps and the call to `configureMultiSelectFollowUps` |
| [`apps/saa/behaviours/require-selected-section.js`](../apps/saa/behaviours/require-selected-section.js) | SAA rule for edit journeys that leave no top-level section selected |
| [`apps/saa/sections/summary-data-sections.js`](../apps/saa/sections/summary-data-sections.js) | Final summary rows and service-specific display rules |

## Responsibilities

| Concern | Owner |
|---|---|
| Calculating active sections from checkbox values | Generic behaviour |
| Section ordering and de-duplication | Generic behaviour |
| Section start, completion, reopening and exit routing | Generic behaviour |
| Shared no-changes page routing and Back link | Generic behaviour |
| Session state for selected and completed sections | Generic behaviour |
| Unsetting configured fields for inactive sections | Generic behaviour |
| Attaching behaviour, `prereqs`, `backLinks` and `continueOnEdit` | Route configuration helper |
| Page content, fields and validation | Service |
| Page-to-page routing inside a section | Service HOF steps |
| Domain conditions, such as whether a someone-else update is required | Service configuration |
| Summary, email and output formatting | Service |
| Aggregate-specific clean-up | Service behaviours and `fieldsToUnset` |

The behaviour must not contain SAA field names, page content, summary formatting or submission logic.

## Concepts

### Option

An option maps a checkbox value to one or more sections.

```js
{
  value: 'email-address',
  order: 50,
  sections: [emailSection, photoIdentitySection]
}
```

`value` must match a value configured for the checkbox field in `apps/saa/fields/index.js`.

### Section

A section is the unit of orchestration. It has boundaries:

- `start`: route used when the section starts
- `completeOn`: route, or conditional routes, that mark the section complete
- `routes`: every route owned by the section

Example:

```js
{
  id: 'email-address',
  start: '/new-email-address',
  completeOn: '/check-your-answers-email',
  routes: ['/new-email-address', '/check-your-answers-email'],
  fieldsToUnset: [
    'old-email-address',
    'new-email-address',
    'confirm-new-email-address'
  ]
}
```

`routes` is metadata. The behaviour does not move through it in array order; HOF `next` and `forks` still define internal navigation.

### Shared section

Multiple options can reference sections with the same `id`. Active sections are de-duplicated, so the user completes a shared section once.

SAA uses this for photo identity: Address, Email address and Phone number each include `photoIdentitySection`, with `order: 100`, so it is requested once after those selected contact-detail sections.

Define a shared section once and reuse the same object to avoid conflicting definitions.

### Completion boundary

A completion boundary is a route that marks a section complete after a successful POST.

```js
completeOn: [
  {
    route: '/change-someone-else-nationality',
    condition: { field: 'change-someone-else-nationality', value: 'no' }
  },
  '/check-your-answers-someone-else-nationality'
]
```

A string completes unconditionally. An object completes only when its `condition` matches.

## Runtime flow

```mermaid
sequenceDiagram
  actor User
  participant Entry as Checkbox entry page
  participant Behaviour as MultiSelectFollowUps
  participant Session as HOF session
  participant Section as Section routes

  User->>Entry: Select options and continue
  Entry->>Behaviour: saveValues
  Behaviour->>Session: Save state and clear inactive answers
  Behaviour-->>User: Redirect to first incomplete section start
  User->>Section: Complete section pages
  Note over Section: HOF next/forks route within the section
  Section->>Behaviour: POST completion route
  Behaviour->>Session: Mark section complete
  Behaviour-->>User: Redirect to next section or exit point
```

The behaviour runs after HOF has validated and saved the current page. If HOF reports an error, orchestration state is not changed.

### Entry page

When `config.entryPoint` posts, the behaviour:

1. Reads the submitted value of `config.field`.
2. Resolves selected options and their sections.
3. Sorts sections by `order` and removes duplicate section IDs.
4. Retains completion only for sections that remain active.
5. Records added and inactive sections.
6. Unsets data and HOF step history for inactive sections.
7. Routes to the first incomplete section, or to `exitPoint`.

In edit mode, the first newly added section takes priority. This lets a user add an option from a summary without repeating completed sections.

### Section route

When another wired route posts, the behaviour checks, in this order:

1. Whether a `noChanges` rule matches.
2. Whether a completed section should reopen. This only happens when the posted route is one of its completion routes and no boundary on that route completes it.
3. Whether the route completes one or more active sections.

If none applies, the step's normal HOF `next` or `forks` decide the next page.

### Exit

When all active sections are complete, the user moves to `exitPoint`.

The exit is replaced by a summary return when the request is in edit mode or `editReturnUrl(req)` returns a value. See [Edit mode](#edit-mode).

## Configuration reference

### Top-level properties

| Property | Required | Description |
|---|---|---|
| `field` | Yes | Checkbox field containing selected option values |
| `entryPoint` | Yes | Route that submits `field` and recalculates selections |
| `exitPoint` | Yes | Route after all active sections are complete or none are selected |
| `stateKey` | No | Session key for orchestration state. Defaults to `<field>-follow-ups` |
| `options` | Yes | Option definitions |
| `deselectOn` | No | Clears every configured option when a parent-page condition matches |
| `noChangesPoint` | No | Shared page where users confirm or cancel a no-changes outcome |
| `onNoneSelected` | No | Callback when continuing from no changes removes the final selected option |
| `editReturnUrl` | No | Function returning the summary URL to use instead of the exit point. A truthy value applies with or without edit mode |

### Option properties

| Property | Required | Description |
|---|---|---|
| `value` | Yes | Checkbox value |
| `order` | Recommended | Default order for its sections |
| `sections` | Yes for route wiring | Sections activated by the option |
| `fieldsToUnset` | No | Fields removed when this option is deselected, regardless of shared section state |

The behaviour can derive a section from legacy `routes` or `steps` on an option. However, `configureMultiSelectFollowUps` only wires `option.sections`, so new configuration must use `sections`.

### Section properties

| Property | Required | Description |
|---|---|---|
| `id` | Yes | Unique section identifier. Repeating an ID creates a shared section |
| `order` | No | Section order. Defaults to the option's `order` |
| `start` | Yes | First route in the section |
| `completeOn` | Yes | String, object or array of completion boundaries |
| `routes` | Yes | Every route owned by the section |
| `fieldsToUnset` | No | Session fields to clear when the section becomes inactive |
| `noChanges` | No | Rule that sends the user to the shared no-changes page |

### Completion boundary properties

| Property | Required | Description |
|---|---|---|
| `route` | Yes | Route whose POST can complete the section |
| `condition` | No | Condition that must match for completion |
| `reopenOnChange` | No | Restricts reopening at this route to posts where this field changed. Does not trigger reopening by itself: the section only reopens if no completion boundary on the route matches |

### Conditions

Conditions can be:

```js
{ field: 'field-name', value: 'yes' }
```

```js
req => req.params?.action === 'edit'
```

or an array of either form. Every item in an array must match.

Field conditions read the submitted value first, then fall back to the session value.

### No-changes configuration

Top-level shared page:

```js
noChangesPoint: {
  route: '/no-changes-made',
  field: 'no-changes-made',
  continueValue: 'yes'
}
```

Section rule:

```js
noChanges: {
  route: '/change-contact-address',
  when: [
    { field: 'change-uk-address', value: 'no' },
    { field: 'change-contact-address', value: 'no' }
  ],
  header: 'pages.no-changes-made.headers.address'
}
```

| Property | Required | Description |
|---|---|---|
| `route` | Yes | Route where the rule is evaluated |
| `editRoute` | No | Additional route evaluated only in edit mode |
| `when` | Yes | Condition or conditions that indicate no changes |
| `header` | No | Translation key exposed as `noChangesHeader` |

`noChanges` is checked before completion. If both match on the same route, the user goes to the no-changes page.

## Session state

The behaviour stores derived state in `stateKey`.

| Property | Meaning |
|---|---|
| `selections` | Current checkbox values |
| `activeSections` | Active section IDs, in configured order |
| `activeRoutes` | Routes owned by active sections |
| `completedSections` | Active sections whose completion route has posted |
| `reopenedSections` | Completed sections reopened at a change-sensitive boundary |
| `lastCompletionRoute` | Most recent completion route, used for Back links |
| `addedSections` | Sections newly added by the latest entry-page submission |
| `inactiveSections` | Sections removed by the latest selection change |
| `inactiveRoutes` | Routes owned only by removed sections |
| `fieldsToUnset` | Fields cleared by the latest selection change |
| `sectionStartRoute` / `sectionStartBackLink` | Current dynamic section start and its Back destination |
| `sectionStartBackLinks` | Back destinations keyed by dynamically reached section start |
| `noChangesSection` / `noChangesFrom` | Section awaiting a no-changes decision and its source route |
| `noChangesNextRoute` | Next route after confirming no changes |

Treat this as internal behaviour state. Prefer conditions based on submitted fields, route parameters or service fields. SAA currently reads `completedSections` and `reopenedSections` in some edit-completion conditions; see [Implementation constraints](#implementation-constraints).

The state is stored in the HOF session model and can therefore be included in saved form snapshots.

## Route wiring

Call the configuration helper after defining all HOF steps:

```js
configureMultiSelectFollowUps(steps, multiSelectFollowUpsConfig);
```

The helper mutates `steps`.

| Applied to | Change |
|---|---|
| Entry point, deselect route, section starts, completion routes, no-changes routes and exit point | Prepends the follow-up behaviour |
| Section routes that are not completion routes | Sets `continueOnEdit: true` |
| Section starts | Adds the entry point and no-changes page to `prereqs` |
| Section starts | Adds the entry point to `backLinks` |
| No-changes page | Adds configured no-changes source routes to `prereqs` |

The behaviour is prepended so it saves orchestration state before step behaviours such as `EditRouteReturn` decide whether to redirect. When it handles a boundary, it sets `req.form.options.continueOnEdit = true` so HOF persists the session before following the orchestrated route.

Configured routes without a matching step are skipped. Always check route names.

## Navigation rules

| Current route | Result |
|---|---|
| `entryPoint`, normal journey | First incomplete active section in configured order |
| `entryPoint`, edit mode | First newly added section, otherwise first incomplete section |
| Matching `noChanges.route` | `noChangesPoint.route` |
| `noChangesPoint`, continue | Deselect that option and go to the next incomplete section or exit |
| `noChangesPoint`, cancel | Restart the no-changes section from `start` |
| Matching completion route | Next incomplete section, or exit |
| Other section route | Normal HOF `next` or `forks` |

### Edit mode

When the current route has `action=edit`:

- section routes receive the `/edit` suffix
- the exit point is not given an `/edit` suffix

Reaching the exit redirects to `editReturnUrl(req)` when it returns a value, even without `action=edit`. Otherwise, edit mode falls back to `/confirm`, and normal journeys go to `exitPoint`. Incomplete selected sections are still completed before returning.

SAA uses the `edit-return-path` session field as `editReturnUrl`. `EditRouteStart` sets it whenever `/confirm` or `/information-given` is loaded, so a journey continued from either summary returns there without an `/edit` URL.

In SAA, `RequireSelectedSection` overrides a summary return. If no top-level section remains selected, for example after confirming no changes for the last option, the user goes to `/something-else` instead.

### Back links

The behaviour overrides Back links for:

- dynamically reached section starts
- the no-changes page
- the exit page while options remain selected

A section start's Back link is set when the behaviour sends the user there:

- from the entry point: the entry point
- after completing a section: that section's completion route
- after continuing from the no-changes page: the last completion route, or the entry point if no section is complete

The no-changes page is never used as a Back link. Cancelling on it keeps the section start's existing Back link.

Stored Back links are removed when:

- the section start, or the route it points to, belongs only to a deselected section
- a section reopens: only links pointing to the posted reopening route are removed. Links to the section's other completion routes are kept

### No-changes page

The no-changes page cannot be accessed unless a section is awaiting a no-changes decision. Otherwise, a direct or stale request redirects to the stored `noChangesNextRoute`, falling back to `entryPoint`. The page's HOF `next` is not used.

`noChangesNextRoute`:

- is set when the user confirms no changes, to the next incomplete section or the exit point
- stays stored until another no-changes decision starts, or the entry point or `deselectOn` route is submitted
- is not recalculated in between, so a later direct request can go to a section the user has since completed

Normal exit and edit-return handling still applies, so a stored exit point can become a summary return. In SAA, a direct request goes to the stored route, or to `/changes-to-contact-details` if none is stored.

Choosing continue:

1. Removes every option containing the no-changes section.
2. Clears inactive data and step history.
3. Unsets the checkbox field and calls `onNoneSelected` if no options remain.
4. Routes to the next incomplete section or exit.

Choosing cancel clears the no-changes answer and restarts the section.

## Data clean-up

Deselecting options triggers:

- `option.fieldsToUnset` for every removed option
- `section.fieldsToUnset` for every section no longer active
- removal of inactive routes from HOF `steps` history
- removal of affected stored Back links

Shared section fields remain while any selected option still activates that section.

`deselectOn` clears every configured option. SAA uses it when the user changes Update personal details to No.

Clean-up only unsets configured fields. When adding a page, upload category or aggregate, add every field it stores to the relevant `fieldsToUnset` list.

Aggregate values are separate session fields. For example, `someoneelsenewname` must be included in the Name section's clean-up.

## SAA configuration

SAA configures the `changes-to-contact-details` checkbox field.

| Order | Option | Start | Completion summary |
|---:|---|---|---|
| 10 | Name | `/do-you-need-to-change-your-name` | Someone-else name question when No, or someone-else name CYA |
| 20 | Date of Birth | `/change-your-date-of-birth` | Someone-else DOB question when No, or someone-else DOB CYA |
| 30 | Nationality | `/nationality-change` | Someone-else nationality question when No, or someone-else nationality CYA |
| 40 | Address | `/change-uk-address` | `/check-your-answers-address` |
| 50 | Email address | `/new-email-address` | `/check-your-answers-email` |
| 60 | Phone number | `/your-phone-number` | `/check-your-answers-phone-number` |
| 100 | Photo identity | `/provide-photo-identity` | `/provide-photo-identity` |

Other SAA rules:

- **Entry point:** `/changes-to-contact-details`
- **Exit point:** `/do-you-need-add-remove-dependant`
- **State key:** `contact-detail-updates`
- **Deselect all:** `/personal-details` when `change-personal-details` is `no`
- **No-changes page:** `/no-changes-made`
- **No options remaining:** sets `change-personal-details` to `no`

Name, Date of Birth and Nationality have additional edit-only completion boundaries. These prevent a user who changes their own answer from a summary from being sent through unchanged someone-else questions again.

## How to make changes

### Add a new checkbox option

1. Add the option value to the checkbox field in `apps/saa/fields/index.js`.
2. Add its label in `apps/saa/translations/src/en/fields.json`.
3. Add the section's HOF steps in `apps/saa/index.js`.
4. Configure internal navigation with HOF `next` and `forks`.
5. Add an option in `multi-select-follow-ups-config.js` with:
   - a unique `value`
   - an `order`
   - a section with `id`, `start`, `completeOn`, `routes` and `fieldsToUnset`
6. Include every section route in `routes`.
7. Include every stored field, upload category and aggregate in `fieldsToUnset`.
8. Add summary, email and output handling.
9. Add tests for routing, deselection and edit return.

Do not add option-specific routing to `multi-select-follow-ups.js`.

### Add a page inside an existing section

1. Add the HOF step.
2. Link it using the surrounding steps' `next` or `forks`.
3. Add it to the section's `routes`.
4. Add its fields to `fieldsToUnset`.
5. If it is the new completion page, update `completeOn`.

Adding a page only to `routes` does not place it in the journey.

### Change section order

Change `order` values. Leave gaps, such as 10, 20 and 30, to make insertions easier.

Checkbox display order is configured separately on the field.

### Add a shared final step

1. Define the shared section once.
2. Give it a unique `id` and a later `order`.
3. Add the same object to each option that needs it.
4. Add its fields to the shared section's `fieldsToUnset`.

### Add a no-changes rule

1. Choose the route where both “no change” answers are known.
2. Add `noChanges.route`.
3. Add `noChanges.when`.
4. Add a translation key under `pages.no-changes-made.headers`.
5. If an edit-only route can report the same outcome, add `editRoute`.
6. Test Back, cancel and continue paths.

### Change completion

Use an unconditional string when posting a page always completes the section.

Use a conditional object when completion depends on an answer:

```js
{
  route: '/do-you-need-to-change-someone-elses-name',
  condition: { field: 'change-someone-elses-name', value: 'no' }
}
```

Use `reopenOnChange` only when changing a specific answer at a completion boundary must make the section incomplete again. The boundary must be conditional, and its condition must stop matching when that answer changes; an unconditional boundary always completes the section, so it can never reopen it.

### Change edit behaviour

Check:

- whether the edited route has `continueOnEdit`
- whether `EditRouteReturn` will return to a summary
- whether the route is a configured completion boundary
- what `editReturnUrl(req)` returns
- whether adding the option should start a new section in edit mode

Prefer conditional completion boundaries over route-specific logic in the generic behaviour.

### Remove an option

1. Remove its checkbox value and label.
2. Remove the option from follow-up configuration.
3. Remove or migrate its routes and stored fields.
4. Remove summary and output rows.
5. Check whether saved drafts may contain the old value.

Unknown saved checkbox values are ignored during section calculation, but associated stored fields remain unless explicitly cleaned up or migrated.

## Testing

Run focused unit tests:

```bash
yarn test:unit --coverage=false \
  test/_unit/apps/saa/behaviours/multi-select-follow-ups.spec.js \
  test/_unit/apps/saa/multi-select-follow-ups-config.spec.js \
  test/_unit/apps/saa/contact-detail-routing.spec.js \
  test/_unit/apps/saa/behaviours/require-selected-section.spec.js
```

`--coverage=false` stops the global coverage threshold failing a focused run. Run the full `yarn test:unit` to check coverage.

| Test file | Coverage |
|---|---|
| `multi-select-follow-ups.spec.js` | Generic ordering, state transitions, completion, edit routing and Back links |
| `multi-select-follow-ups-config.spec.js` | Route wiring and SAA configuration |
| `contact-detail-routing.spec.js` | SAA journeys, edit flows, no-changes and clean-up |
| `require-selected-section.spec.js` | Fallback when no top-level section remains selected |

For changes, cover the affected scenarios:

- selection in a different order to configured order
- section start and completion routes
- normal and edit mode
- adding options from the final summary
- deselection removing old data
- shared sections being shown once
- no-changes Back, cancel and continue
- final-section no-changes outcome
- returning to the correct summary

## Troubleshooting

| Problem | Check |
|---|---|
| Option does not start | Checkbox value matches `option.value`; option has `sections`; `start` exists in `steps` |
| User repeats a completed section | `completeOn` route and condition; edit-only completion boundary |
| User skips a section | Section is marked complete too early; conditions use the expected values |
| Section order is wrong | Section `order`, then option `order` |
| Shared page appears twice | Shared sections use the same `id` |
| Old answer still appears | Field is missing from `fieldsToUnset`; aggregate field is missing |
| No-changes page redirects away | No section is awaiting a no-changes decision. The redirect goes to `noChangesNextRoute`, or `entryPoint` if none is stored |
| Wrong no-changes heading | `noChanges.header` translation key |
| Edit returns to the wrong page | `edit-return-path`, `editReturnUrl` and `continueOnEdit` |
| Back link is wrong | `sectionStartBackLinks`, `lastCompletionRoute` and pruned inactive routes |
| Route throws a prerequisite error | Section start `prereqs`; inactive routes removed from `steps` history |

Inspect the `contact-detail-updates` session value to see orchestration state.

## Implementation constraints

- The behaviour imports `CHANGE_EDIT_DELETE_REGEX` from SAA `utils/constants`.
- It falls back to `/confirm` as the edit-mode return route.
- The behaviour accepts a legacy option `routes` or `steps` shape, but the route configuration helper only wires `sections`.
- Configuration is not validated at start-up. For example, missing routes are skipped rather than reported.
- Some SAA conditions read the behaviour's internal session state directly.

### Adding another checkbox-driven journey

1. Add the checkbox field and section steps.
2. Create configuration using the contract above.
3. Call the route configuration helper after defining steps.
4. Add journey-specific clean-up, summary and output handling.
5. Add focused routing and journey tests.

Do not add journey-specific route names or field rules to the generic behaviour. If a requirement cannot be expressed through configuration, extend the configuration contract generically and cover it with tests.
