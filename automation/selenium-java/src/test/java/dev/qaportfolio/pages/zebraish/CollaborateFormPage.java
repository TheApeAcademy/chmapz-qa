package dev.qaportfolio.pages.zebraish;

import dev.qaportfolio.config.Config;
import dev.qaportfolio.pages.BasePage;
import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

/**
 * Zebraish /collaborate application form (the site's only public contact form; it reaches a real inbox).
 *
 * SAFETY: this page object has no submit method on purpose. Validation is checked with the browser's
 * constraint-validation API (checkValidity / validity flags), which never sends the form.
 */
public class CollaborateFormPage extends BasePage {

    public static final By FORM = By.xpath("//form[.//input[@name='name']]");
    public static final By NAME = By.name("name");
    public static final By EMAIL = By.name("email");
    public static final By PHONE = By.name("phone");
    public static final By PORTFOLIO = By.name("portfolio_url");
    public static final By EXPERIENCE = By.name("experience");
    public static final By PITCH = By.name("pitch");
    public static final By AGREE = By.name("agree_terms");

    public CollaborateFormPage(WebDriver driver) {
        super(driver);
    }

    public CollaborateFormPage open() {
        driver.get(Config.zebraishBaseUrl() + "/collaborate");
        visible(NAME);
        return this;
    }

    public static By field(String name) {
        return switch (name) {
            case "name" -> NAME;
            case "email" -> EMAIL;
            case "phone" -> PHONE;
            case "portfolio_url" -> PORTFOLIO;
            case "experience" -> EXPERIENCE;
            case "pitch" -> PITCH;
            case "agree_terms" -> AGREE;
            default -> throw new IllegalArgumentException("Unknown field " + name);
        };
    }

    public void fill(String fieldName, String value) {
        type(field(fieldName), value);
    }

    public void tickTerms() {
        WebElement box = driver.findElement(AGREE);
        if (!box.isSelected()) js("arguments[0].click();", box);
    }

    public boolean isRequired(String fieldName) {
        return driver.findElement(field(fieldName)).getAttribute("required") != null;
    }

    public String inputType(String fieldName) {
        return driver.findElement(field(fieldName)).getAttribute("type");
    }

    /** Runs native validation on the whole form without submitting it. */
    public boolean formIsValid() {
        return (Boolean) js("return arguments[0].checkValidity();", driver.findElement(FORM));
    }

    public boolean hasTypeMismatch(String fieldName) {
        return (Boolean) js("return arguments[0].validity.typeMismatch;", driver.findElement(field(fieldName)));
    }

    public boolean isFieldValid(String fieldName) {
        return (Boolean) js("return arguments[0].validity.valid;", driver.findElement(field(fieldName)));
    }

    public boolean formUsesNativeValidation() {
        return !(Boolean) js("return arguments[0].noValidate;", driver.findElement(FORM));
    }

    @SuppressWarnings("unchecked")
    public List<String> invalidFieldNames() {
        return (List<String>) js(
                "return Array.from(arguments[0].elements).filter(e => e.name && !e.name.startsWith('$') && !e.validity.valid).map(e => e.name);",
                driver.findElement(FORM));
    }
}
