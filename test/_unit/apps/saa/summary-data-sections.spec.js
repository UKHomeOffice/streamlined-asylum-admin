'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Hogan = require('hogan.js');
const Summary = require('hof').components.summary;
const SummaryLabels = require('../../../../apps/saa/behaviours/summary-labels');
const sections = require('../../../../apps/saa/sections/summary-data-sections');

const dependantRows = sections['add-or-remove-dependants'].steps;

describe('summary data sections', () => {
  const row = dependantRows.find(
    entry => entry.field === 'addremovechildpartner'
  );

  test('lists the child/partner aggregate with a link back to its summary page', () => {
    expect(row).toMatchObject({
      step: '/check-your-answers-add-child-partner',
      changeLink: '/changes/check-your-answers-add-child-partner',
      dependsOn: 'add-remove-dependant',
      addElementSeparators: true
    });
  });

  test('HOF lists each item as a titled block of labelled rows, with a line break between items', () => {
    const translations = {
      'fields.add-remove-child-partner.options.add-child-partner.summary-label':
        'Add a child or partner as a dependant',
      'fields.add-remove-child-partner.options.remove-child-partner.summary-label':
        'Remove a child or partner as a dependant',
      'fields.child-partner-given-name.label': 'Given name',
      'fields.child-partner-given-name.summary-label': 'Their name'
    };
    const item = choice => ({
      fields: [
        { field: 'add-remove-child-partner', value: choice, parsed: choice },
        { field: 'child-partner-given-name', value: 'Sam', parsed: 'Sam' },
        { field: 'child-partner-family-name', value: 'Smith', parsed: 'Smith' }
      ]
    });
    const session = {
      'add-remove-dependant': 'yes',
      addremovechildpartner: {
        aggregatedValues: [
          item('add-child-partner'),
          item('remove-child-partner')
        ]
      }
    };
    const req = {
      baseUrl: '/changes',
      sessionModel: { get: key => session[key] },
      translate: keys => {
        const list = [].concat(keys);
        return (
          translations[list.find(key => translations[key])] ||
          list[list.length - 1]
        );
      },
      form: {
        options: {
          fieldsConfig: {
            'add-remove-child-partner': { mixin: 'radio-group' }
          },
          steps: {
            '/check-your-answers-add-child-partner': {
              titleField: ['add-remove-child-partner']
            }
          }
        }
      }
    };
    const ConfirmPage = SummaryLabels(Summary(class {}));

    const summaryFields = new ConfirmPage().getFieldsForRow([row], req);
    const shown = summaryFields
      .filter(field => !field.omitFromSummary)
      .map(field => {
        if (field.isSeparator) {
          return 'divider';
        }
        return field.isAggregatorTitle
          ? `title: ${field.value} (${field.aggregatorTitleChangeLink})`
          : `${field.label}: ${field.value}${field.omitChangeLink ? '' : ' (change link)'}`;
      });

    expect(shown).toEqual([
      'title: Add a child or partner as a dependant (/changes/check-your-answers-add-child-partner)',
      'Their name: Sam Smith',
      'divider',
      'title: Remove a child or partner as a dependant 2 (/changes/check-your-answers-add-child-partner)',
      'Their name: Sam Smith'
    ]);

    const template = Hogan.compile(fs.readFileSync(
      path.resolve(__dirname, '../../../../apps/saa/views/partials/summary-table.html'),
      'utf8'
    ));
    const html = template.render({ section: 'Dependants', fields: summaryFields });
    expect(html.match(/<br>/g)).toHaveLength(1);
    expect(html).toMatch(/<\/dl>\s*<br>\s*<dl>/);
    expect(html).not.toMatch(/<hr\b|confirm-separator|<dt><\/dt>/);
  });

  test('returns nothing when no children or partners have been added', () => {
    expect(row.parse(undefined, { form: { options: {} } })).toBeNull();
  });

  test.each([
    [
      'add-or-remove-dependants',
      'addremovechildpartner',
      'documents-child-partner'
    ],
    ['death', 'reportadeath', 'documents-death-certificate'],
    [
      'someone-else-date-of-birth',
      'someoneelsenewdob',
      'documents-someone-else-new-dob'
    ]
  ])(
    'HOF shows No files uploaded for the %s aggregate',
    (section, aggregateTo, documentField) => {
      const aggregateRow = sections[section].steps.find(
        entry => entry.field === aggregateTo
      );
      const session = {
        [aggregateRow.dependsOn]: 'yes',
        [aggregateTo]: {
          aggregatedValues: [
            {
              joinTitle: 'An item',
              fields: [{ field: documentField, value: [] }]
            }
          ]
        }
      };
      const translations = {
        'fields.file-upload.no-files-uploaded': 'No files uploaded',
        [`fields.${documentField}.summary-label`]: 'Files uploaded'
      };
      const req = {
        baseUrl: '/changes',
        sessionModel: { get: key => session[key] },
        translate: keys => {
          const list = [].concat(keys);
          return (
            translations[list.find(key => translations[key])] ||
            list[list.length - 1]
          );
        },
        form: { options: { fieldsConfig: {}, steps: {} } }
      };
      const ConfirmPage = SummaryLabels(Summary(class {}));
      const fields = new ConfirmPage().getFieldsForRow([aggregateRow], req);
      const documentRow = fields.find(field => field.field === documentField);

      expect(documentRow).toMatchObject({
        label: 'Files uploaded',
        value: 'No files uploaded',
        omitFromSummary: false,
        omitChangeLink: true
      });
    }
  );

  test('DOB decision can be edited directly while detail Change links return to its mini-CYA', () => {
    const rows = sections['date-of-birth'].steps;

    expect(rows[0]).toEqual({
      step: '/change-your-date-of-birth',
      field: 'change-your-date-of-birth'
    });
    expect(rows.slice(1).map(dobRow => dobRow.changeLink)).toEqual([
      '/changes/check-your-answers-date-of-birth',
      '/changes/check-your-answers-date-of-birth'
    ]);
  });

  test('HOF displays numbered DOB titles with links back to the mini summary', () => {
    const dobRow = sections['someone-else-date-of-birth'].steps.find(
      entry => entry.field === 'someoneelsenewdob'
    );
    const pages = require('../../../../apps/saa/translations/src/en/pages.json');
    const title =
      pages['check-your-answers-someone-else-date-of-birth']['item-title'];
    const titleKey =
      'pages.check-your-answers-someone-else-date-of-birth.item-title';
    const session = {
      'change-someone-else-date-of-birth': 'yes',
      someoneelsenewdob: {
        aggregatedValues: Array.from({ length: 3 }, (_, index) => ({
          joinTitle: `Saved title ${index}`,
          fields: [
            {
              field: 'someone-else-correct-date-of-birth',
              value: '2020-03-27',
              parsed: '2020-03-27'
            }
          ]
        }))
      }
    };
    const req = {
      baseUrl: '/changes',
      sessionModel: { get: key => session[key] },
      translate: keys => (keys === titleKey ? title : [].concat(keys)[0]),
      form: { options: { fieldsConfig: {}, steps: {} } }
    };
    const ConfirmPage = SummaryLabels(Summary(class {}));
    const fields = new ConfirmPage().getFieldsForRow([dobRow], req);
    const titles = fields.filter(field => field.isAggregatorTitle);

    expect(dobRow).toMatchObject({
      step: '/check-your-answers-someone-else-date-of-birth',
      dependsOn: 'change-someone-else-date-of-birth'
    });
    expect(titles.map(field => field.value)).toEqual([
      title,
      `${title} 2`,
      `${title} 3`
    ]);
    expect(
      titles.every(
        field =>
          field.aggregatorTitleChangeLink ===
          '/changes/check-your-answers-someone-else-date-of-birth'
      )
    ).toBe(true);
    expect(fields.filter(field => field.isSeparator)).toHaveLength(2);
    expect(
      fields
        .filter(field => field.field === 'someone-else-correct-date-of-birth')
        .map(field => field.value)
    ).toEqual(Array(3).fill('27 March 2020'));
  });
});

describe('address rows on the check-your-answers page', () => {
  const addressSection =
    require('../../../../apps/saa/sections/summary-data-address').address;
  const ConfirmPage = SummaryLabels(Summary(class {}));
  const pages = require('../../../../apps/saa/translations/src/en/pages.json');
  const fieldTranslations =
    require('../../../../apps/saa/translations/src/en/fields.json');
  const createRequest = session => ({
    baseUrl: '/changes',
    sessionModel: { get: key => session[key] },
    translate: keys => {
      const list = [].concat(keys);
      return list.map(key =>
        key.split('.').reduce((value, part) => value?.[part], {
          pages,
          fields: fieldTranslations
        })
      ).find(value => typeof value === 'string') || list[list.length - 1];
    },
    form: {
      options: {
        fieldsConfig: {
          'change-uk-address': { mixin: 'radio-group' },
          'send-letters-to-home-address': { mixin: 'radio-group' },
          'change-contact-address': { mixin: 'radio-group' }
        },
        steps: {}
      }
    }
  });

  test('includes the pages in the address flow and links each answer to its page', () => {
    expect(addressSection.steps.map(row => row.field)).toEqual([
      'change-uk-address',
      'home-address-line-1',
      'home-address-moved-date',
      'send-letters-to-home-address',
      'change-contact-address',
      'reason-contact-address-change',
      'contact-address-full-name',
      'contact-address-line-1'
    ]);
    expect(addressSection.steps[0]).toMatchObject({
      step: '/change-uk-address',
      changeLink: '/changes/change-uk-address'
    });
    expect(addressSection.steps.find(row => row.field === 'reason-contact-address-change'))
      .toMatchObject({
        step: '/reason-contact-address-change',
        changeLink: '/changes/reason-contact-address-change',
        dependsOn: 'change-contact-address'
      });
  });

  test('shows home-address answers only when a UK address change was selected', () => {
    const homeAddressRow = addressSection.steps.find(
      row => row.field === 'home-address-line-1'
    );
    const rowFields = session =>
      new ConfirmPage()
        .getFieldsForRow([homeAddressRow], createRequest(session))
        .map(field => field.field);

    expect(rowFields({ 'change-uk-address': 'yes', 'home-address-line-1': '1 High Street' }))
      .toEqual(['home-address-line-1']);
    expect(rowFields({ 'change-uk-address': 'no', 'home-address-line-1': '1 High Street' }))
      .toEqual([]);
  });

  test('shows correspondence-address answers only when a separate address was selected', () => {
    const contactAddressRow = addressSection.steps.find(
      row => row.field === 'contact-address-line-1'
    );
    const rowFields = session =>
      new ConfirmPage()
        .getFieldsForRow([contactAddressRow], createRequest(session))
        .map(field => field.field);

    expect(
      rowFields({
        'change-contact-address': 'yes',
        'contact-address-line-1': '2 High Street'
      })
    ).toEqual(['contact-address-line-1']);
    expect(
      rowFields({
        'change-contact-address': 'no',
        'contact-address-line-1': '2 High Street'
      })
    ).toEqual([]);
  });

  test.each([
    ['home', 'change-uk-address', 'UK address where you live now', '/changes/home-address'],
    [
      'contact',
      'change-contact-address',
      'Where should we send the letters?',
      '/changes/contact-address'
    ]
  ])('combines the %s address in order with one change link', (type, decision, label, link) => {
    const prefix = `${type}-address`;
    const req = createRequest({
      [decision]: 'yes',
      [`${prefix}-line-1`]: '21 Elmhurst Lane',
      [`${prefix}-line-2`]: 'South Norwood',
      [`${prefix}-town-or-city`]: 'London',
      [`${prefix}-postcode`]: 'SE25 6RJ'
    });
    const fields = new ConfirmPage().getFieldsForRow(addressSection.steps, req);
    const address = fields.find(row => row.field === `${prefix}-line-1`);

    expect(address).toMatchObject({
      label,
      value: '21 Elmhurst Lane\nSouth Norwood\nLondon\nSE25 6RJ',
      changeLink: link
    });
    expect(fields.some(row => row.field === `${prefix}-town-or-city`)).toBe(false);
  });

  test('omits empty optional address lines and includes the county when provided', () => {
    const req = createRequest({
      'change-uk-address': 'yes',
      'home-address-line-1': '1 High Street',
      'home-address-line-2': ' ',
      'home-address-town-or-city': 'Town',
      'home-address-county': 'County',
      'home-address-postcode': 'AA1 1AA'
    });
    const fields = new ConfirmPage().getFieldsForRow(addressSection.steps, req);

    expect(fields.find(row => row.field === 'home-address-line-1').value)
      .toBe('1 High Street\nTown\nCounty\nAA1 1AA');
  });

  test('renders address answers and their change links in the page template', () => {
    const hogan = require('hogan.js');
    const views = path.resolve(__dirname, '../../../../apps/saa/views');
    const template = hogan.compile(
      fs.readFileSync(path.join(views, 'check-your-answers-address.html'), 'utf8')
    );
    const summaryTable = fs.readFileSync(
      path.join(views, 'partials/summary-table.html'),
      'utf8'
    );
    const req = createRequest({
      'change-uk-address': 'yes',
      'home-address-line-1': '1 High Street',
      'home-address-town-or-city': 'Town',
      'home-address-postcode': 'AA1 1AA',
      'home-address-moved-date': '2020-03-27'
    });
    const fields = new ConfirmPage().getFieldsForRow(addressSection.steps, req);
    const html = template.render(
      {
        rows: [{ section: pages.confirm.sections.address.header, fields }],
        t: () => 'Change',
        'input-submit': () => 'Continue'
      },
      {
        'partials-page': '{{$page-content}}{{/page-content}}',
        'partials-summary-table': summaryTable
      }
    );

    expect(html).toContain('Change your address');
    expect(html).toContain('>1 High Street\nTown\nAA1 1AA</dd>');
    expect(html).toContain('27 March 2020');
    expect(html).toContain('href="/changes/home-address"');
    expect(html).toContain('continue');
  });

  test.each([
    {
      'change-uk-address': 'yes',
      'home-address-line-1': '21 Elmhurst Lane',
      'home-address-line-2': 'South Norwood',
      'home-address-town-or-city': 'London',
      'home-address-postcode': 'SE25 6RJ',
      'home-address-moved-date': '2020-03-27',
      'send-letters-to-home-address': 'yes'
    },
    {
      'change-uk-address': 'yes',
      'home-address-line-1': '1 High Street',
      'home-address-town-or-city': 'London',
      'home-address-postcode': 'SE25 6RJ',
      'home-address-moved-date': '2020-03-27',
      'send-letters-to-home-address': 'no',
      'change-contact-address': 'yes',
      'reason-contact-address-change': 'A different address is needed',
      'contact-address-full-name': 'Alex Smith',
      'contact-address-line-1': '2 High Street',
      'contact-address-town-or-city': 'London',
      'contact-address-postcode': 'SE25 6RJ'
    },
    {
      'change-uk-address': 'no',
      'home-address-line-1': 'Old home address',
      'change-contact-address': 'no',
      'contact-address-line-1': 'Old correspondence address'
    }
  ])('shows the same address answers on the final summary', session => {
    const req = createRequest(session);
    const page = new ConfirmPage();
    const miniRows = page.getFieldsForRow(addressSection.steps, req);
    const finalRows = page.getFieldsForRow(sections['address-final'].steps, req);

    expect(finalRows.map(({ field, label, value }) => ({ field, label, value })))
      .toEqual(miniRows.map(({ field, label, value }) => ({ field, label, value })));
    expect(finalRows.find(row => row.field === 'change-uk-address')).toMatchObject({
      changeLink: '/changes/check-your-answers-address'
    });
    finalRows
      .filter(row => row.field !== 'change-uk-address')
      .forEach(row => expect(row.omitChangeLink).toBe(true));
    expect(pages.confirm.sections['address-final'].header).toBe('Address');
  });

  test('renders the Address heading and the multiline answer on the final summary', () => {
    const req = createRequest({
      'change-uk-address': 'yes',
      'home-address-line-1': '21 Elmhurst Lane',
      'home-address-town-or-city': 'London',
      'home-address-postcode': 'SE25 6RJ'
    });
    req.form.options.sections = { 'address-final': sections['address-final'] };
    const rows = new ConfirmPage().getRowsForSummarySections(req);
    const summaryTable = Hogan.compile(
      fs.readFileSync(
        path.resolve(__dirname, '../../../../apps/saa/views/partials/summary-table.html'),
        'utf8'
      )
    );
    const html = summaryTable.render(rows[0]);

    expect(rows).toHaveLength(1);
    expect(html).toContain('<h2 class="section-header">Address</h2>');
    expect(html).toContain('>21 Elmhurst Lane\nLondon\nSE25 6RJ</dd>');
    expect(html).not.toContain('href="/changes/change-uk-address/edit"');
    expect(html.match(/href="\/changes\/check-your-answers-address"/g)).toHaveLength(1);
    expect(html).toContain('id="change-uk-address-change-');
    expect(html.match(/class="govuk-link"/g)).toHaveLength(1);
    expect(html).not.toContain('href="/changes/home-address');
  });
});

describe('nationality rows on final summary pages', () => {
  const pages = require('../../../../apps/saa/translations/src/en/pages.json');
  const fields = require('../../../../apps/saa/translations/src/en/fields.json');
  const fieldsConfig = require('../../../../apps/saa/fields');
  const SummaryPage = SummaryLabels(Summary(class {}));
  const values = {
    'relationship-nationality-change': 'my-child',
    'someone-else-correct-nationality-given-name': 'Alex',
    'someone-else-correct-nationality-family-name': 'Smith',
    'someone-else-correct-nationality': 'France',
    'reason-someone-else-nationality-change': 'Recorded incorrectly',
    'documents-someone-else-nationality': [{ name: 'passport.pdf' }]
  };
  const item = nationality => ({
    fields: Object.entries({ ...values, 'someone-else-correct-nationality': nationality })
      .map(([field, value]) => ({ field, value, parsed: value }))
  });
  const createRequest = (aggregate, answer) => ({
    baseUrl: '/changes',
    sessionModel: {
      get: key => ({
        someoneelsenewnationality: aggregate,
        'change-someone-else-nationality': answer
      })[key]
    },
    translate: keys => {
      const list = [].concat(keys);
      return list.map(key => {
        const optionKey = key.match(/^fields\[([^\]]+)\]\.options\.\[([^\]]+)\]$/);
        if (optionKey) {
          return fields[optionKey[1]]?.options?.[optionKey[2]]?.label;
        }
        return key.split('.').reduce(
          (value, part) => value?.[part], { pages, fields }
        );
      }).find(value => value !== undefined) || list[list.length - 1];
    },
    form: {
      options: {
        fieldsConfig,
        sections: { 'someone-else-nationality': sections['someone-else-nationality'] },
        steps: {
          '/change-someone-else-nationality': {
            fields: ['change-someone-else-nationality']
          }
        }
      }
    }
  });

  test.each(['/confirm', '/information-given'])(
    '%s shows Nationality with numbered titles and only title Change links',
    route => {
      const req = createRequest(
        { aggregatedValues: [item('France'), item('Germany')] },
        'yes'
      );
      req.path = route;
      const row = new SummaryPage().getRowsForSummarySections(req)
        .find(section => section.section === "Change someone else's nationality");
      expect(row).toBeDefined();
      const titles = row.fields.filter(field => field.isAggregatorTitle);
      expect(titles.map(field => field.value)).toEqual([
        "Change someone else's nationality",
        "Change someone else's nationality 2"
      ]);
      expect(titles.every(field => field.aggregatorTitleChangeLink ===
        '/changes/check-your-answers-someone-else-nationality')).toBe(true);
      expect(row.fields[0]).toMatchObject({
        field: 'change-someone-else-nationality',
        value: 'Yes'
      });
      const details = row.fields.filter(field =>
        !field.isAggregatorTitle &&
        !field.isSeparator &&
        field.field !== 'change-someone-else-nationality'
      );
      expect(details).toHaveLength(12);
      expect(details.every(field => field.omitChangeLink)).toBe(true);
      const visibleDetails = details.filter(field => !field.omitFromSummary);
      expect(visibleDetails).toHaveLength(10);
      expect(visibleDetails.slice(0, 5).map(field => field.value)).toEqual([
        'My child', 'Alex Smith', 'France', 'Recorded incorrectly', 'passport.pdf'
      ]);
      expect(visibleDetails[1].label).toBe('Name');
      expect(
        details.filter(field =>
          field.field === 'someone-else-correct-nationality-family-name'
        ).every(field => field.omitFromSummary)
      ).toBe(true);
      const template = Hogan.compile(fs.readFileSync(
        path.resolve(__dirname, '../../../../apps/saa/views/partials/summary-table.html'),
        'utf8'
      ));
      const html = template.render(row);
      expect(html).toContain('Change someone else&#39;s nationality' );
      expect(html.match(/<a /g)).toHaveLength(3);
      expect(html).toContain('Change someone else&#39;s nationality 2');
    }
  );

  test('hides the nationality section when there are no saved entries', () => {
    for (const aggregate of [undefined, { aggregatedValues: [] }]) {
      expect(new SummaryPage().getRowsForSummarySections(createRequest(aggregate))
        .some(row => row.section === 'Nationality')).toBe(false);
    }
  });

  test.each(['yes', 'no'])('shows the nationality decision answer %s before saved entries', answer => {
    const req = createRequest({ aggregatedValues: [item('France')] }, answer);
    const row = new SummaryPage().getRowsForSummarySections(req)
      .find(section => section.section === "Change someone else's nationality");
    expect(row.fields[0]).toMatchObject({
      field: 'change-someone-else-nationality',
      label: "Do you need to change someone else's nationality?",
      value: answer === 'yes' ? 'Yes' : 'No',
      step: '/change-someone-else-nationality'
    });
    expect(row.fields.some(field => field.isAggregatorTitle)).toBe(answer === 'yes');
  });
});

describe('name rows on the confirm page', () => {
  const ConfirmPage = SummaryLabels(Summary(class {}));
  const pages = require('../../../../apps/saa/translations/src/en/pages.json');
  const fields = require('../../../../apps/saa/translations/src/en/fields.json');
  const uploadRow = sections.name.steps.find(
    entry => entry.field === 'documents-new-name'
  );
  const createRequest = session => ({
    baseUrl: '/changes',
    sessionModel: { get: key => session[key] },
    translate: keys => {
      const list = [].concat(keys);
      return list.map(key =>
        key.split('.').reduce((value, part) => value?.[part], { pages, fields })
      ).find(value => value !== undefined) || list[list.length - 1];
    },
    form: { options: { fieldsConfig: {}, steps: {} } }
  });

  test('shows the decision, reason, new name and uploaded files in order', () => {
    const req = createRequest({
      'do-you-need-to-change-your-name': 'yes',
      'reason-name-change': 'marriage',
      'given-name': 'Alex',
      'family-name': 'Smith',
      'documents-new-name': [{ name: 'certificate.pdf' }]
    });
    const shown = new ConfirmPage().getFieldsForRow(sections.name.steps, req);

    expect(shown.map(entry => entry.field)).toEqual([
      'do-you-need-to-change-your-name',
      'reason-name-change',
      'given-name',
      'documents-new-name'
    ]);
    expect(shown[1]).toMatchObject({
      value: 'marriage',
      changeLink: '/changes/check-your-answers-name'
    });
  });

  test.each(['no', undefined])('hides own-name details when the name change answer is %p', answer => {
    const detailRows = sections.name.steps.filter(entry => entry.field !== 'do-you-need-to-change-your-name');
    const req = createRequest({
      'do-you-need-to-change-your-name': answer,
      'reason-name-change': 'marriage',
      'given-name': 'Old',
      'family-name': 'Name'
    });

    expect(new ConfirmPage().getFieldsForRow(detailRows, req)).toEqual([]);
  });

  describe('personal-details selection summary', () => {
    test.each(['yes', 'no'])('only lists selected changes when personal details is Yes (answer=%s)', answer => {
      const req = {
        baseUrl: '/changes',
        sessionModel: {
          get: key => ({
            'change-personal-details': answer,
            'changes-to-contact-details': ['name', 'date-of-birth']
          })[key]
        },
        translate: keys => [].concat(keys)[0],
        form: { options: { fieldsConfig: {}, steps: {} } }
      };
      const Page = SummaryLabels(Summary(class {}));
      const rows = new Page().getFieldsForRow(sections['personal-details'].steps, req);
      expect(rows.some(row => row.field === 'changes-to-contact-details')).toBe(answer === 'yes');
    });
  });

  test('keeps the someone else name decision only in its dedicated section', () => {
    expect(sections.name.steps.some(entry => entry.field === 'change-someone-elses-name'))
      .toBe(false);
    expect(sections['someone-else-new-name'].steps).toEqual([
      expect.objectContaining({
        step: '/do-you-need-to-change-someone-elses-name',
        field: 'change-someone-elses-name'
      }),
      expect.objectContaining({ field: 'someoneelsenewname' })
    ]);
  });

  test('shows saved someone-else names only through the collection, without leaking draft fields', () => {
    const req = createRequest({
      'change-someone-elses-name': 'yes',
      'relationship-name-change': 'child',
      'reason-someone-else-name-change': 'error',
      'someone-else-old-given-name': 'Old draft',
      'someone-else-old-family-name': 'Family',
      'someone-else-new-given-name': 'New draft',
      'someone-else-new-family-name': 'Family',
      someoneelsenewname: {
        aggregatedValues: ['First saved name', 'Second saved name'].map(value => ({
          fields: [{ field: 'someone-else-new-given-name', value, parsed: value }]
        }))
      }
    });
    const page = new ConfirmPage();

    expect(page.getFieldsForRow(sections.name.steps, req)).toEqual([]);
    const savedRows = page.getFieldsForRow(sections['someone-else-new-name'].steps, req);
    expect(savedRows.filter(row => row.field === 'someone-else-new-given-name')
      .map(row => row.value)).toEqual(['First saved name', 'Second saved name']);
  });

  test('New name Change links go to the name check your answers page', () => {
    const req = createRequest({
      'do-you-need-to-change-your-name': 'yes',
      'given-name': 'Alex',
      'family-name': 'Smith'
    });
    const nameRow = sections.name.steps.find(entry => entry.field === 'given-name');

    expect(new ConfirmPage().getFieldsForRow([nameRow], req)).toEqual([
      expect.objectContaining({
        value: 'Alex Smith',
        changeLink: '/changes/check-your-answers-name'
      })
    ]);
  });

  test('lists own-name evidence as Files uploaded with a link to the name check your answers page', () => {
    const req = createRequest({
      'do-you-need-to-change-your-name': 'yes',
      'documents-new-name': [
        { id: '1', name: 'deed-poll.pdf' },
        { id: '2', name: 'certificate.pdf' }
      ]
    });

    expect(new ConfirmPage().getFieldsForRow([uploadRow], req)).toEqual([
      expect.objectContaining({
        label: 'Files uploaded',
        value: 'deed-poll.pdf\ncertificate.pdf',
        changeLink: '/changes/check-your-answers-name'
      })
    ]);
  });

  test.each(['no', undefined])('hides own-name evidence when the answer is %p', answer => {
    const req = createRequest({
      'do-you-need-to-change-your-name': answer,
      'documents-new-name': [{ name: 'old-evidence.pdf' }]
    });

    expect(new ConfirmPage().getFieldsForRow([uploadRow], req)).toEqual([]);
  });

  test.each([undefined, null, []])(
    'shows No files uploaded when own-name evidence is %p',
    documents => {
      const req = createRequest({
        'do-you-need-to-change-your-name': 'yes',
        'documents-new-name': documents
      });

      expect(new ConfirmPage().getFieldsForRow([uploadRow], req)).toEqual([
        expect.objectContaining({
          value: 'No files uploaded',
          changeLink: '/changes/check-your-answers-name'
        })
      ]);
    }
  );
});

describe('evidence rows on the confirm page', () => {
  const evidenceRows = sections.evidence.steps.filter(
    entry => entry.dependsOn === 'send-evidence-for-your-claim'
  );
  const translations = {
    'fields.file-upload.no-files-uploaded': 'No files uploaded',
    'fields.documents-help-your-claim.summary-label': 'Files uploaded',
    'fields.evidence-violent-or-upsetting.summary-label':
      'Violent or upsetting images',
    'fields[evidence-violent-or-upsetting].options.[yes]': 'Yes'
  };
  const createRequest = session => ({
    baseUrl: '/changes',
    sessionModel: { get: key => session[key] },
    translate: keys => {
      const list = [].concat(keys);
      return (
        translations[list.find(key => translations[key])] ||
        list[list.length - 1]
      );
    },
    form: {
      options: {
        fieldsConfig: {
          'evidence-violent-or-upsetting': { mixin: 'radio-group' }
        },
        steps: {}
      }
    }
  });
  const ConfirmPage = SummaryLabels(Summary(class {}));
  const session = {
    'send-evidence-for-your-claim': 'yes',
    'documents-help-your-claim': [
      { id: '1', name: 'letter.pdf' },
      { id: '2', name: 'photo.png' }
    ],
    'evidence-violent-or-upsetting': 'yes'
  };

  test('lists the uploaded files and the images answer', () => {
    expect(evidenceRows.map(entry => entry.field)).toEqual([
      'documents-help-your-claim',
      'evidence-violent-or-upsetting'
    ]);
  });

  test('Change links go to the evidence check your answers page', () => {
    const shown = new ConfirmPage()
      .getFieldsForRow(evidenceRows, createRequest(session))
      .map(field => `${field.label}: ${field.value} (${field.changeLink})`);

    expect(shown).toEqual([
      'Files uploaded: letter.pdf\nphoto.png (/changes/check-your-answers-evidence)',
      'Violent or upsetting images: Yes (/changes/check-your-answers-evidence)'
    ]);
  });

  test('hides the rows when the user does not need to send evidence', () => {
    const fields = new ConfirmPage().getFieldsForRow(
      evidenceRows,
      createRequest({ ...session, 'send-evidence-for-your-claim': 'no' })
    );

    expect(fields).toEqual([]);
  });

  test.each([[undefined], [null], [[]]])(
    'shows an empty-upload row for %p when evidence is selected',
    documents => {
      const fields = new ConfirmPage().getFieldsForRow(
        evidenceRows,
        createRequest({ ...session, 'documents-help-your-claim': documents })
      );

      expect(
        fields.find(field => field.field === 'documents-help-your-claim')
      ).toMatchObject({
        label: 'Files uploaded',
        value: 'No files uploaded',
        changeLink: '/changes/check-your-answers-evidence'
      });
    }
  );

  test.each([undefined, 'no'])(
    'keeps empty evidence hidden when the selection is %p',
    selection => {
      expect(
        new ConfirmPage().getFieldsForRow(
          evidenceRows,
          createRequest({
            'send-evidence-for-your-claim': selection,
            'documents-help-your-claim': undefined
          })
        )
      ).toEqual([]);
    }
  );
});

describe('non-aggregate DOB evidence on the confirm page', () => {
  const rows = sections['date-of-birth'].steps.filter(row => row.field === 'documents-new-dob');
  const ConfirmPage = SummaryLabels(Summary(class {}));
  const createRequest = (ownDecision, documents) => ({
    baseUrl: '/changes',
    sessionModel: {
      get: key =>
        ({
          'change-your-date-of-birth': ownDecision,
          'documents-new-dob': documents
        })[key]
    },
    translate: keys => {
      const translations = {
        'fields.file-upload.no-files-uploaded': 'No files uploaded',
        'fields.documents-new-dob.summary-label': 'Files uploaded'
      };
      const list = [].concat(keys);
      return (
        translations[list.find(key => translations[key])] ||
        list[list.length - 1]
      );
    },
    form: { options: { fieldsConfig: {}, steps: {} } }
  });

  test.each([[undefined], [null], [[]]])(
    'shows the translated fallback for %p',
    documents => {
      expect(
        new ConfirmPage().getFieldsForRow(rows, createRequest('yes', documents))
      ).toEqual([
        expect.objectContaining({
          field: 'documents-new-dob',
          label: 'Files uploaded',
          value: 'No files uploaded',
          changeLink: '/changes/check-your-answers-date-of-birth'
        })
      ]);
    }
  );

  test.each([undefined, 'no'])(
    'does not display fallback text when the own DOB decision is %p',
    ownDecision => {
      expect(
        new ConfirmPage().getFieldsForRow(
          rows,
          createRequest(ownDecision, undefined)
        )
      ).toEqual([]);
    }
  );
});
