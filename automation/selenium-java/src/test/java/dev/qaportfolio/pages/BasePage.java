package dev.qaportfolio.pages;

import java.time.Duration;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

/** Shared waits and helpers. Page objects expose intent-level actions and state; assertions stay in steps. */
public abstract class BasePage {

    protected final WebDriver driver;
    protected final WebDriverWait wait;

    protected BasePage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }

    protected WebElement visible(By locator) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
    }

    protected WebElement clickable(By locator) {
        return wait.until(ExpectedConditions.elementToBeClickable(locator));
    }

    protected void type(By locator, String text) {
        WebElement el = visible(locator);
        el.clear();
        el.sendKeys(text);
    }

    protected Object js(String script, Object... args) {
        return ((JavascriptExecutor) driver).executeScript(script, args);
    }

    public String currentUrl() {
        return driver.getCurrentUrl();
    }

    /** Native HTML constraint-validation message of a field ("" when valid). Browser-locale dependent. */
    public String validationMessage(By locator) {
        return (String) js("return arguments[0].validationMessage;", driver.findElement(locator));
    }

    /** True when the field fails native validation because it is required and empty. */
    public boolean isValueMissing(By locator) {
        return (Boolean) js("return arguments[0].validity.valueMissing;", driver.findElement(locator));
    }
}
