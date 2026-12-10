// Copyright (c) 2025 TikTok Pte. Ltd.
// Licensed under the Apache License Version 2.0 that can be found in the
// LICENSE file in the root directory of this source tree.
import { defineConfig, mergeConfig } from 'vitest/config'
import { createVitestConfig } from '@lynx-js/react/testing-library/vitest-config'

const defaultConfig = await createVitestConfig()
const config = defineConfig({
  test: {
    // lynx-ui Button -> @lynx-js/react-use -> react-use/esm (import relative
    // tanpa ekstensi; Node ESM ketak gagal resolusi). Inline agar Vite yang
    // memproses & meresolusi ekstensi.
    server: {
      deps: {
        inline: [/react-use/],
      },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'lcov', 'html'],
      exclude: [
        'node_modules/**',
        'dist/**',
        'vitest.config.ts',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData/**',
        '**/tests/**'
      ]
    }
  },
})

export default mergeConfig(defaultConfig, config)
