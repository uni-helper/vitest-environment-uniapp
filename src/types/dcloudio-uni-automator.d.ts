type RecordUnknown = Record<string, unknown>

type UniAppXPlatformOptions = RecordUnknown & {
  'uni-app-x'?: RecordUnknown
}

declare module '@dcloudio/uni-automator' {
  export interface UniInitOptions {
    'compile'?: boolean
    'projectPath'?: string
    'platform'?: string
    'port'?: number
    'host'?: string
    'timeout'?: number
    'silent'?: boolean
    'cliPath'?: string
    'devtools'?: {
      remote?: boolean
      [key: string]: unknown
    }
    'h5'?: RecordUnknown
    'app'?: UniAppXPlatformOptions
    'app-plus'?: UniAppXPlatformOptions
    'mp-alipay'?: RecordUnknown
    'mp-weixin'?: RecordUnknown
    'mp-baidu'?: RecordUnknown
    [key: string]: unknown
  }

  export interface program {
    remote: (enable: boolean) => Promise<void>
    teardown?: () => Promise<void>
  }

  export class Automator {
    constructor()
    launch(options?: UniInitOptions): Promise<program>
  }

  export function initUni(program: program): unknown
}
