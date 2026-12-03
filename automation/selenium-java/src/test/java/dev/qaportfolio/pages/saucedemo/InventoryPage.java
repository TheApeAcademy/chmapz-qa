package dev.qaportfolio.pages.saucedemo;

import dev.qaportfolio.pages.BasePage;
import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;

public class InventoryPage extends BasePage {

    private static final By TITLE = By.cssSelector("[data-test='title']");
    private static final By ITEM_NAMES = By.cssSelector("[data-test='inventory-item-name']");
    private static final By CART_BADGE = By.cssSelector("[data-test='shopping-cart-badge']");
    private static final By CART_LINK = By.cssSelector("[data-test='shopping-cart-link']");

    public InventoryPage(WebDriver driver) {
        super(driver);
    }

    /** "Sauce Labs Bolt T-Shirt" -> "sauce-labs-bolt-t-shirt" (SauceDemo's data-test suffix). */
    static String slug(String productName) {
        return productName.toLowerCase().replace(' ', '-');
    }

    public InventoryPage waitUntilLoaded() {
        wait.until(ExpectedConditions.urlContains("inventory.html"));
        visible(TITLE);
        return this;
    }

    public String title() {
        return visible(TITLE).getText();
    }

    public List<String> productNames() {
        return driver.findElements(ITEM_NAMES).stream().map(WebElement::getText).toList();
    }

    public InventoryPage add(String productName) {
        clickable(By.cssSelector("[data-test='add-to-cart-" + slug(productName) + "']")).click();
        visible(By.cssSelector("[data-test='remove-" + slug(productName) + "']"));
        return this;
    }

    public int cartCount() {
        List<WebElement> badge = driver.findElements(CART_BADGE);
        return badge.isEmpty() ? 0 : Integer.parseInt(badge.get(0).getText());
    }

    public CartPage openCart() {
        clickable(CART_LINK).click();
        return new CartPage(driver).waitUntilLoaded();
    }
}
