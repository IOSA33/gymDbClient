const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const tseslint = require('typescript-eslint');
const stylistic = require('@stylistic/eslint-plugin');

module.exports = defineConfig([
    expoConfig,
    {
        files: ['**/*.ts', '**/*.tsx'],
        extends: [
            tseslint.configs.strictTypeChecked,
            tseslint.configs.stylisticTypeChecked,
            stylistic.configs.customize({
                indent: 4,
                semi: true,
                quotes: 'double',
                jsx: true,
                braceStyle: '1tbs',
                commaDangle: 'always-multiline',
            }),
        ],
        languageOptions: {
            parserOptions: {
                projectService: true,
            },
        },
        rules: {
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/explicit-function-return-type': [
                'error',
                { allowExpressions: true, allowTypedFunctionExpressions: true },
            ],
            '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
            ],
            '@typescript-eslint/restrict-template-expressions': [
                'error',
                { allowNumber: true },
            ],
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
            ],

            'eqeqeq': ['error', 'always'],
            'no-console': ['warn', { allow: ['warn', 'error', 'log', 'info'] }],
        },
    },
    {
        ignores: ['dist/*', 'node_modules/*', '.expo/*', 'expo-env.d.ts'],
    },
]);