/**
 * Shared ESLint flat config (ESLint 9+). Each app spreads this into its own
 * eslint.config.js and adds what it needs (e.g. React plugins in apps/web).
 * @type {import('eslint').Linter.Config}
 */
export default {
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  rules: {
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    // Enforce ESM — no require()
    'no-restricted-globals': ['error', { name: 'require', message: 'Use ESM import instead.' }],
  },
}
