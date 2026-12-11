const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4178', browserName: 'chromium', headless: true },
  webServer: { command: 'npm run serve -- --host 127.0.0.1', url: 'http://127.0.0.1:4178', reuseExistingServer: false },
  outputDir: './test-results'
});