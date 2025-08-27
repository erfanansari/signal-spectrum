import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
})

const eslintConfig = [
  // Global ignores
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      '.vercel/**',
      'next-env.d.ts',
    ],
  },
  // Next.js configurations with TypeScript support
  ...compat.extends('next/core-web-vitals'),
  ...compat.extends('next/typescript'),
  // Fix for ESLint 9 compatibility issues
  {
    rules: {
      '@next/next/no-duplicate-head': 'off',
      '@next/next/no-page-custom-font': 'off',
      '@next/next/no-before-interactive-script-outside-document': 'off',
    },
  },
]

export default eslintConfig