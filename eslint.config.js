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
    languageOptions: { globals: { ...globals.node, ...globals.browser } }, // page.evaluate callbacks run in the browser
  },
  {
    // every player-facing string comes from the string tables (spec §6, Languages): no literal passed to a text call in the shell
    files: ['src/game/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: "CallExpression[callee.property.name='label'][arguments.1.type='Literal']", message: 'Player-facing text comes from t(), not a literal.' },
        { selector: "CallExpression[callee.property.name='text'][arguments.2.type='Literal'][arguments.2.value!='']", message: 'Player-facing text comes from t(), not a literal.' },
        { selector: "CallExpression[callee.property.name='setText'][arguments.0.type='Literal']", message: 'Player-facing text comes from t(), not a literal.' },
      ],
    },
  },
  {
    // core stays framework-free (ADR-0003); so do the start-screen models (welcome-screen ADR-0002)
    files: ['src/core/**/*.ts', 'src/game/**/model/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['phaser', 'phaser/*'] }] },
  },
);
