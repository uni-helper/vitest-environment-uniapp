<a href="https://uni-helper.js.org/vitest-environment-uniapp"><img src="./banner.svg" alt="banner" width="100%"/></a>

<a href="https://github.com/uni-helper/vitest-environment-uniapp/stargazers"><img src="https://img.shields.io/github/stars/uni-helper/vitest-environment-uniapp?colorA=005947&colorB=eee&style=for-the-badge"></a>
<a href="https://www.npmjs.com/package/flippedround/vitest-environment-uniapp"><img src="https://img.shields.io/npm/dm/vitest-environment-uniapp?colorA=005947&colorB=eee&style=for-the-badge"></a>
<a href="https://www.npmjs.com/package/flippedround/vitest-environment-uniapp"><img src="https://img.shields.io/npm/v/vitest-environment-uniapp?colorA=005947&colorB=eee&style=for-the-badge"></a>
<br/>

# Vitest environment for uni-app e2e tests

This package is a Vitest environment for uni-app end-to-end tests. It uses `@dcloudio/uni-automator`.

## Support

| Project | Mode | Script | Pages |
| --- | --- | --- | --- |
| uni-app Vue 3 | Standard | JavaScript / TypeScript | `.vue` / `.nvue` |
| uni-app x | Vapor | TypeScript | `.uvue` / `.vue` |

The environment supports uni-app x vapor mode, TypeScript, and `.uvue` pages. It does not support uni-app x VDOM mode or UTS scripts.

## Installation

```bash
pnpm add -D vitest-environment-uniapp @dcloudio/uni-automator
```

Install the dependencies of the uni-app project, such as `@dcloudio/uni-app`, `@dcloudio/uni-h5`, and `@dcloudio/vite-plugin-uni`.

For H5 tests, install `playwright` and a Playwright browser.

```bash
pnpm add -D playwright
pnpm exec playwright install chromium
```

The current H5 automator can time out or fail to connect at startup. This limitation is in `@dcloudio/uni-automator`. Check the automator version and the Vite `server.host` setting when H5 tests do not start.

## Usage

```bash
pnpm test
```

> package.json

```json
{
  "scripts": {
    "test": "vitest"
  }
}
```

> vitest.config.ts

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'uniapp',
    environmentOptions: {
      uniapp: {
        compile: true,
        platform: 'mp-weixin',
        projectPath: './src',
        port: 5121,
      },
    },
  },
})
```

The `environmentOptions.uniapp` object passes options to `@dcloudio/uni-automator`. Refer to the [uni-app automation test documentation](https://uniapp.dcloud.net.cn/worktile/auto/quick-start.html#jestconfigjs). The official documentation can lag behind the actual options. The `global.d.ts` file lists the common options and platform entries.

> tsconfig.json

```json
{
  "compilerOptions": {
    "types": [
      "vitest-environment-uniapp/types"
    ]
  }
}
```

## uni-app x vapor mode

The environment detects a uni-app x project from the manifest `uni-app-x` field, the `UNI_APP_X` environment variable, or a `.vapor` file.

The environment reads `manifest.json` from the input directory. If the project root contains both `src/manifest.json` and `src/pages.json`, the input directory is `src`. For other projects, the input directory is the project root.

The environment enables vapor mode when one of these conditions is true:

- `manifest.json` contains `"uni-app-x": { "vapor": true }`.
- An empty `.vapor` file exists in the input directory.
- `UNI_APP_X_VAPOR=true` or `UNI_APP_X_DOM2=true` is set before Vitest starts.

When vapor mode is enabled, the environment sets `UNI_APP_X=true`, `UNI_APP_X_VAPOR=true`, and `UNI_APP_X_DOM2=true` before it starts the automator. It does not override an explicit value of `false`.

Set `platform` to `h5` or `app`. Set `projectPath` to the project root or the input directory.

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'uniapp',
    environmentOptions: {
      uniapp: {
        compile: true,
        platform: 'h5',
        projectPath: '.',
        port: 5121,
      },
    },
  },
})
```

```json
// manifest.json
{
  "name": "example-uni-app-x",
  "appid": "__UNI__VITESTX",
  "uni-app-x": {
    "vapor": true
  }
}
```

Use `<script setup lang="ts">` in `.uvue` pages. The uni-app x compiler compiles the `.uvue` pages and the TypeScript code. Vitest compiles the `.test.ts` files.

## Options

The environment forwards `environmentOptions.uniapp` to `@dcloudio/uni-automator`. The `global.d.ts` file declares these entries:

| Option | Description |
| --- | --- |
| `compile` | Start the uni-app compiler before the test. |
| `platform` | Select the target platform, such as `h5`, `mp-weixin`, or `app`. |
| `projectPath` | Set the project root or the input directory. |
| `port` | Set the automator port. |
| `h5` | Set H5 test options. |
| `app` | Set uni-app x App test options. |
| `app-plus` | Set uni-app App test options. HBuilderX is required. |
| `mp-weixin` / `mp-alipay` / `mp-baidu` | Set mini program test options. |

The `app` and `app-plus` entries accept a nested `uni-app-x` object. The automator merges this object into the platform options for uni-app x projects. For the `app-harmony` platform, set the options in the `app` or `app-plus` entry.
