package dev.qaportfolio.steps;

import static org.assertj.core.api.Assertions.assertThat;

import dev.qaportfolio.config.Config;
import dev.qaportfolio.context.TestContext;
import dev.qaportfolio.pages.saucedemo.CartPage;
import dev.qaportfolio.pages.saucedemo.CheckoutPage;
import dev.qaportfolio.pages.saucedemo.InventoryPage;
import dev.qaportfolio.pages.saucedemo.SauceLoginPage;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.math.BigDecimal;
import java.util.List;

public class SauceDemoSteps {

    private final TestContext context;
    private InventoryPage inventory;
    private CartPage cart;
    private CheckoutPage checkout;

    public SauceDemoSteps(TestContext context) {
        this.context = context;
    }

    @Given("I am signed in to SauceDemo as {string}")
    public void signIn(String user) {
        inventory = new SauceLoginPage(context.driver()).open()
                .loginAs(user, Config.get("SAUCEDEMO_PASSWORD", "secret_sauce"))
                .waitUntilLoaded();
        assertThat(inventory.title()).isEqualTo("Products");
    }

    @When("I add these products to the cart:")
    public void addProducts(List<String> products) {
        products.forEach(inventory::add);
        assertThat(inventory.cartCount()).isEqualTo(products.size());
    }

    @When("I open the cart")
    public void openCart() {
        cart = inventory.openCart();
    }

    @Then("the cart contains exactly:")
    public void cartContains(List<String> products) {
        assertThat(cart.productNames()).containsExactlyInAnyOrderElementsOf(products);
    }

    @When("I check out as {string} {string} with postal code {string}")
    public void checkoutAs(String first, String last, String zip) {
        checkout = cart.checkout().enterCustomer(first, last, zip);
    }

    @Then("the item total is {string}, the tax is {string} and the total is {string}")
    public void totals(String subtotal, String tax, String total) {
        checkout.waitForOverview();
        assertThat(checkout.subtotal()).isEqualByComparingTo(new BigDecimal(subtotal));
        assertThat(checkout.tax()).isEqualByComparingTo(new BigDecimal(tax));
        assertThat(checkout.total()).isEqualByComparingTo(new BigDecimal(total));
    }

    @When("I finish the order")
    public void finish() {
        checkout.finish();
    }

    @Then("I see the confirmation {string}")
    public void confirmation(String text) {
        assertThat(checkout.confirmation()).isEqualTo(text);
    }

    @Then("the cart is empty")
    public void cartEmpty() {
        assertThat(new InventoryPage(context.driver()).cartCount()).isZero();
    }

    @Then("I see the checkout error {string}")
    public void checkoutError(String error) {
        assertThat(checkout.error()).isEqualTo(error);
    }
}
