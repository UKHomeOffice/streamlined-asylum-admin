@SaaRegressionTest
Feature: Supporting evidence validations
	As a user completing an asylum support application
	I want the service to validate my supporting evidence answers and uploads
	So that I can correct missing or invalid information before continuing
#
#
# About the person who made the claim
# Has there been a decision on the asylum claim?

  Scenario: Validate claimant application number and date of birth
    Given I visit the streamlined asylum admin page
    When I choose to navigate to "About the person who made the claim" page
    And I submit claimant application number "short-uan" and date of birth "valid-dob"
    Then I should see "There is a problem" error message displayed
    And I should see "Unique application number must have between 16 and 20 numbers, like 1234-5678-9101-1121" error summary
    When I submit claimant application number "valid-uan" and date of birth "future-dob"
    Then I should see "There is a problem" error message displayed
    And I should see "Date of birth must be in the past" error summary
    When I submit claimant application number "valid-uan" and date of birth "minimum-dob"
    Then I should see "There is a problem" error message displayed
    And I should see "Enter a date after 01 01 1900" error summary

  Scenario: Test-1 Validate the above pages
    Given I visit the streamlined asylum admin page
    When I choose to navigate to "About the person who made the claim" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Enter a unique application number¬Enter a date of birth" error summary
    When I complete the "About the person who made the claim" page
# Has there been a decision on the asylum claim?
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if there has been a decision on the claim" error summary
    When I complete the "Has there been a decision on the asylum claim?" page
# What is your email address?
    And I submit my email address without entering it
    Then I should see "There is a problem" error message displayed
    And I should see "Enter your email address" error summary
    When I submit "invalid-email" as my email address
    Then I should see "There is a problem" error message displayed
    And I should see "Enter a real email address" error summary
    When I complete the "What is your email address?" page
    And I complete the "Continue to your form" page
    And I complete the "Which form do you need to continue?" page
    And I complete the "Information you have given us" page
  # Claimant's name
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "You must enter a given name¬Enter their family name" error summary
    When I complete the "Claimant's name" page with "numeric-given-name" and "numeric-family-name"
    Then I should see "There is a problem" error message displayed
    And I should see "Given name must not contain numbers¬Family name must not contain numbers" error summary
    When I complete the "Claimant's name" page with "invalid-url" and "invalid-url"
    Then I should see "There is a problem" error message displayed
    And I should see "Given name must not contain a URL¬Family name must not contain a URL" error summary
    When I submit claimant names exceeding 255 characters
    Then I should see "There is a problem" error message displayed
    And I should see "Given name must be between 1 and 255 characters¬Family name must be between 1 and 255 characters" error summary
    When I complete the "Claimant's name" page with "valid-claimant-given-name" and "empty-value"
    Then I should see "There is a problem" error message displayed
    And I should see "Enter their family name" error summary
  # Claimant's main language
    When I complete the "Claimant's name" page with "valid-claimant-given-name" and "valid-claimant-family-name"
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "You must select a main language" error summary
  # Are you completing the form for you or someone else?
    When I complete the "Claimant's main language" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if you are completing the form for you or someone else" error summary
  # Who are you?
    When I complete the "Are you completing the form for you or someone else?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "You must select who you are" error summary
  # Do you need to update personal details?
    When I complete the "Who are you?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if you need to update personal details" error summary

  # Do you need to add or remove a child or partner as a dependant?
    When I complete the "Do you need to update personal details?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if you need to add or remove a child or partner as a dependant" error summary
  # Do you need to add a dependant or remove a dependant?
    When I complete the "Do you need to add or remove a child or partner as a dependant?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if you need to add or remove a child or partner" error summary
  # How are they related to you?
    When I complete the "Do you need to add a dependant or remove a dependant?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select how they are related to you" error summary
  # Their name
    When I complete the "How are they related to you?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Enter their given name¬Enter their family name" error summary
  # Their date of birth
    When I complete the "Their name" page with "valid-person-given-name" and "valid-person-family-name"
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Enter their date of birth" error summary
    When I submit day "invalid-date-day" as their date of birth
    Then I should see "There is a problem" error message displayed
    And I should see "Enter a real date of birth" error summary
  # Their country of nationality
    When I complete the "Their date of birth" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select their country of nationality" error summary

# Reporting a death scenario validations
  Scenario: Validate required answers when reporting a death
    Given I visit the streamlined asylum admin page
    When I choose to navigate to "About the person who made the claim" page
    And I complete the "About the person who made the claim" page
    And I select continue
    And I complete the "Has there been a decision on the asylum claim?" page
    And I complete the "What is your email address?" page
    And I complete the "Continue to your form" page
    And I complete the "Which form do you need to continue?" page
    And I complete the "Information you have given us" page
    And I complete the "Claimant's name" page with "valid-claimant-given-name" and "valid-claimant-family-name"
    And I complete the "Claimant's main language" page
    And I complete the "Are you completing the form for you or someone else?" page
    And I complete the "Who are you?" page
    And I complete the "Do you need to update personal details?" page
    And I choose not to add or remove a dependant
    And I complete the "Do you need to send evidence to help your claim?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Tell us if someone on your claim has died" error summary
    When I complete the "Do you need to tell us someone on your claim has died?" page
    And I complete the "Tell us about the person who has died" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if they made the claim" error summary
    When I complete the "Did they make the claim?" page
    And I complete the "Person who died's name" page with "empty-value" and "empty-value"
    Then I should see "There is a problem" error message displayed
    And I should see "Enter their given name¬Enter their family name" error summary
    When I complete the "Person who died's name" page with "valid-person-given-name" and "valid-person-family-name"
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Enter their date of birth" error summary
    When I complete the "Person who died's date of birth" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select a country of nationality" error summary

# Personal details scenario validations
  Scenario Outline: Validate required answers when updating personal details
    Given I visit the streamlined asylum admin page
    When I choose to navigate to "About the person who made the claim" page
    And I complete the "About the person who made the claim" page
    And I select continue
    And I complete the "Has there been a decision on the asylum claim?" page
    And I complete the "What is your email address?" page
    And I complete the "Continue to your form" page
    And I complete the "Which form do you need to continue?" page
    And I complete the "Information you have given us" page
    And I complete the "Claimant's name" page with "valid-claimant-given-name" and "valid-claimant-family-name"
    And I complete the "Claimant's main language" page
    And I complete the "Are you completing the form for you or someone else?" page
    And I complete the "Who are you?" page
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select if you need to update personal details" error summary
    When I choose to update personal details
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Select what details you need to change" error summary
    When I select the "<Section>" personal details section
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "<Error summary>" error summary
    Examples:
      | Section       | Error summary                                       |
      | Name          | Select if you need to change your name              |
      | Date of Birth | Select if you want to change your date of birth     |
      | Nationality   | Select if you need to change your nationality       |
      | Address       | Select if you have a new UK  address                |
      | Email address | Enter your old email address¬Enter your new email address¬Confirm your new email address |
      | Phone number  | Select if it is your own phone number               |

    # below scenarios are for validation pages in authentication journeys
  Scenario: Validate answers when helping someone with their claim
    Given I visit the streamlined asylum admin page
    When I navigate to the person completing the form page
    And I choose "Someone else" for the person completing the form
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "You must select your relationship" error summary
    When I choose "Someone helping them" as my relationship to the claimant
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "You must select how you are helping" error summary
    When I choose "Family member or friend" as how I am helping
    And I select continue
    Then I should see "There is a problem" error message displayed
    And I should see "Enter your given name¬Enter your family name¬You must enter an organisation¬You must enter your email address" error summary
    When I submit helper details with "numbers" values
    Then I should see "There is a problem" error message displayed
    And I should see "Given name must not contain numbers¬Family name must not contain numbers" error summary
    When I submit helper details with "URLs" values
    Then I should see "There is a problem" error message displayed
    And I should see "Given name must not contain a URL¬Family name must not contain a URL¬Organisation must not contain a URL" error summary
    When I submit helper details with "too long" values
    Then I should see "There is a problem" error message displayed
    And I should see "Given name must be between 1 and 255 characters¬Family name must be between 1 and 255 characters¬Organisation must be between 1 and 255 characters" error summary
    When I submit helper details with "invalid email" values
    Then I should see "There is a problem" error message displayed
    And I should see "Enter a valid email address" error summary
    When I submit helper details with "valid" values
    Then I should be on "Completing the form for someone else" page

