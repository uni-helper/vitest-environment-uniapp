/**
 * Vitest Custom Environment for uni-app Automator
 *
 * This module provides a Vitest environment that integrates with uni-app's automator,
 * allowing you to run automated tests on uni-app projects using Vitest.
 *
 * Based on the original Jest environment implementation:
 * https://github.com/dcloudio/uni-app/blob/next/packages/uni-automator/dist/environment.js
 * https://github.com/dcloudio/uni-app/blob/next/packages/uni-automator/dist/teardown.js
 */

import type { UniInitOptions } from '@dcloudio/uni-automator'
import type { ParseError } from 'jsonc-parser'
import type { Environment } from 'vitest/environments'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { Automator, initUni } from '@dcloudio/uni-automator'
import { parse } from 'jsonc-parser'

interface Global {
  program: {
    teardown: () => Promise<void>
  }
  uni: unknown
}

interface UniAppXManifest {
  'uni-app-x'?: {
    vapor?: boolean
  }
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function resolveInputDir(projectPath?: string): string {
  const root = resolve(projectPath || process.env.UNI_INPUT_DIR || process.cwd())
  const nestedInputDir = join(root, 'src')
  // Match the input directory rule in @dcloudio/uni-automator.
  if (
    existsSync(join(nestedInputDir, 'manifest.json'))
    && existsSync(join(nestedInputDir, 'pages.json'))
  ) {
    return nestedInputDir
  }
  return root
}

function readManifest(inputDir: string): UniAppXManifest {
  const manifestPath = join(inputDir, 'manifest.json')
  if (!existsSync(manifestPath)) {
    return {}
  }
  const errors: ParseError[] = []
  const parsed: unknown = parse(readFileSync(manifestPath, 'utf8'), errors)
  if (errors.length > 0) {
    console.warn(`Cannot parse manifest at ${manifestPath}. Skip uni-app x detection.`)
    return {}
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {}
  }
  return parsed as UniAppXManifest
}

function configureUniAppX(options?: UniInitOptions): void {
  if (process.env.UNI_APP_X === 'false') {
    return
  }

  const inputDir = resolveInputDir(options?.projectPath)
  const manifest = readManifest(inputDir)
  const hasVaporFile = existsSync(join(inputDir, '.vapor'))
  const isUniAppX = process.env.UNI_APP_X === 'true' || 'uni-app-x' in manifest || hasVaporFile
  if (!isUniAppX) {
    return
  }

  process.env.UNI_APP_X = 'true'

  const vaporDisabled = process.env.UNI_APP_X_VAPOR === 'false' || process.env.UNI_APP_X_DOM2 === 'false'
  const vaporEnabled = process.env.UNI_APP_X_VAPOR === 'true'
    || process.env.UNI_APP_X_DOM2 === 'true'
    || manifest['uni-app-x']?.vapor === true
    || hasVaporFile
  if (vaporEnabled && !vaporDisabled) {
    process.env.UNI_APP_X_VAPOR = 'true'
    process.env.UNI_APP_X_DOM2 = 'true'
  }
}

class UniAppEnvironment implements Environment {
  name = 'uni-app'
  viteEnvironment = 'ssr'
  private TIME_TEARDOWN = 3000
  private _store: Record<string, any> = {
    init: false,
  }

  async setup(global: Global, options: { uniapp?: UniInitOptions }) {
    const uniappOptions = options?.uniapp
    if (this._store.init) {
      if (!global.program) {
        throw new Error('测试环境初始化失败，请重新运行测试')
      }
    }
    else {
      try {
        const platform = uniappOptions?.platform || process.env.UNI_PLATFORM
        configureUniAppX(uniappOptions)
        const launchOptions: UniInitOptions = {
          ...uniappOptions,
          platform,
        }
        if (
          (platform === 'app' || platform === 'app-plus' || platform === 'app-harmony')
          && !launchOptions.app
          && !launchOptions['app-plus']
        ) {
          launchOptions.app = {}
        }
        const automator = new Automator()
        const program = await automator.launch(launchOptions)

        if (uniappOptions?.devtools?.remote) {
          await program.remote(true)
        }

        const uni = initUni(program)
        this._store.uni = uni
        this._store.program = program
        this._store.init = true
      }
      catch (error) {
        this._store.init = false
        console.error('测试环境初始化失败', error)
        throw error
      }
    }

    global.uni = this._store.uni
    global.program = this._store.program

    return {
      teardown: async (global: Global) => {
        const { program } = global
        if (program && typeof program.teardown === 'function') {
          await program.teardown()
          await sleep(this.TIME_TEARDOWN)
        }
      },
    }
  }
}

const uniAppEnvironment = new UniAppEnvironment()
export default uniAppEnvironment
