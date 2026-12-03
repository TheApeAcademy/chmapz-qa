package dev.qaportfolio.steps;

import static org.assertj.core.api.Assertions.assertThat;

import dev.qaportfolio.config.Config;
import dev.qaportfolio.context.TestContext;
import dev.qaportfolio.pages.champzz.ChampzzLoginPage;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.junit.jupiter.api.Assumptions;

public class ChampzzLoginSteps {

    private final TestContext context;
    private ChampzzLoginPage loginPage;

    public ChampzzLoginSteps(TestContext context) {
        this.context = context;
    }

    @Given("I am on the Champzz sign-in page")
    public void openLogin() {
        loginPage = new ChampzzLoginPage(context.driver()).open();
    }

    @When("I sign in with username {string} and password {string}")
    public void signIn(String user, String password) {
        loginPage.signIn(user, password);
    }

    @When("I sign in as the QA account with password {string}")
    public void signInAsQaWithPassword(String password) {
        loginPage.signIn(qaUser(), password);
    }

    @When("I sign in with the QA account")
    public void signInAsQa() {
        String password = Config.get("CHAMPZZ_QA_PASS").orElse(null);
        Assumptions.assumeTrue(password != null, "CHAMPZZ_QA_PASS not set (.env or CI secret)");
        loginPage.signIn(qaUser(), password);
    }

    @Then("I see the message {string}")
    public void seeMessage(String text) {
        assertThat(loginPage.showsMessage(text)).isTrue();
    }

    @Then("I am still on the sign-in page")
    public void stillOnLogin() {
        assertThat(loginPage.stillOnLoginPage()).as("URL %s", loginPage.currentUrl()).isTrue();
    }

    @Then("the {string} field reports a required-field error")
    public void requiredError(String field) {
        var locator = field.equals("username") ? ChampzzLoginPage.USERNAME : ChampzzLoginPage.PASSWORD;
        assertThat(loginPage.isValueMissing(locator)).as("%s validity.valueMissing", field).isTrue();
        assertThat(loginPage.validationMessage(locator)).as("%s validationMessage", field).isNotBlank();
    }

    @Then("I leave the sign-in page")
    public void leftLogin() {
        assertThat(loginPage.leftLoginPage()).isTrue();
    }

    private static String qaUser() {
        String user = Config.get("CHAMPZZ_QA_USER").orElse(null);
        Assumptions.assumeTrue(user != null, "CHAMPZZ_QA_USER not set (.env or CI secret)");
        return user;
    }
}
