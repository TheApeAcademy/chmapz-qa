package dev.qaportfolio.context;

import dev.qaportfolio.driver.DriverFactory;
import org.openqa.selenium.WebDriver;

/**
 * Scenario-scoped state shared between step classes through PicoContainer dependency injection.
 * One browser per scenario, created lazily and closed in Hooks.
 */
public class TestContext {

    private WebDriver driver;

    public WebDriver driver() {
        if (driver == null) driver = DriverFactory.create();
        return driver;
    }

    public boolean hasDriver() {
        return driver != null;
    }

    public void quit() {
        if (driver != null) {
            driver.quit();
            driver = null;
        }
    }
}
