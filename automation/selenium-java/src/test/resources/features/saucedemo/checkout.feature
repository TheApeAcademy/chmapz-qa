@saucedemo @ui
Feature: SauceDemo checkout end to end
  Practice target https://www.saucedemo.com

  Background:
    Given I am signed in to SauceDemo as "standard_user"

  @smoke @regression
  Scenario: Buy two products and see the correct totals
    When I add these products to the cart:
      | Sauce Labs Backpack      |
      | Sauce Labs Fleece Jacket |
    And I open the cart
    Then the cart contains exactly:
      | Sauce Labs Backpack      |
      | Sauce Labs Fleece Jacket |
    When I check out as "Ana" "Lopez" with postal code "28001"
    Then the item total is "79.98", the tax is "6.40" and the total is "86.38"
    When I finish the order
    Then I see the confirmation "Thank you for your order!"
    And the cart is empty

  @regression
  Scenario Outline: Customer information is validated
    When I add these products to the cart:
      | Sauce Labs Onesie |
    And I open the cart
    And I check out as "<first>" "<last>" with postal code "<zip>"
    Then I see the checkout error "<error>"

    Examples:
      | first | last  | zip   | error                          |
      |       | Lopez | 28001 | Error: First Name is required  |
      | Ana   |       | 28001 | Error: Last Name is required   |
      | Ana   | Lopez |       | Error: Postal Code is required |
