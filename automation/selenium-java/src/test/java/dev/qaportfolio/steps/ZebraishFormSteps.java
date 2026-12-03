package dev.qaportfolio.steps;

import static org.assertj.core.api.Assertions.assertThat;

import dev.qaportfolio.context.TestContext;
import dev.qaportfolio.pages.zebraish.CollaborateFormPage;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.util.List;

/** Read-only checks: no step in this class submits the form. */
public class ZebraishFormSteps {

    private final TestContext context;
    private CollaborateFormPage form;

    public ZebraishFormSteps(TestContext context) {
        this.context = context;
    }

    @Given("I am on the Zebraish collaborate form")
    public void open() {
        form = new CollaborateFormPage(context.driver()).open();
        assertThat(form.formUsesNativeValidation()).as("form has no novalidate attribute").isTrue();
    }

    @Then("these fields are required:")
    public void required(List<String> fields) {
        for (String f : fields) assertThat(form.isRequired(f)).as("%s is required", f).isTrue();
    }

    @Then("these fields are optional:")
    public void optional(List<String> fields) {
        for (String f : fields) assertThat(form.isRequired(f)).as("%s is optional", f).isFalse();
    }

    @Then("the form is not valid")
    public void notValid() {
        assertThat(form.formIsValid()).isFalse();
    }

    @Then("the form is valid")
    public void valid() {
        assertThat(form.formIsValid()).as("invalid fields: %s", form.invalidFieldNames()).isTrue();
    }

    @Then("the invalid fields are:")
    public void invalidFields(List<String> expected) {
        assertThat(form.invalidFieldNames()).containsExactlyInAnyOrderElementsOf(expected);
    }

    @When("I type {string} into the {string} field")
    public void typeInto(String value, String field) {
        form.fill(field, value);
    }

    @Then("the {string} field is {string}")
    public void fieldState(String field, String state) {
        switch (state) {
            case "type mismatch" -> assertThat(form.hasTypeMismatch(field)).as("%s typeMismatch", field).isTrue();
            case "valid" -> assertThat(form.isFieldValid(field)).as("%s valid", field).isTrue();
            default -> throw new IllegalArgumentException(state);
        }
    }

    @When("I fill every required text field")
    public void fillRequired() {
        form.fill("name", "QA Selenium Check");
        form.fill("experience", "Automated validation check. Not a real application.");
        form.fill("pitch", "Automated validation check. Not a real application.");
    }

    @When("I accept the terms")
    public void acceptTerms() {
        form.tickTerms();
    }
}
