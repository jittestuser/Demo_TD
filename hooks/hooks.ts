import { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium } from '@playwright/test';
import fs from 'fs-extra';
import { STEP_TIMEOUT } from '../config/config';
import { CustomWorld } from './custom-world';

// Set default timeout for all steps
setDefaultTimeout(STEP_TIMEOUT);

// Helper function to close browser safely
async function closeBrowser(world: CustomWorld): Promise<void> {
  if (world.browser) {
    try {
      await world.browser.close();
    } catch (e) {
      // Ignore browser close errors
    }
    // Clear related references
    world.browser = null;
    world.context = null;
    world.page = null;
  }
}

// Create report directories
BeforeAll(async function () {
  await fs.ensureDir('./reports/screenshots');
});

// Clean up after all tests
AfterAll(async function () {
  // All tests completed
});

// Set up browser for each test
Before(async function (this: CustomWorld, scenario) {
  try {
    this.startTime = new Date();
    this.testName = scenario.pickle.name.replace(/\\s+/g, '-');

    // Close any existing browser
    await closeBrowser(this);

    // Start browser
    this.browser = await chromium.launch({
      headless: false,
      args: ['--start-maximized', '--disable-notifications']
    });

    // Create context and page
    this.context = await this.browser.newContext({
      viewport: null,
      acceptDownloads: true,
      ignoreHTTPSErrors: true,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.110 Safari/537.36',
      bypassCSP: true, // This helps prevent some pop-ups
      serviceWorkers: 'block' // This reduces background tabs
    });

    this.page = await this.context.newPage();
  } catch (error) {
    throw error;
  }
});

// Clean up after each test
After(async function (this: CustomWorld, scenario) {
  try {
    // Take screenshot if test failed
    if (scenario.result?.status === Status.FAILED) {
      if (this.page && typeof (this.page as any).isClosed === 'function' && !(this.page as any).isClosed()) {
        try {
          const screenshotPath = `./reports/screenshots/${this.testName}-failure.png`;
          await this.page.screenshot({ path: screenshotPath });
          const screenshot = fs.readFileSync(screenshotPath);
          this.attach(screenshot, 'image/png');
        } catch (error) {
          // Screenshot failed, continue with cleanup
        }
      }
    }

    // Close browser
    await closeBrowser(this);

  } catch (error) {
    throw error;
  }
});