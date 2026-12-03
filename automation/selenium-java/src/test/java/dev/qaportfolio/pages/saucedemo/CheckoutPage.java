package dev.qaportfolio.pages.saucedemo;

import dev.qaportfolio.pages.BasePage;
import java.math.BigDecimal;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;

/** The three checkout steps: information, overview, complete. */
public class CheckoutPage extends BasePage {

    private static final By FIRST_NAME = By.cssSelector("[data-test='firstName']");
    private static final By LAST_NAME = By.cssSelector("[data-test='lastName']");
    private static final By POSTAL_CODE = By.cssSelector("[data-test='postalCode']");
    private static final By CONTINUE = By.cssSelector("[data-test='continue']");
    private static final By ERROR = By.cssSelector("[data-test='error']");
    private static final By SUBTOTAL = By.cssSelector("[data-test='subtotal-label']");
    private static final By TAX = By.cssSelector("[data-test='tax-label']");
    private static final By TOTAL = By.cssSelector("[data-test='total-label']");
    private static final By FINISH = By.cssSelector("[data-test='finish']");
    private static final By COMPLETE_HEADER = By.cssSelector("[data-test='complete-header']");

    public CheckoutPage(WebDriver driver) {
        super(driver);
    }

    public CheckoutPage waitForInformationStep() {
        wait.until(ExpectedConditions.urlContains("checkout-step-one.html"));
        visible(FIRST_NAME);
        return this;
    }

    public CheckoutPage enterCustomer(String first, String last, String postalCode) {
        type(FIRST_NAME, first);
        type(LAST_NAME, last);
        type(POSTAL_CODE, postalCode);
        clickable(CONTINUE).click();
        return this;
    }

    public String error() {
        return visible(ERROR).getText();
    }

    public CheckoutPage waitForOverview() {
        wait.until(ExpectedConditions.urlContains("checkout-step-two.html"));
        visible(TOTAL);
        return this;
    }

    public BigDecimal subtotal() {
        return amount(SUBTOTAL);
    }

    public BigDecimal tax() {
        return amount(TAX);
    }

    public BigDecimal total() {
        return amount(TOTAL);
    }

    public CheckoutPage finish() {
        clickable(FINISH).click();
        wait.until(ExpectedConditions.urlContains("checkout-complete.html"));
        return this;
    }

    public String confirmation() {
        return visible(COMPLETE_HEADER).getText();
    }

    /** "Item total: $29.99" -> 29.99 */
    private BigDecimal amount(By label) {
        String text = visible(label).getText();
        return new BigDecimal(text.substring(text.indexOf('$') + 1));
    }
}
