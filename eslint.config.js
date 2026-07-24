import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import jsdoc from 'eslint-plugin-jsdoc'
import globals from 'globals'

/**
 * Flat ESLint config for ESM JavaScript + JSDoc.
 * Prettier handles formatting; ESLint focuses on correctness.
 */
export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/coverage/**',
      '**/dist/**',
      '**/.vite/**',
      // Future adapters not yet linted until implemented (cli/…).
      'adapters/playwright/**',
      'adapters/cli/**',
      'adapters/github-action/**',
    ],
  },
  js.configs.recommended,
  jsdoc.configs['flat/recommended'],
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      jsdoc,
    },
    rules: {
      // Prefer clear named exports in library code.
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      // Keep docs useful without being noisy on tiny helpers.
      'jsdoc/require-jsdoc': [
        'warn',
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
            ArrowFunctionExpression: false,
            FunctionExpression: false,
          },
        },
      ],
      'jsdoc/require-param-description': 'off',
      'jsdoc/require-returns-description': 'off',
      'jsdoc/require-property-description': 'off',
      'jsdoc/require-returns': 'off',
      'jsdoc/no-defaults': 'off',
      'jsdoc/no-undefined-types': 'off',
      'jsdoc/reject-function-type': 'off',
      'jsdoc/reject-any-type': 'off',
      'jsdoc/tag-lines': 'off',
    },
  },
  // Tests can be less strict about JSDoc.
  {
    files: ['**/tests/**/*.js'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
    },
  },
  // Typedef-only modules do not need method JSDoc noise.
  {
    files: ['**/schema/types.js'],
    rules: {
      'jsdoc/require-jsdoc': 'off',
    },
  },
  // Extension popup talks to the chrome.* APIs.
  {
    files: ['adapters/extension/src/popup/popup.js'],
    languageOptions: {
      globals: {
        chrome: 'readonly',
      },
    },
  },
  eslintConfigPrettier,
]
