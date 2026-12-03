import { defineConfig } from '@playwright/test';

/**
 * Por padrão os testes sobem uma instância local do ServeRest (npx serverest),
 * o que deixa a execução rápida, isolada e sem depender da internet.
 * Para rodar contra outro ambiente, informe BASE_URL (ex.: BASE_URL=https://serverest.dev).
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';
const usarServidorLocal = !process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL,
    extraHTTPHeaders: { Accept: 'application/json' },
  },
  webServer: usarServidorLocal
    ? {
        command: 'npx serverest --nodoc',
        url: `${baseURL}/usuarios`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      }
    : undefined,
});
