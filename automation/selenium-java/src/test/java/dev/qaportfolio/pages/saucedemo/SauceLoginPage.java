package dev.qaportfolio.pages.saucedemo;

import dev.qaportfolio.config.Config;
import dev.qaportfolio.pages.BasePage;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class SauceLoginPage extends BasePage {

    private static final By USERNAME = By.cssSelector("[data-test='username']");
    private static final By PASSWORD = By.cssSelector("[data-test='password']");
    private static final By SUBMIT = By.cssSelector("[data-test='login-button']");
    private static final By ERROR = By.cssSelector("[data-test='error']");

    public SauceLoginPage(WebDriver driver) {
        super(driver);
    }

    public SauceLoginPage open() {
        driver.get(Config.saucedemoBaseUrl() + "/");
        visible(USERNAME);
        return this;
    }

    public InventoryPage loginAs(String user, String password) {
        type(USERNAME, user);
        type(PASSWORD, password);
        clickable(SUBMIT).click();
        return new InventoryPage(driver);
    }

    public String error() {
        return visible(ERROR).getText();
    }
}
