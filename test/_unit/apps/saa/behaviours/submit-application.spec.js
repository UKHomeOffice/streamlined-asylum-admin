'use strict';

jest.mock('../../../../../utils', () => ({
  ...jest.requireActual('../../../../../utils'),
  generateApplicationReference: jest.fn()
}));
jest.mock('../../../../../utils/application-service');

const SubmitApplication = require('../../../../../apps/saa/behaviours/submit-application');
const { generateApplicationReference } = require('../../../../../utils');
const { submitApplication } = require('../../../../../utils/application-service');
const Model = require('hof/model');

describe('submit application behaviour', () => {
  const baseSaveValues = jest.fn();
  class BaseBehaviour {
    saveValues(req, res, next) {
      return baseSaveValues(req, res, next);
    }
  }

  const Behaviour = SubmitApplication(BaseBehaviour);
  let behaviour;
  let req;
  let next;

  beforeEach(() => {
    behaviour = new Behaviour();
    req = { sessionModel: new Model({ 'application-id': 7 }) };
    next = jest.fn();
    baseSaveValues.mockReset().mockImplementation((request, response, callback) => callback());
    generateApplicationReference.mockReset().mockResolvedValue('COC-1234ABCDEF');
    submitApplication.mockReset().mockResolvedValue({ id: 7 });
  });

  test('passes on a superclass error without submitting', async () => {
    const error = new Error('Could not save form values');
    baseSaveValues.mockImplementation((request, response, callback) => callback(error));

    await behaviour.saveValues(req, {}, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(generateApplicationReference).not.toHaveBeenCalled();
    expect(submitApplication).not.toHaveBeenCalled();
  });

  test.each([
    [new Error('Random generator failed'), 'Random generator failed'],
    ['', 'Submission reference is missing']
  ])('does not submit without a generated reference (%p)', async (result, message) => {
    if (result instanceof Error) {
      generateApplicationReference.mockRejectedValue(result);
    } else {
      generateApplicationReference.mockResolvedValue(result);
    }

    await behaviour.saveValues(req, {}, next);

    expect(next).toHaveBeenCalledWith(new Error(message));
    expect(submitApplication).not.toHaveBeenCalled();
    expect(req.sessionModel.get('application-reference')).toBeUndefined();
  });

  test.each([undefined, { id: 8 }])('rejects an invalid save response (%p)', async result => {
    submitApplication.mockResolvedValue(result);

    await behaviour.saveValues(req, {}, next);

    expect(next).toHaveBeenCalledWith(new Error('Application submission could not be saved'));
    expect(req.sessionModel.get('application-reference')).toBeUndefined();
  });
});
