@SaaRegressionTest
Feature: SAA end-to-end journeys
	As a user completing an asylum support application
	I want to provide and review evidence for my claim
	So that I can submit relevant information to support my application

  @SaaE2ETest
  Scenario Outline: The user completes an SAA journey
    Given I visit the streamlined asylum admin page
    When I complete the SAA journey pertaining to "<Journey>"
    Then I should be on "<Page Header>" page
    Examples:
      | Journey                          | Page Header                                        |
      | T1: Evidence submitted           | Your information has been submitted                |
      | T2: No evidence required         | You have not selected any options                  |
      | T3: No evidence or other request | You should contact the Home Office a different way |
      | T4: No other request             | You have not selected any options                  |
      | T5: Add a child as a dependant   | Your information has been submitted                |
      | T6: Remove a child as a dependant | Your information has been submitted               |
      | T7: Report a death                | Your information has been submitted                |
      | T8: Update personal details change your name and someone else name | Your information has been submitted |
      | T9: Update personal details change your date of birth | Your information has been submitted |
      | T10: Update personal details change your nationality | Your information has been submitted |
      | T11: Update personal details change your address | Your information has been submitted |
      | T12: Update personal details change your email address | Your information has been submitted |
      | T13: Update personal details change your phone number | Your information has been submitted |
      | T14: Update all personal details | Your information has been submitted |
      | T15: Update name and phone number personal details | Your information has been submitted |
      | T16: Update nationality and address personal details | Your information has been submitted |
    #T17: select Name and Nationality, answer No to both name questions, then choose “Yes, continue” on “No changes made” to proceed to Nationality and its check-your-answers page. The screenshot indicates that choosing No on “No changes made” returns to the Name section instead.
      | T17: Update personal details-Skip name changes and update nationality | Your information has been submitted |
    #T18 T19: Select Nationality and email address, Answer No to your nationality and also No to someone else's nationality, expected is screenshot 1 , then check that Yes will continue next section update, ie to change email address and Another journey T18, No will again go to 'do you want to change nationality' page
      | T18: Update personal details-Skip nationality changes and update email | Your information has been submitted |
      | T19: Update personal details-Cancel no nationality changes | Do you need to change your nationality? |
    #1) T20 -update personal details - change address, Answer No to 'have you moved to new address' and Answer Yes to 'do you need to change the address we send you letters' 2) T21  -update personal details - change address, Answer No to have you moved to new address and Answer No to 'do you need to change the address we send you letters',  
      | T20: Update personal details-Change contact address without moving | Your information has been submitted |
      | T21: Update personal details-No address changes | You have not changed any address, do you want to continue? |
    # below scenarios cover authentication journeys
      | T22: Authentication and Identification - Immigration adviser | Do you need to update personal details? |
      | T23: Authentication and Identification - someone else | Do you need to update personal details? |


#Implemented T24 – Submission flow 1. It combines the T1, T5, T6, T7, T8, and T9 paths, and includes the email update you approved so the flow reaches photo identity. It then checks the final answers, completes the declaration, and verifies the submission confirmation and reference number.
#The scenario and orchestration are in SAA-e2e.feature and saa.step.ts. I added page objects for photo identity, declaration, and submission, registered them in fixtures.ts, and added the T24 test data in constants-lib.ts.
  @SaaE2ETest
  Scenario: T24 - Submission flow 1
    Given I visit the streamlined asylum admin page
    When I complete the SAA journey pertaining to "T24: Submission flow 1"
    Then I should be on "Your information has been submitted" page

#T25 – Submission flow 2: T22 immigration-adviser identification + T10 nationality update.
#T26 – Submission flow 3: T23 someone-helping identification + T14 all personal-detail updates, including photo identity.
#.     Both reuse the existing pages, fixtures, and shared steps; identify the claim once; retain its UAN/DOB; verify final answers; and complete declaration and submission.
  @SaaE2ETest
  Scenario: T25 - Submission flow 2
    Given I visit the streamlined asylum admin page
    When I complete the SAA journey pertaining to "T25: Submission flow 2"
    Then I should be on "Your information has been submitted" page

  @SaaE2ETest
  Scenario: T26 - Submission flow 3
    Given I visit the streamlined asylum admin page
    When I complete the SAA journey pertaining to "T26: Submission flow 3"
    Then I should be on "Your information has been submitted" page



  Scenario: Validate the contact us by email page
    Given I visit the streamlined asylum admin page
    When I complete the SAA journey pertaining to "T3: No evidence or other request"
    Then I should be on "You should contact the Home Office a different way" page
    And the contact us by email page should pass accessibility and title checks
    And I should see "ahrocentralcommunicationshub@contactus.homeoffice.gov.uk" link to "mailto:ahrocentralcommunicationshub@contactus.homeoffice.gov.uk"
    And I should see "ARC enquiry form" link to "https://www.gov.uk/government/publications/application-registration-card-arc-enquiry"

  Scenario: Authentication and Identification -Yes decision on claim
    Given I visit the streamlined asylum admin page
    When I choose to navigate to "About the person who made the claim" page
    And I complete the "About the person who made the claim" page
    And I answer "Yes" to the decision on the asylum claim
    Then I should be on "You cannot use this form" page
    And the cannot use form page should pass accessibility and title checks
    And I should see "MyHMCTS account" link to "https://manage-case.platform.hmcts.net/"
    And I should see "Immigration and Asylum Appeals Service Centre" link to "https://www.find-court-tribunal.service.gov.uk/courts/immigration-and-asylum-appeals-service-centre"
    And I should see "appeal a visa or immigration decision" link to "https://www.gov.uk/immigration-asylum-tribunal/overview"
    And I should see "your details on your eVisa online" link to "https://www.gov.uk/evisa/update-ukvi-account"
    And I should see "Withdrawing asylum claims" link to "https://www.gov.uk/government/publications/withdrawing-asylum-applications/withdrawing-asylum-claims-accessible#bookmark34"
