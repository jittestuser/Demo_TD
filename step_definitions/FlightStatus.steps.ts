import { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout, Given, When, Then } from '@cucumber/cucumber';
import { chromium, firefox, webkit, Page } from '@playwright/test';
import fs from 'fs-extra';
import { STEP_TIMEOUT, browserOptions, screenshotOptions, videoOptions, traceOptions, BASE_URL } from '../config/config';
import { createLogger } from '../utils/logger';
import { CustomWorld } from '../hooks/custom-world';
import { PlaywrightWrapper } from '../utils/wrapper';
import { Selectors } from './selectors';
 
const logger = createLogger('flight-status-steps');
/* export interface CustomWorld extends World {
  browser: Browser | null;
  context: BrowserContext | null;
  page: Page | null;
  testName: string;
  startTime: Date;
  parameters: {
    browser?: string;
  };
} */
 
// Set default timeout
setDefaultTimeout(STEP_TIMEOUT);
 
BeforeAll(async function () {
  logger.info('Setting up test environment');
  await fs.ensureDir('./reports/screenshots');
  await fs.ensureDir('./reports/videos');
  await fs.ensureDir('./reports/traces');
  await fs.ensureDir('./reports/allure-results');
  logger.info('Test environment setup complete');
});
 
// Cleanup after all tests
AfterAll(async function () {
  logger.info('Cleaning up test environment');
  logger.info('Test environment cleanup complete');
});
 
// Initialize browser before each scenario
Before(async function (this: CustomWorld, scenario) {
  this.startTime = new Date();
  this.testName = scenario.pickle.name.replace(/\s+/g, '-');
  logger.info(`Starting scenario: ${this.testName}`);
 
  // Get browser type from parameter or default to chromium
  const browserType = this.parameters.browser || "chrome";
  logger.info(`Using browser: ${browserType}`);
  switch (browserType) {
    case 'chrome':
      this.browser = await chromium.launch(browserOptions.chrome);
      break;
    case 'msedge':
      this.browser = await chromium.launch(browserOptions.msedge);
      break;
    case 'firefox':
      this.browser = await firefox.launch(browserOptions.firefox);
      break;
    case 'webkit':
      this.browser = await webkit.launch(browserOptions.webkit);
      break;
    default:
      throw new Error(`Unsupported browser type: ${browserType}`);
  }
 
  const browser: any = this.parameters.browser;
  const shouldSetViewportNull = ["chrome", "msedge", "chromium", "firefox"].includes(browser);
 
  const contextOptions: any = {
    recordVideo: videoOptions.enabled ? { dir: videoOptions.path } : undefined,
    ...(shouldSetViewportNull ? { viewport: null } : {})
  };
 
  this.context = await this.browser.newContext(contextOptions);
 
  if (traceOptions.enabled) {
    await this.context.tracing.start({
      screenshots: true,
      snapshots: true,
    });
  }
 
  this.page = await this.context.newPage();
});
 
// Cleanup after each scenario
After(async function (this: CustomWorld, scenario) {
  logger.info(`Finishing scenario: ${this.testName}`);
 
  if (scenario.result?.status === Status.FAILED || Status.PASSED) {
    if (this.page && screenshotOptions.takeOnFailure) {
      const timeStamp = Date.now();
      const screenshotPath = `${screenshotOptions.path}${this.testName}${timeStamp}-failure.png`;
      await this.page.screenshot({ path: screenshotPath, fullPage: false });
      const screenshot = fs.readFileSync(screenshotPath);
      this.attach(screenshot, 'image/png');
 
      logger.info(`Screenshot saved to: ${screenshotPath}`);
    }
  }
 
 
  if (traceOptions.enabled && this.context) {
    const timeStamp = Date.now();
    const tracePath = `${traceOptions.path}${this.testName}${timeStamp}.zip`;
    await this.context.tracing.stop({ path: tracePath });
    // For Allure reporting, attach the trace to the scenario result
    // This uses built-in cucumber attachment mechanism which Allure reporter picks up
    const trace = fs.readFileSync(tracePath);
    this.attach(trace, 'application/zip');
    logger.info(`Trace saved to: ${tracePath}`);
  }
 
  if (this.browser) {
    await this.browser.close();
  }
 
  const endTime = new Date();
  const start = this.startTime ? this.startTime.getTime() : endTime.getTime();
  const duration = endTime.getTime() - start;
  logger.info(`Scenario completed in ${duration}ms`);
});
 
import { expect } from 'chai';
const selectors = new Selectors();
 
 
 
const getWrapper = (world: any): PlaywrightWrapper => new PlaywrightWrapper(world.page);
 
// Navigation step removed to avoid ambiguity with Registeryourevent.steps.ts
// If you need a shared navigation helper, convert the wrapper call into a reusable function.
 
When('user clicks on Flight status', async function () {
  const wrapper = getWrapper(this);
  await wrapper.retry(async () => {
    await wrapper.click(selectors.flightStatusNav);
    logger.info('Clicked Flight status');
  });
});
 
When('user clicks on Find by Routes', async function () {
  const wrapper = getWrapper(this);
  await wrapper.click(selectors.findByRoutesBtn);
  logger.info('Clicked Find by Routes');
});
 
 
When('user enters {string} as the departure location', async function (location: string) {
    const wrapper = getWrapper(this);
    await wrapper.page.waitForSelector(selectors.fromField, { state: 'visible', timeout: 10000 });
    await wrapper.fill(selectors.fromField, location);
    await wrapper.page.waitForTimeout(1000); // Wait for suggestions to appear
    await wrapper.click(selectors.chooseoptionfromfield);
    await wrapper.page.waitForTimeout(500); // Wait for selection to register
    await wrapper.page.keyboard.press('Enter');
    logger.info(`Entered departure location: ${location}`);
  });
 
 
When('user enters {string} as the arrival location', async function (location: string) {
  const wrapper = getWrapper(this);
  await wrapper.page.waitForSelector(selectors.toField, { state: 'visible', timeout: 10000 });
  await wrapper.fill(selectors.toField, location);
  await wrapper.page.waitForTimeout(1000); // Wait for suggestions to appear
  await wrapper.click(selectors.chooseoptiontofield);
  await wrapper.page.waitForTimeout(500); // Wait for selection to register
  await wrapper.page.keyboard.press('Enter');
  logger.info(`Entered arrival location: ${location}`);
});
 
When('user clicks on the date dropdown', async function () {
  const wrapper = getWrapper(this);
  await wrapper.click(selectors.dateField);
  logger.info('Opened date picker');
});
 
When('user chooses the date of the flight', async function () {
  const wrapper = getWrapper(this);
  await wrapper.retry(async () => {
    const dateOpt = wrapper.page.locator(selectors.dateSelectable).first();
    try {
      if (await dateOpt.count() > 0) {
        await dateOpt.click();
      } else {
        await wrapper.page.keyboard.press('Enter');
      }
    } catch (error) {
      logger.warn('Failed to select date, retrying...');
      throw error;
    }
  }, { retries: 3, delay: 1000 });
  logger.info('Selected flight date');
});
 
When('user clicks on the Search button', async function () {
  const wrapper = getWrapper(this);
  await wrapper.click(selectors.searchButton);
  // wait for results to appear
  await wrapper.page.waitForLoadState('networkidle', { timeout: 30000 });
  logger.info('Clicked Search');
});
 
When('user clicks on the Stops dropdown', async function () {
  const wrapper = getWrapper(this);
  await wrapper.click(selectors.stopsDropdown);
  logger.info('Opened Stops dropdown');
});
 
When('user selects the No stops option', async function () {
  const wrapper = getWrapper(this);
  await wrapper.click(selectors.noStopsOptionText);
  await wrapper.click(selectors.closeicon);
  logger.info('Selected No stops/Nonstop');
});
 
 
 
 
 
 
// When('user selects the No stops option', async function () {
//   const wrapper = getWrapper(this);
//   const noStops = wrapper.page.locator(selectors.noStopsOptionText).first();
//   if (await noStops.count() > 0) {
//     await noStops.click();
//   } else {
//     // fallback: press ArrowDown/Enter to choose first option
//     await wrapper.page.keyboard.press('ArrowDown');
//     await wrapper.page.keyboard.press('Enter');
//   }
//   logger.info('Selected No stops/Nonstop');
// });
 
// When('user clicks on the target flight', async function () {
//   const wrapper = getWrapper(this);
//   const firstResult = wrapper.page.locator(selectors.resultsRow).first();
//   await firstResult.waitFor({ state: 'visible', timeout: 10000 });
//   await firstResult.click();
//   logger.info('Clicked target flight (first result)');
// });
 
// Then('user verifies the flight status is On time', async function () {
//   const wrapper = getWrapper(this);
//   let statusText = '';
//   const statusLoc = wrapper.page.locator(selectors.flightStatusText);
//   if (await statusLoc.count() > 0) {
//     statusText = (await statusLoc.first().innerText()).trim();
//   } else {
//     // fallback: search for "On time" text anywhere in the details panel
//     statusText = (await wrapper.page.locator('text=On time').first().innerText().catch(() => '')).trim();
//   }
//   logger.info(`Found flight status: "${statusText}"`);
//   expect(statusText.toLowerCase()).to.contain('on time');
// });
 
// Then('user records the duration of the flight', async function () {
//   const wrapper = getWrapper(this);
//   let duration = '';
//   const dur = wrapper.page.locator(selectors.durationLabel).first();
//   if (await dur.count() > 0) {
//     duration = (await dur.innerText()).trim();
//   } else {
//     // heuristic: find "h" and "m" pattern
//     duration = (await wrapper.page.locator('text=/\\d+h \\d+m/').first().innerText().catch(() => '')).trim();
//   }
//   this.flightDuration = duration;
//   logger.info(`Recorded duration: ${duration}`);
// });
 
// Then('user records the distance of travel', async function () {
//   const wrapper = getWrapper(this);
//   let distance = '';
//   const dist = wrapper.page.locator(selectors.distanceLabel).first();
//   if (await dist.count() > 0) {
//     distance = (await dist.innerText()).trim();
//   } else {
//     distance = (await wrapper.page.locator('text=/\\d+(?:,\\d+)?\\s*(km|mi)/i').first().innerText().catch(() => '')).trim();
//   }
//   this.flightDistance = distance;
//   logger.info(`Recorded distance: ${distance}`);
// });
 