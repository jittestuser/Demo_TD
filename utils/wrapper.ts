import { Page, Locator } from '@playwright/test';
import { DEFAULT_TIMEOUT } from '../config/config';
import { createLogger } from './logger';
 
const logger = createLogger('wrapper');
 
/**
 * Wrapper class for Playwright Page interactions
 */
export class PlaywrightWrapper {
  public page: Page;
  private maxRetries: number = 3;
  private retryDelay: number = 1000;
 
  constructor(page: Page) {
    this.page = page;
  }
 
  /**
   * Navigate to a URL
   * @param url - The URL to navigate to
   */
  async navigateTo(url: string): Promise<void> {
    logger.info(`Navigating to: ${url}`);
    await this.page.goto(url, { waitUntil: 'load', timeout: DEFAULT_TIMEOUT });
  }
 
  /**
   * Get page title
   * @returns The page title
   */
  async getTitle(): Promise<string> {
    const title = await this.page.title();
    logger.info(`Page title: ${title}`);
    return title;
  }
 
  /**
   * Get the current URL
   * @returns The current URL
   */
  async getCurrentUrl(): Promise<string> {
    const url = this.page.url();
    logger.info(`Current URL: ${url}`);
    return url;
  }

  /**
   * Retry an action multiple times
   * @param action - The action to retry
   * @returns The result of the action
   */
  async retry<T>(action: () => Promise<T>, config?: { retries?: number; delay?: number }): Promise<T> {
    const retries = config?.retries || this.maxRetries;
    const delay = config?.delay || this.retryDelay;
    let lastError: Error | undefined;
    
    logger.info(`Starting action with ${retries} retries and ${delay}ms delay`);
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        logger.info(`Attempt ${attempt}/${retries}`);
        const result = await action();
        logger.info(`Attempt ${attempt} succeeded`);
        return result;
      } catch (error: any) {
        lastError = error;
        logger.warn(`Attempt ${attempt}/${retries} failed: ${error.message}`);
        
        if (attempt < retries) {
          logger.info(`Waiting ${delay}ms before retry attempt ${attempt + 1}`);
          await this.page.waitForTimeout(delay);
        } else {
          logger.error(`All ${retries} retry attempts failed. Last error: ${error.message}`);
        }
      }
    }
    throw lastError;
  }
 
  /**
   * Click on an element
   * @param selector - The element selector
   */
  async click(selector: string): Promise<void> {
    logger.info(`Attempting to click on: ${selector}`);
    try {
      // Wait for element to be visible and stable
      const element = this.page.locator(selector);
      await element.waitFor({ state: 'visible', timeout: DEFAULT_TIMEOUT });
      
      // Ensure element is ready to receive clicks
      await this.page.waitForSelector(selector, { 
        state: 'visible',
        timeout: DEFAULT_TIMEOUT
      });

      // Scroll element into view and click
      await element.scrollIntoViewIfNeeded();
      await element.click({ timeout: DEFAULT_TIMEOUT });
      
      logger.info(`Successfully clicked on: ${selector}`);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      logger.error(`Failed to click on ${selector}: ${error.message}`);
      throw error;
    }
  }
 
  /**
   * Double click on an element
   * @param selector - The element selector
   */
  async doubleClick(selector: string): Promise<void> {
    logger.info(`Double clicking on: ${selector}`);
    await this.page.dblclick(selector, { timeout: DEFAULT_TIMEOUT });
  }
 
  /**
   * Fill an input element
   * @param selector - The input element selector
   * @param value - The value to fill
   */
  async fill(selector: string, value: string): Promise<void> {
    logger.info(`Filling ${selector} with value: ${value}`);
    await this.page.locator(selector).clear();
    await this.page.fill(selector, value, { timeout: DEFAULT_TIMEOUT });
  }
 
  /**
   * Check if an element is visible
   * @param selector - The element selector
   * @returns True if the element is visible, false otherwise
   */
  async isVisible(selector: string): Promise<boolean> {
    logger.info(`Checking if ${selector} is visible`);
    const element = this.page.locator(selector);
    return await element.isVisible({ timeout: DEFAULT_TIMEOUT });
  }
 
  /**
   * Wait for an element to be visible
   * @param selector - The element selector
   * @param timeout - The timeout in milliseconds (optional)
   */
  async waitForVisible(selector: string, timeout = DEFAULT_TIMEOUT): Promise<void> {
    logger.info(`Waiting for ${selector} to be visible`);
    await this.page.waitForSelector(selector, { state: 'visible', timeout });
  }
 
  /**
   * Wait for an element to be hidden
   * @param selector - The element selector
   * @param timeout - The timeout in milliseconds (optional)
   */
  async waitForHidden(selector: string, timeout = DEFAULT_TIMEOUT): Promise<void> {
    logger.info(`Waiting for ${selector} to be hidden`);
    await this.page.waitForSelector(selector, { state: 'hidden', timeout });
  }
 
  /**
   * Get text from an element
   * @param selector - The element selector
   * @returns The element text
   */
  async getText(selector: string): Promise<string> {
    logger.info(`Getting text from: ${selector}`);
    const text = await this.page.locator(selector).innerText({ timeout: DEFAULT_TIMEOUT });
    logger.info(`Text content: ${text}`);
    return text;
  }
 
  /**
   * Get all text values from elements matching a selector
   * @param selector - The element selector
   * @returns Array of text values
   */
  async getAllTexts(selector: string): Promise<string[]> {
    logger.info(`Getting all texts from: ${selector}`);
    const elements = this.page.locator(selector);
    const count = await elements.count();
    const texts: string[] = [];
   
    for (let i = 0; i < count; i++) {
      const text = await elements.nth(i).innerText();
      texts.push(text);
    }
   
    logger.info(`Found ${texts.length} texts`);
    return texts;
  }
 
  /**
   * Select an option from a dropdown by value
   * @param selector - The dropdown selector
   * @param value - The value to select
   */
  async selectByValue(selector: string, value: string): Promise<void> {
    logger.info(`Selecting value ${value} from dropdown ${selector}`);
    await this.page.selectOption(selector, { value });
  }
 
  /**
   * Select an option from a dropdown by label
   * @param selector - The dropdown selector
   * @param label - The label to select
   */
  async selectByLabel(selector: string, label: string): Promise<void> {
    logger.info(`Selecting label ${label} from dropdown ${selector}`);
    await this.page.selectOption(selector, { label });
  }
 
  /**
   * Switch to a tab by index
   * @param index - The tab index
   */
  async switchToTab(index: number): Promise<void> {
    logger.info(`Switching to tab index: ${index}`);
    const pages = this.page.context().pages();
   
    if (index >= pages.length) {
      throw new Error(`Tab index out of bounds: ${index}, total tabs: ${pages.length}`);
    }
   
    this.page = pages[index];
    await this.page.bringToFront();
  }
 
  /**
   * Take a screenshot
   * @param path - The file path to save the screenshot
   */
  async takeScreenshot(path: string): Promise<void> {
    logger.info(`Taking screenshot: ${path}`);
    await this.page.screenshot({ path, fullPage: true });
  }
 
  /**
   * Execute JavaScript in the page context
   * @param script - The JavaScript code to execute
   * @param args - Arguments to pass to the script
   * @returns The result of script execution
   */
  async executeScript<T>(script: string, ...args: any[]): Promise<T> {
    logger.info('Executing JavaScript');
    return await this.page.evaluate(script, ...args);
  }
 
  /**
   * Refresh the current page
   */
  async refresh(): Promise<void> {
    logger.info('Refreshing page');
    await this.page.reload({ waitUntil: 'networkidle' });
  }
 
  /**
   * Go back in browser history
   */
  async goBack(): Promise<void> {
    logger.info('Going back in browser history');
    await this.page.goBack({ waitUntil: 'networkidle' });
  }
 
  /**
   * Go forward in browser history
   */
  async goForward(): Promise<void> {
    logger.info('Going forward in browser history');
    await this.page.goForward({ waitUntil: 'networkidle' });
  }
}
 