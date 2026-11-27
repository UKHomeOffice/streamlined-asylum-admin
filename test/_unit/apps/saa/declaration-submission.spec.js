'use strict';

jest.mock(
  '../../../../apps/saa/behaviours/check-email-token',
  () => superclass => superclass
);

jest.mock('../../../../config', () => ({
  ...jest.requireActual('../../../../config'),
  govukNotify: {
    notifyApiKey: 'notify-key',
    emailTemplates: { submissionConfirmationTemplateId: 'submission-template-id' },
    caseworkerEmail: 'caseworker@example.com'
  }
}));

jest.mock('hof/components/notify/notify', () =>
  jest.fn().mockImplementation(() => ({ sendEmail: jest.fn().mockResolvedValue() }))
);

jest.mock('../../../../utils', () => ({
  ...jest.requireActual('../../../../utils'),
  generateApplicationReference: jest.fn()
}));
jest.mock('../../../../utils/application-service');

const Notify = require('hof/components/notify/notify');
const { generateApplicationReference } = require('../../../../utils');
const { submitApplication } = require('../../../../utils/application-service');
const app = require('../../../../apps/saa');
const fields = require('../../../../apps/saa/fields');
const Controller = require('hof/controller/controller');
const Session = require('hof/controller/behaviour-session');
const Model = require('hof/model');

const declarationRequest = body => {
  const step = app.steps['/declaration'];
  const options = {
    ...step,
    route: '/declaration',
    fields: { 'declaration-check': fields['declaration-check'] }
  };
  const Composed = [...app.behaviours, ...step.behaviours].reduce(
    (BaseController, behaviour) => behaviour(BaseController),
    Session(Controller)
  );
  return {
    controller: new Composed(options),
    request: {
      method: 'POST',
      url: '/',
      path: '/declaration',
      baseUrl: app.baseUrl,
      params: {},
      body,
      sessionModel: new Model({
        'application-id': 7,
        'claimants-given-name': 'Jane',
        'user-email': 'person@example.com',
        'csrf-secret': 'test-secret',
        'valid-token': true
      })
    }
  };
};

describe('declaration submission', () => {
  const notifyClient = Notify.mock.results[0].value;

  beforeEach(() => {
    generateApplicationReference.mockReset();
    generateApplicationReference.mockResolvedValue('COC-1234ABCDEF');
    submitApplication.mockReset();
    submitApplication.mockResolvedValue({ id: '7' });
    notifyClient.sendEmail.mockReset();
    notifyClient.sendEmail.mockResolvedValue();
  });

  test('is configured on the declaration with required validation', () => {
    expect(app.steps['/declaration'].fields).toContain('declaration-check');
    expect(fields['declaration-check'].validate).toContain('required');
    expect(app.steps['/declaration'].next).toBe('/submitted');
  });

  test('an unchecked declaration does not generate a reference', done => {
    const { controller: routeController, request } = declarationRequest({});
    const response = { locals: {}, redirect: jest.fn() };

    routeController.post(request, response, errors => {
      try {
        expect(errors['declaration-check']).toMatchObject({ type: 'required' });
        expect(generateApplicationReference).not.toHaveBeenCalled();
        expect(submitApplication).not.toHaveBeenCalled();
        expect(notifyClient.sendEmail).not.toHaveBeenCalled();
        expect(request.sessionModel.get('application-reference')).toBeUndefined();
        expect(response.redirect).not.toHaveBeenCalled();
        done();
      } catch (error) {
        done(error);
      }
    });
  });

  test('waits for the final application save before storing the reference and sending both emails', async () => {
    const { controller: routeController, request } = declarationRequest({
      'declaration-check': 'true'
    });
    jest.spyOn(routeController, 'getRowsForSummarySections').mockReturnValue([]);
    notifyClient.sendEmail.mockImplementation(async (templateId, email, personalisation) => {
      expect(request.sessionModel.get('application-reference')).toBe('COC-1234ABCDEF');
      expect(personalisation.submission_ref).toBe(request.sessionModel.get('application-reference'));
    });

    let finishSave;
    const pendingSave = new Promise(resolve => {
      finishSave = resolve;
    });
    const saveStarted = new Promise(resolve => {
      submitApplication.mockImplementationOnce(() => {
        resolve();
        return pendingSave;
      });
    });
    const redirect = jest.fn();
    const submission = new Promise((resolve, reject) => {
      routeController.post(request, {
        locals: {},
        redirect: location => {
          redirect(location);
          resolve(location);
        }
      }, reject);
    });

    await Promise.race([saveStarted, submission]);
    expect(submitApplication).toHaveBeenCalledTimes(1);
    const [id, snapshot, reference] = submitApplication.mock.calls[0];
    expect(id).toBe(7);
    expect(reference).toBe('COC-1234ABCDEF');
    expect(snapshot).toMatchObject({
      'application-reference': reference,
      'claimants-given-name': 'Jane',
      'declaration-check': 'true'
    });
    ['csrf-secret', 'user-email', 'valid-token', 'errors', 'errorValues'].forEach(key => {
      expect(snapshot).not.toHaveProperty(key);
    });
    expect(request.sessionModel.get('application-reference')).toBeUndefined();
    expect(notifyClient.sendEmail).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();

    finishSave({ id: '7' });

    const location = await submission;
    expect(request.sessionModel.get('application-reference')).toBe('COC-1234ABCDEF');
    expect(notifyClient.sendEmail).toHaveBeenCalledTimes(2);
    expect(notifyClient.sendEmail.mock.calls.map(call => call[1])).toEqual([
      'caseworker@example.com', 'person@example.com'
    ]);
    expect(location).toBe(`${app.baseUrl}/submitted`);
  });

  test('reuses the stored reference when retrying after an email failure', async () => {
    const { controller: routeController, request } = declarationRequest({
      'declaration-check': 'true'
    });
    jest.spyOn(routeController, 'getRowsForSummarySections').mockReturnValue([]);
    generateApplicationReference
      .mockResolvedValueOnce('COC-1234ABCDEF')
      .mockResolvedValueOnce('COC-9876ABCDEF');
    notifyClient.sendEmail.mockRejectedValueOnce(new Error('Notify request failed'));

    await expect(new Promise((resolve, reject) => {
      routeController.post(request, { locals: {}, redirect: resolve }, reject);
    })).rejects.toThrow('Notify request failed');

    const location = await new Promise((resolve, reject) => {
      routeController.post(request, { locals: {}, redirect: resolve }, reject);
    });

    expect(generateApplicationReference).toHaveBeenCalledTimes(1);
    expect(submitApplication.mock.calls.map(([, , reference]) => reference))
      .toEqual(['COC-1234ABCDEF', 'COC-1234ABCDEF']);
    expect(notifyClient.sendEmail).toHaveBeenCalledTimes(3);
    expect(notifyClient.sendEmail.mock.calls.map(([, , personalisation]) => personalisation.submission_ref))
      .toEqual(['COC-1234ABCDEF', 'COC-1234ABCDEF', 'COC-1234ABCDEF']);
    expect(request.sessionModel.get('application-reference')).toBe('COC-1234ABCDEF');
    expect(location).toBe(`${app.baseUrl}/submitted`);
  });

  test('does not publish a reference or send emails when saving fails', async () => {
    const { controller: routeController, request } = declarationRequest({ 'declaration-check': 'true' });
    submitApplication.mockRejectedValue(new Error('Database unavailable'));

    await expect(new Promise((resolve, reject) => {
      routeController.post(request, { locals: {}, redirect: resolve }, reject);
    })).rejects.toThrow('Database unavailable');

    expect(request.sessionModel.get('application-reference')).toBeUndefined();
    expect(notifyClient.sendEmail).not.toHaveBeenCalled();
  });
});
