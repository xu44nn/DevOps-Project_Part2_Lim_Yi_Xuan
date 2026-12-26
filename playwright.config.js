// @ts-check
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e',

    fullyParallel: false,

    forbidOnly: !!process.env.CI,

    retries: process.env.CI ? 2 : 0,

    workers: 1,

    reporter: 'html',

    use: {
        trace: 'on-first-retry',
        headless: true,

      // Automatically capture screenshots when tests fail
      screenshot: 'only-on-failure',

      // Retain video recordings when tests fail
      video: 'retain-on-failure',
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],

    // Automatically start the application server
    webServer: {
        command: 'node index.js',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
    },
});