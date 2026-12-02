const hof = require('hof');
const countries = require('hof').utils.countries();
const languages = require('../data/languages.json');
const dateComponent = hof.components.date;
module.exports = {
  'claimant-main-language': {
    mixin: 'select',
    className: ['typeahead'],
    validate: ['required'],
    options: [
      {
        value: '',
        label: 'fields.claimant-main-language.options.none_selected'
      }
    ].concat(languages.map(language => ({ value: language, label: language }))),
    labelClassName: 'govuk-label--m'
  },
  'person-completing-form': {
    mixin: 'radio-group',
    options: ['for-me', 'someone-else'],
    validate: ['required'],
    className: ['govuk-radios'],
    isPageHeading: true
  },
  'who-are-you': {
    mixin: 'radio-group',
    options: ['person-claiming-asylum', 'dependant-partner-child'],
    validate: ['required'],
    className: ['govuk-radios'],
    isPageHeading: true
  },
  'changes-to-contact-details': {
    mixin: 'checkbox-group',
    options: [
      'name',
      'date-of-birth',
      'nationality',
      'address',
      'email-address',
      'phone-number'
    ],
    validate: ['required'],
    isPageHeading: true
  },
  'declaration-check': {
    mixin: 'checkbox',
    validate: ['required'],
    legend: { className: 'govuk-visually-hidden' }
  },
  'change-personal-details': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'do-you-need-to-change-your-name': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'change-someone-elses-name': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'relationship-name-change': {
    mixin: 'radio-group',
    options: ['my-child', 'spouse-or-partner'],
    validate: ['required'],
    isPageHeading: true
  },
  'relationship-nationality-change': {
    mixin: 'radio-group',
    options: ['my-child', 'spouse-or-partner'],
    validate: ['required'],
    isPageHeading: true
  },
  'reason-someone-else-name-change': {
    mixin: 'radio-group',
    options: ['error', 'marriage-or-divorce', 'deed-poll'],
    validate: ['required'],
    isPageHeading: true
  },
  'reason-name-change': {
    mixin: 'radio-group',
    options: ['error', 'marriage-or-divorce', 'deed-poll'],
    validate: ['required'],
    isPageHeading: true
  },
  'someone-else-old-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-old-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-new-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-new-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-correct-nationality-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-correct-nationality-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-correct-nationality': {
    mixin: 'select',
    className: ['typeahead'],
    validate: ['required'],
    options: [
      {
        value: '',
        label: 'fields.someone-else-correct-nationality.options.none_selected'
      }
    ].concat(countries),
    labelClassName: 'govuk-label--s'
  },
  'reason-someone-else-nationality-change': {
    mixin: 'textarea',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 500 }],
    attributes: [{ attribute: 'rows', value: 5 }],
    isPageHeading: true
  },
  'given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'add-remove-dependant': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'add-remove-child-partner': {
    mixin: 'radio-group',
    options: ['add-child-partner', 'remove-child-partner'],
    validate: ['required'],
    legend: { className: 'visuallyhidden' }
  },
  'reason-removing-child-partner': {
    mixin: 'textarea',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 500 }],
    attributes: [{ attribute: 'rows', value: 5 }],
    isPageHeading: true
  },
  'relationship-to-child-partner': {
    mixin: 'radio-group',
    options: ['my-child', 'spouse-or-partner'],
    validate: ['required'],
    isPageHeading: true
  },
  'child-partner-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--m'
  },
  'child-partner-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--m'
  },
  'child-partner-date-of-birth': dateComponent('child-partner-date-of-birth', {
    mixin: 'input-date',
    validate: [
      'required',
      'date',
      'before',
      { type: 'after', arguments: '1900-01-01' }
    ],
    isPageHeading: true
  }),
  'send-evidence-for-your-claim': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'evidence-violent-or-upsetting': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios--inline'],
    legend: {
      className: ['govuk-!-font-weight-bold']
    }
  },
  'someone-on-claim-died': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'something-else': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'child-partner-nationality': {
    mixin: 'select',
    className: ['typeahead'],
    validate: ['required'],
    options: [
      {
        value: '',
        label: 'fields.child-partner-nationality.options.none_selected'
      }
    ].concat(countries)
  },
  'main-claimant-died': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'claimants-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--m'
  },
  'claimants-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--m'
  },
  'given-name-person-who-died': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'family-name-person-who-died': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'date-of-birth-person-who-died': dateComponent(
    'date-of-birth-person-who-died',
    {
      mixin: 'input-date',
      validate: [
        'required',
        'date',
        'before',
        { type: 'after', arguments: '1900-01-01' }
      ],
      isPageHeading: true
    }
  ),
  'nationality-person-who-died': {
    mixin: 'select',
    className: ['typeahead'],
    validate: ['required'],
    options: [
      {
        value: '',
        label: 'fields.nationality-person-who-died.options.none_selected'
      }
    ].concat(countries)
  },
  'relationship-to-claimant': {
    mixin: 'radio-group',
    options: ['immigration-adviser', 'someone-helping-them'],
    validate: ['required'],
    className: ['govuk-radios'],
    isPageHeading: true
  },
  'how-you-are-helping': {
    mixin: 'radio-group',
    options: [
      'family-member-or-friend',
      'interpreter',
      'charity-worker-l1',
      'charity-worker-l2-3',
      'local-authority',
      'government-organisation'
    ],
    validate: ['required'],
    isPageHeading: true
  },
  'helper-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'helper-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'helper-organisation': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'helper-email-address': {
    mixin: 'input-text',
    validate: ['required', { type: 'maxlength', arguments: 255 }, 'email'],
    labelClassName: 'govuk-label--s'
  },
  'old-email-address': {
    mixin: 'input-text',
    validate: ['required', 'email'],
    labelClassName: 'govuk-label--s'
  },
  'new-email-address': {
    mixin: 'input-text',
    validate: ['required', 'email'],
    labelClassName: 'govuk-label--s'
  },
  'confirm-new-email-address': {
    mixin: 'input-text',
    validate: ['required', 'email'],
    matchField: 'new-email-address',
    labelClassName: 'govuk-label--s'
  },
  'change-uk-address': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'change-contact-address': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    legend: { className: 'visuallyhidden' }
  },
  'reason-contact-address-change': {
    mixin: 'textarea',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 500 }],
    attributes: [{ attribute: 'rows', value: 5 }],
    isPageHeading: true
  },
  'contact-address-full-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'contact-address-line-1': {
    mixin: 'input-text',
    validate: [
      'required',
      'notUrl',
      { type: 'maxlength', arguments: 60 }
    ],
    labelClassName: 'govuk-label--s'
  },
  'contact-address-line-2': {
    mixin: 'input-text',
    validate: ['notUrl', { type: 'maxlength', arguments: 60 }],
    labelClassName: 'govuk-label--s'
  },
  'contact-address-town-or-city': {
    mixin: 'input-text',
    validate: [
      'required',
      'notUrl',
      { type: 'maxlength', arguments: 60 }
    ],
    labelClassName: 'govuk-label--s',
    className: ['govuk-input', 'govuk-!-width-two-thirds']
  },
  'contact-address-county': {
    mixin: 'input-text',
    validate: ['notUrl', { type: 'maxlength', arguments: 60 }],
    labelClassName: 'govuk-label--s',
    className: ['govuk-input', 'govuk-!-width-two-thirds']
  },
  'contact-address-postcode': {
    mixin: 'input-text',
    validate: ['required', 'postcode'],
    labelClassName: 'govuk-label--s',
    className: ['govuk-input', 'govuk-input--width-10']
  },
  'home-address-line-1': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 60 }],
    labelClassName: 'govuk-label--s'
  },
  'home-address-line-2': {
    mixin: 'input-text',
    validate: ['notUrl', { type: 'maxlength', arguments: 60 }],
    labelClassName: 'govuk-label--s'
  },
  'home-address-town-or-city': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 60 }],
    labelClassName: 'govuk-label--s',
    className: ['govuk-input', 'govuk-!-width-two-thirds']
  },
  'home-address-county': {
    mixin: 'input-text',
    validate: ['notUrl', { type: 'maxlength', arguments: 60 }],
    labelClassName: 'govuk-label--s',
    className: ['govuk-input', 'govuk-!-width-two-thirds']
  },
  'home-address-postcode': {
    mixin: 'input-text',
    validate: ['required', 'postcode'],
    labelClassName: 'govuk-label--s',
    className: ['govuk-input', 'govuk-input--width-10']
  },
  'home-address-moved-date': dateComponent('home-address-moved-date', {
    mixin: 'input-date',
    validate: [
      'required',
      'date',
      { type: 'before', arguments: ['0', 'days'] },
      { type: 'after', arguments: '1900-01-01' }
    ],
    legend: { className: 'govuk-label--s' }
  }),
  'send-letters-to-home-address': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    legend: { className: 'govuk-label--s' }
  },
  'change-your-date-of-birth': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    invalidates: ['documents-new-dob'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'correct-date-of-birth': dateComponent('correct-date-of-birth', {
    mixin: 'input-date',
    validate: [
      'required',
      'date',
      'before',
      { type: 'after', arguments: '1900-01-01' }
    ],
    isPageHeading: true
  }),
  'change-someone-else-date-of-birth': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    invalidates: ['documents-someone-else-new-dob'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'no-changes-made': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    validate: ['required'],
    isPageHeading: true
  },
  'someone-else-correct-date-of-birth': dateComponent(
    'someone-else-correct-date-of-birth',
    {
      mixin: 'input-date',
      validate: [
        'required',
        'date',
        'before',
        { type: 'after', arguments: '1900-01-01' }
      ],
      legend: { className: 'govuk-label--s' }
    }
  ),
  'someone-else-correct-date-of-birth-given-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'someone-else-correct-date-of-birth-family-name': {
    mixin: 'input-text',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 255 }],
    labelClassName: 'govuk-label--s'
  },
  'relationship-date-of-birth': {
    mixin: 'radio-group',
    options: ['my-child', 'spouse-or-partner'],
    validate: ['required'],
    className: ['govuk-radios'],
    isPageHeading: true
  },
  'your-phone-number': {
    mixin: 'radio-group',
    options: [
      'yes',
      {
        value: 'no',
        toggle: 'whose-phone-number',
        child: 'textarea'
      }
    ],
    validate: ['required'],
    className: ['govuk-radios'],
    isPageHeading: true
  },
  'whose-phone-number': {
    mixin: 'textarea',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 500 }],
    attributes: [{ attribute: 'rows', value: 5 }],
    labelClassName: 'govuk-label--s',
    dependent: {
      field: 'your-phone-number',
      value: 'no'
    }
  },
  'old-phone-number': {
    mixin: 'input-text',
    validate: ['required', 'internationalPhoneNumber'],
    className: ['govuk-input', 'govuk-input--width-20'],
    labelClassName: 'govuk-label--s'
  },
  'new-phone-number': {
    mixin: 'input-text',
    validate: ['required', 'internationalPhoneNumber'],
    className: ['govuk-input', 'govuk-input--width-20'],
    labelClassName: 'govuk-label--s'
  },
  'confirm-new-phone-number': {
    mixin: 'input-text',
    validate: ['required', 'internationalPhoneNumber'],
    matchField: 'new-phone-number',
    className: ['govuk-input', 'govuk-input--width-20'],
    labelClassName: 'govuk-label--s'
  },
  'change-someone-else-nationality': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    invalidates: ['documents-someone-else-nationality'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'nationality-change': {
    mixin: 'radio-group',
    options: ['yes', 'no'],
    invalidates: ['documents-nationality'],
    validate: ['required'],
    className: ['govuk-radios', 'govuk-radios--inline'],
    isPageHeading: true
  },
  'correct-nationality': {
    mixin: 'select',
    className: ['typeahead'],
    validate: ['required'],
    options: [
      {
        value: '',
        label: 'fields.correct-nationality.options.none_selected'
      }
    ].concat(countries)
  },
  'reason-nationality-change': {
    mixin: 'textarea',
    validate: ['required', 'notUrl', { type: 'maxlength', arguments: 500 }],
    attributes: [{ attribute: 'rows', value: 5 }],
    isPageHeading: true
  }
};
