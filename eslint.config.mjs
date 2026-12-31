import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowObjectTypes: 'always' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { varsIgnorePattern: '^React$' },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-console': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['./*', '../*', '!./*.module.css'],
              message: 'Use the @/ alias for internal imports.',
            },
          ],
        },
      ],
    },
  },
  {
    // The chat endpoint logs one outcome line (never the key or text)
    files: ['src/app/api/**/*.ts'],
    rules: { 'no-console': ['error', { allow: ['info'] }] },
  },
  prettier,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'test-results/**',
    'playwright-report/**',
    'next-env.d.ts',
  ]),
])

export default eslintConfig
