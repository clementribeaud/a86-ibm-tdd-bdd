const { When, Then, BeforeAll, AfterAll, setDefaultTimeout } = require('@cucumber/cucumber');
const { Builder, By, Key, until, Select } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');
const assert = require('assert');

setDefaultTimeout(60000);
// Helper function to get a form field by its ID
async function getField(driver, fieldName) {
  const elementId = 'product_' + fieldName.toLowerCase().replace(/ /g, '_');
  return driver.findElement(By.id(elementId));
}



// Helper function to get a button by its ID
async function getButton(driver, buttonText) {
  const buttonId = buttonText.toLowerCase() + '-btn';
  return driver.findElement(By.id(buttonId));
}

When('I visit the {string}', async function (pageName) {
  await this.driver.get(this.parameters.baseUrl + '/');
});

Then('I should see {string} in the title', async function (expectedTitle) {
  const actualTitle = await this.driver.getTitle();
  assert.strictEqual(actualTitle.includes(expectedTitle), true, `Expected title to include "${expectedTitle}", but got "${actualTitle}"`);
});

Then('I should not see {string}', async function (text) {
  const pageSource = await this.driver.getPageSource();
  assert.strictEqual(pageSource.includes(text), false, `Expected not to see "${text}" on the page`);
});

When('I set the {string} to {string}', async function (fieldName, value) {
  const field = await getField(this.driver, fieldName);
  await field.clear();
  await field.sendKeys(value);
});

When('I select {string} in the {string} dropdown', async function (value, dropdownName) {
  const dropdownElement = await getField(this.driver, dropdownName);
  const select = new Select(dropdownElement);
  await select.selectByVisibleText(value);
});



When('I copy the {string} field', async function (fieldName) {
  const field = await getField(this.driver, fieldName);
  this.copiedId = await field.getAttribute('value');
  assert.ok(this.copiedId, `Could not copy value from field "${fieldName}"`);
});

Then('the {string} field should be empty', async function (fieldName) {
  const field = await getField(this.driver, fieldName);
  const value = await field.getAttribute('value');
  assert.strictEqual(value, '', `Expected field "${fieldName}" to be empty, but it was "${value}"`);
});

When('I paste the {string} field', async function (fieldName) {
  assert.ok(this.copiedId, 'No ID was copied to paste.');
  const field = await getField(this.driver, fieldName);
  await field.clear();
  await field.sendKeys(this.copiedId);
});

Then('I should see {string} in the {string} field', async function (expectedValue, fieldName) {
  const field = await getField(this.driver, fieldName);
  await this.driver.wait(until.elementIsVisible(field), 10000);
  const actualValue = await field.getAttribute('value');
  assert.strictEqual(actualValue, expectedValue, `Expected "${expectedValue}" in field "${fieldName}", but got "${actualValue}"`);
});

Then('I should see {string} in the {string} dropdown', async function (expectedValue, dropdownName) {
  const dropdown = await getField(this.driver, dropdownName);
  const select = new Select(dropdown);
  const selectedOption = await select.getFirstSelectedOption();
  const actualValue = await selectedOption.getText();
  assert.strictEqual(actualValue, expectedValue, `Expected "${expectedValue}" in dropdown "${dropdownName}", but got "${actualValue}"`);
});

When('I change {string} to {string}', async function (fieldName, newValue) {
  const field = await getField(this.driver, fieldName);
  await field.clear();
  await field.sendKeys(newValue);
});




When('I press the {string} button', async function (label) {
  const button = await getButton(this.driver, label);
  await button.click();
});

Then('I should see the message {string}', async function (message) {
  const flash = await this.driver.findElement(By.id('flash_message'));
  await this.driver.wait(until.elementTextContains(flash, message), 5000);
});

Then('the search results contain {string}', async function (text) {
  const results = await this.driver.findElement(By.id('search_results'));
  await this.driver.wait(until.elementTextContains(results, text), 5000);
});
Then('the search results exclude {string}', async function (text) {
  const results = await this.driver.findElement(By.id('search_results'));
  assert.ok(!(await results.getText()).includes(text));
});
