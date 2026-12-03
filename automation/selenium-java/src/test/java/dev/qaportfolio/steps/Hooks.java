package dev.qaportfolio.steps;

import dev.qaportfolio.context.TestContext;
import io.cucumber.java.After;
import io.cucumber.java.Scenario;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;

public class Hooks {

    private final TestContext context;

    public Hooks(TestContext context) {
        this.context = context;
    }

    @After
    public void tearDown(Scenario scenario) {
        if (context.hasDriver()) {
            if (scenario.isFailed()) {
                byte[] png = ((TakesScreenshot) context.driver()).getScreenshotAs(OutputType.BYTES);
                scenario.attach(png, "image/png", "failure-screenshot");
                scenario.log("URL at failure: " + context.driver().getCurrentUrl());
            }
            context.quit();
        }
    }
}
