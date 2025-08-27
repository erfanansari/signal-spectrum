import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({
  baseDirectory: import.meta.dirname,
})

export default [
  // Global ignores
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      '.vercel/**',
      'next-env.d.ts',
      '*.config.*',
    ],
  },
  // Next.js configurations with TypeScript support
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
]