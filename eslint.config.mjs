import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import importPlugin from 'eslint-plugin-import-x';
import tseslint from 'typescript-eslint';

// Eslint-plugin-import-x is registered as "import", like in the other demo apps, so its rules keep the import/ prefix.
const importConfig = (config) => ({
  ...config,
  plugins: { import: importPlugin },
  rules: Object.fromEntries(Object.entries(config.rules).map(([name, value]) => [name.replace(/^import-x\//, 'import/'), value])),
});

export default defineConfig(
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      importConfig(importPlugin.flatConfigs.recommended),
      importConfig(importPlugin.flatConfigs.typescript),
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@angular-eslint/prefer-inject': 'off',
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
      'arrow-body-style': ['warn', 'as-needed'],
      'capitalized-comments': ['warn', 'always', { ignorePattern: 'drag,?$|theme,?$|locale,?$|localeImport' }],
      'import/no-named-as-default': 'off',
      'import/no-unresolved': 'off',
      'import/order': ['warn', { alphabetize: { order: 'asc', caseInsensitive: true } }],
      'no-var': 'warn',
      'one-var': ['error', 'never'],
      'prefer-arrow-callback': 'warn',
      'sort-imports': ['warn', { ignoreCase: true, ignoreDeclarationSort: true }],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/click-events-have-key-events': 'off',
      '@angular-eslint/template/interactive-supports-focus': 'off',
    },
  },
);
