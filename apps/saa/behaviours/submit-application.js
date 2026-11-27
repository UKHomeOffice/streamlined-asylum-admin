'use strict';

const { sessionDefaults } = require('../../../config');
const applicationService = require('../../../utils/application-service');
const generateApplicationReference = require('../../../utils/generate-application-reference');
const { APPLICATION_REFERENCE_FIELD } = require('../../../utils/constants');

const submitApplication = superclass =>
  class extends superclass {
    saveValues(req, res, next) {
      return super.saveValues(req, res, async err => {
        if (err) {
          return next(err);
        }

        try {
          const applicationId = req.sessionModel.get('application-id');
          const reference = req.sessionModel.get(APPLICATION_REFERENCE_FIELD) || await generateApplicationReference();
          if (!reference) {
            throw new Error('Submission reference is missing');
          }
          const session = {
            ...req.sessionModel.toJSON(),
            [APPLICATION_REFERENCE_FIELD]: reference
          };
          sessionDefaults.excludedSnapshotKeys.forEach(
            key => delete session[key]
          );

          const saved = await applicationService.submitApplication(
            applicationId,
            session,
            reference
          );
          if (!saved || String(saved.id) !== String(applicationId)) {
            throw new Error('Application submission could not be saved');
          }

          req.sessionModel.set(APPLICATION_REFERENCE_FIELD, reference);
        } catch (error) {
          return next(error);
        }

        return next();
      });
    }
  };

module.exports = submitApplication;
