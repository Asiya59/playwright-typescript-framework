import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  {
    ignores: ['node_modules/**', 'playwright-report/**', 'test-results/**', 'blob-report/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Rules for specs only. Page objects are allowed to hold locators.
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts'],
  },
  prettier,
);
