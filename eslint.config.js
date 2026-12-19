import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'prototypes/', 'public/', 'shots/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['scripts/**/*.mjs', '*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    // core stays framework-free (ADR-0003); so do the start-screen models (welcome-screen ADR-0002)
    files: ['src/core/**/*.ts', 'src/game/**/model/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['phaser', 'phaser/*'] }] },
  },
);
