import { World } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';

export interface CustomWorld extends World {
    // Playwright objects (may be null before initialization)
    browser?: Browser | null;
    context?: BrowserContext | null;
    page?: Page | null;

    // Test metadata
    testName?: string;
    startTime?: Date;

        // Parameters (from cucumber CLI or env)
        parameters: any;

            // Cucumber World.attach function (used to attach screenshots/traces)
            // Use `any` here to avoid TypeScript mismatch with cucumber's internal types
            attach: any;
}