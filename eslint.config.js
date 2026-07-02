import typescript from '@typescript-eslint/eslint-plugin'
import prettier from 'eslint-config-prettier'
import astro from 'eslint-plugin-astro'

export default [
  {
    ignores: ['node_modules/**', 'dist/**', '.astro/**', 'w/']
  },

  // Astro files
  {
    files: ['*.astro'],
    plugins: { astro },
    languageOptions: {
      parser: 'astro-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
        extraFileExtensions: ['.astro'],
        ecmaVersion: 2024,
        sourceType: 'module'
      }
    },
    rules: {
      'no-undef': 'off' // Astro-specific
    }
  },

  // TypeScript/TSX
  {
    files: ['*.ts', '*.tsx'],
    plugins: { '@typescript-eslint': typescript },
    languageOptions: {
      parser: '@typescript-eslint/parser',
      parserOptions: {
        project: './tsconfig.json',
        ecmaVersion: 2024,
        sourceType: 'module'
      }
    },
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }]
    }
  },

  // General rules
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      ...prettier.rules
    }
  }
]
