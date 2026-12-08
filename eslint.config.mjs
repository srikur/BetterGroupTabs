import css from '@eslint/css';
import js from '@eslint/js';
import html from '@html-eslint/eslint-plugin';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

const noComments = {
    meta: {
        type: 'problem',
        messages: { forbidden: 'Comments and docstrings are forbidden. Remove this one.' },
        schema: [],
    },
    create(context) {
        const report = (node) => context.report({ loc: node.loc, messageId: 'forbidden' });
        return {
            Program: () => context.sourceCode.getAllComments?.().forEach(report),
            StyleSheet: () => context.sourceCode.comments.forEach(report),
            Comment: report,
        };
    },
};

const rules = { 'local/no-comments': 'error' };

export default defineConfig([
    {
        plugins: { local: { rules: { 'no-comments': noComments } } },
        linterOptions: { noInlineConfig: true },
    },
    {
        files: ['**/*.{js,mjs,cjs}'],
        extends: [js.configs.recommended],
        languageOptions: { globals: { ...globals.browser, ...globals.webextensions } },
        rules,
    },
    { files: ['**/*.css'], plugins: { css }, language: 'css/css', rules },
    { files: ['**/*.html'], plugins: { html }, language: 'html/html', rules },
]);
