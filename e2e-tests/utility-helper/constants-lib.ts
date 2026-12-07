export class ConstantsLib {
    static readonly SAS_HOF_EMAIL = requiredEnv('SAS_HOF_EMAIL');
    static readonly VALIDATION_CLAIMANT_GIVEN_NAME = 'TEST';
    static readonly VALIDATION_CLAIMANT_FAMILY_NAME = 'FamilyName';
    static readonly DOB_1990 = '01/01/1990';
    static readonly DOB_1990_DISPLAY = formatDateForSummary(ConstantsLib.DOB_1990);
    static readonly CLAIMANT_DOB_DISPLAY = '01 January 1990';
    static readonly CHILD_DOB = '27/03/2020';
    static readonly CHILD_DOB_DISPLAY = formatDateForSummary(ConstantsLib.CHILD_DOB);
    static readonly OPTION_NO = 'No';
    static readonly OPTION_YES = 'Yes';
    static readonly SCENARIO_T3_NO_EVIDENCE_OR_OTHER_REQUEST = 't3: no evidence or other request';
    static readonly GIVEN_NAME = 'GivenHof';
    static readonly FAMILY_NAME = 'Test Family';
    static readonly VALIDATION_INPUTS: Record<string, string> = {
        'short-uan': '123',
        'valid-uan': '1234567890123456',
        'valid-dob': '01/01/1990',
        'future-dob': '01/01/2100',
        'minimum-dob': '01/01/1900',
        'invalid-email': 'rrr dd.com',
        'numeric-given-name': '3333',
        'numeric-family-name': 'eee44455',
        'invalid-url': 'https://example.com',
        'valid-claimant-given-name': ConstantsLib.VALIDATION_CLAIMANT_GIVEN_NAME,
        'valid-claimant-family-name': ConstantsLib.VALIDATION_CLAIMANT_FAMILY_NAME,
        'empty-value': '',
        'valid-person-given-name': ConstantsLib.GIVEN_NAME,
        'valid-person-family-name': ConstantsLib.FAMILY_NAME,
        'invalid-date-day': '09',
        'overlong-given-name': 'a'.repeat(256),
        'overlong-family-name': 'b'.repeat(256),
    };
    static readonly OPTION_ENGLISH = 'English';
    static readonly OPTION_FOR_ME = 'For me';
    static readonly OPTION_I_AM_THE_PERSON = 'I am the person claiming asylum';
    static readonly OPTION_ADD_CHILD_OR_PARTNER = 'Add a child or partner to your claim';
    static readonly OPTION_REMOVE_CHILD_OR_PARTNER = 'Remove a child or partner from your claim';
    static readonly OPTION_MY_CHILD = 'My child';
    static readonly REASON_FOR_REMOVING_CHILD = 'My child no longer needs to be included in my claim';
    static readonly NEW_GIVEN_NAME = 'New Given';
    static readonly NEW_FAMILY_NAME = 'New Family';
    static readonly SOMEONE_ELSE_OLD_GIVEN_NAME = 'Old Given';
    static readonly SOMEONE_ELSE_OLD_FAMILY_NAME = 'Old Family';
    static readonly SOMEONE_ELSE_NEW_GIVEN_NAME = 'Changed Given';
    static readonly SOMEONE_ELSE_NEW_FAMILY_NAME = 'Changed Family';
    static readonly UPDATED_EMAIL_ADDRESS = 'updated-saa@example.com';
    static readonly OPTION_SOMEONE_ELSE = 'Someone else';
    static readonly OPTION_IMMIGRATION_ADVISER = 'Immigration adviser';
    static readonly OPTION_SOMEONE_HELPING = 'Someone helping them';
    static readonly OPTION_FAMILY_OR_FRIEND = 'Family member or friend';
    static readonly HELPER_ORGANISATION = 'Test organisation';
    static readonly FAMILY_ORGANISATION = 'Family';
    static helperDetailsForValidationCase(caseName: string) {
        switch (caseName) {
            case 'numbers':
                return { givenName: '123', familyName: '456', organisation: ConstantsLib.FAMILY_ORGANISATION, email: ConstantsLib.SAS_HOF_EMAIL };
            case 'URLs':
                return { givenName: 'https://example.com', familyName: 'https://example.com', organisation: 'https://example.com', email: ConstantsLib.SAS_HOF_EMAIL };
            case 'too long':
                return { givenName: 'a'.repeat(256), familyName: 'b'.repeat(256), organisation: 'c'.repeat(256), email: ConstantsLib.SAS_HOF_EMAIL };
            case 'invalid email':
                return { givenName: ConstantsLib.GIVEN_NAME, familyName: ConstantsLib.FAMILY_NAME, organisation: ConstantsLib.FAMILY_ORGANISATION, email: 'invalid email' };
            case 'valid':
                return { givenName: ConstantsLib.GIVEN_NAME, familyName: ConstantsLib.FAMILY_NAME, organisation: ConstantsLib.FAMILY_ORGANISATION, email: ConstantsLib.SAS_HOF_EMAIL };
            default:
                throw new Error(`Unknown helper-details validation case: ${caseName}`);
        }
    }
    static validationInput(name: string): string {
        return ConstantsLib.VALIDATION_INPUTS[name] ?? name;
    }
    static readonly NATIONALITY_CHANGE_REASON = 'Correcting a previous error';
    static readonly CONTACT_ADDRESS_CHANGE_REASON = 'Updating where my letters are sent';
    static readonly NEW_HOME_ADDRESS = '10 Test Street';
    static readonly NEW_HOME_CITY = 'London';
    static readonly NEW_HOME_POSTCODE = 'SW1A 1AA';
    static readonly OLD_PHONE_NUMBER = '07123456789';
    static readonly NEW_PHONE_NUMBER = '07123456780';
    static readonly T24_REMOVED_CHILD_GIVEN_NAME = 'Removed Child';
    static readonly T24_REMOVED_CHILD_FAMILY_NAME = 'Test Family';
    static readonly T24_REMOVED_CHILD_DOB = '01/02/2018';
    static readonly T24_REMOVED_CHILD_DOB_DISPLAY = formatDateForSummary(ConstantsLib.T24_REMOVED_CHILD_DOB);
    static readonly CHILD_NATIONALITY = 'Afghanistan';
    static readonly EVIDENCE_UPLOAD_FILE = 'yourself.png';
    static readonly FULL_NAME = 'HOF TEST';
    static readonly ADDRESS_LINE_1 = '100';
    static readonly ADDRESS_LINE_2 = 'Tenth St';
    static readonly TOWN_OR_CITY = 'HULL';
    static readonly POSTCODE = 'M11 1HH';
}

function formatDateForSummary(dateOfBirth: string): string {
    const [day, month, year] = dateOfBirth.split('/').map(Number);
    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
    }).format(new Date(Date.UTC(year, month - 1, day)));
}

function requiredEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`${name} is not configured`);
    }
    return value;
}