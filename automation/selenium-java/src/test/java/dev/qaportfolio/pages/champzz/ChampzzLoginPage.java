package dev.qaportfolio.pages.champzz;

import dev.qaportfolio.config.Config;
import dev.qaportfolio.pages.BasePage;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;

public class ChampzzLoginPage extends BasePage {

    public static final String INVALID_CREDENTIALS = "That username/email and password do not match.";

    public static final By USERNAME = By.name("login");
    public static final By PASSWORD = By.name("password");
    private static final By SUBMIT = By.xpath("//button[@type='submit' and normalize-space()='Sign in']");

    public ChampzzLoginPage(WebDriver driver) {
        super(driver);
    }

    public ChampzzLoginPage open() {
        driver.get(Config.champzzBaseUrl() + "/login");
        visible(USERNAME);
        return this;
    }

    public void signIn(String user, String password) {
        type(USERNAME, user);
        type(PASSWORD, password);
        clickable(SUBMIT).click();
    }

    public boolean showsMessage(String text) {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(
                By.xpath("//*[normalize-space(text())=" + xpathLiteral(text) + "]"))).isDisplayed();
    }

    public boolean leftLoginPage() {
        return wait.until(d -> !d.getCurrentUrl().contains("/login"));
    }

    public boolean stillOnLoginPage() {
        return driver.getCurrentUrl().contains("/login");
    }

    private static String xpathLiteral(String s) {
        return s.contains("'") ? "\"" + s + "\"" : "'" + s + "'";
    }
}
