@champzz @ui
Feature: Champzz sign-in
  Club leaders, teachers and parents sign in with a username or email and a password.
  Live site: https://champzz.vercel.app/login

  Background:
    Given I am on the Champzz sign-in page

  @smoke @regression
  Scenario: Unknown account is refused with a generic message
    When I sign in with username "qa_nobody_does_not_exist" and password "WrongPassword123!"
    Then I see the message "That username/email and password do not match."
    And I am still on the sign-in page

  @regression
  Scenario: Wrong password for a real account shows the same generic message
    When I sign in as the QA account with password "WrongPassword123!"
    Then I see the message "That username/email and password do not match."
    And I am still on the sign-in page

  @regression
  Scenario Outline: Empty fields are blocked by the browser before anything is sent
    When I sign in with username "<username>" and password "<password>"
    Then the "<field>" field reports a required-field error
    And I am still on the sign-in page

    Examples:
      | username                 | password          | field    |
      |                          |                   | username |
      |                          | WrongPassword123! | username |
      | qa_nobody_does_not_exist |                   | password |

  @smoke @regression
  Scenario: The QA account signs in
    When I sign in with the QA account
    Then I leave the sign-in page
