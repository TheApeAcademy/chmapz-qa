@zebraish @ui
Feature: Zebraish collaborator form, client-side validation
  The /collaborate form is the public contact form on zebraish.com and it reaches a real inbox.
  These scenarios only use the browser's own validation API. The form is never submitted.

  Background:
    Given I am on the Zebraish collaborate form

  @smoke @regression
  Scenario: Mandatory fields are marked as required
    Then these fields are required:
      | name        |
      | experience  |
      | pitch       |
      | agree_terms |
    And these fields are optional:
      | email         |
      | phone         |
      | portfolio_url |

  @regression
  Scenario: An empty form is not valid
    Then the form is not valid
    And the invalid fields are:
      | name        |
      | experience  |
      | pitch       |
      | agree_terms |

  @regression
  Scenario Outline: Format checks on typed fields
    When I type "<value>" into the "<field>" field
    Then the "<field>" field is "<state>"

    Examples:
      | field         | value                  | state         |
      | email         | not-an-email           | type mismatch |
      | email         | qa@example.com         | valid         |
      | portfolio_url | portfolio.example      | type mismatch |
      | portfolio_url | https://example.com/qa | valid         |

  @regression
  Scenario: Terms must be accepted even when every text field is filled
    When I fill every required text field
    Then the form is not valid
    And the invalid fields are:
      | agree_terms |

  @regression
  Scenario: A complete form passes client-side validation (not submitted)
    When I fill every required text field
    And I accept the terms
    Then the form is valid
