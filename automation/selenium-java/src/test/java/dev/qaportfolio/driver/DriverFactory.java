package dev.qaportfolio.driver;

import dev.qaportfolio.config.Config;
import java.io.File;
import java.time.Duration;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeDriverService;
import org.openqa.selenium.chrome.ChromeOptions;

/**
 * Builds a headless Chrome session.
 * CHROME_BINARY and CHROMEDRIVER_PATH are optional: when unset, Selenium Manager finds or downloads
 * a matching browser and driver (what CI uses). Locally they point at a pre-installed Chromium and
 * a chromedriver of the same major version, because Selenium Manager cannot download here.
 */
public final class DriverFactory {

    private DriverFactory() {
    }

    public static WebDriver create() {
        ChromeOptions options = new ChromeOptions();
        if (Config.headless()) options.addArguments("--headless=new");
        options.addArguments("--window-size=1366,900", "--disable-dev-shm-usage", "--no-sandbox", "--lang=en-GB");
        // Chrome's password manager can show a "change your password" bubble after a demo login
        // (SauceDemo's public password is in breach lists); it steals clicks, so switch it off.
        options.setExperimentalOption("prefs", java.util.Map.of(
                "credentials_enable_service", false,
                "profile.password_manager_enabled", false,
                "profile.password_manager_leak_detection", false));
        options.addArguments("--disable-features=PasswordLeakDetection,PasswordCheck");
        Config.get("CHROME_BINARY").ifPresent(options::setBinary);

        ChromeDriverService.Builder service = new ChromeDriverService.Builder();
        Config.get("CHROMEDRIVER_PATH").ifPresent(path -> service.usingDriverExecutable(new File(path)));

        WebDriver driver = new ChromeDriver(service.build(), options);
        // Explicit waits only (see BasePage); implicit wait stays 0 so the two never mix.
        driver.manage().timeouts().implicitlyWait(Duration.ZERO);
        driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(45));
        return driver;
    }
}
