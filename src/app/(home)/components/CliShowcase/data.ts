export interface LogoMeta {
  href: string
  title: string
  /** 缺省时改用组件内联的 SVG，尺寸与对齐由 SVG 自身声明 */
  icon?: string
  size?: number
  marginTop?: number
}

export const logoItems: LogoMeta[] = [
  {
    href: 'https://nodejs.org',
    title: 'Node.js',
  },
  {
    href: 'https://tsx.hirok.io',
    title: 'tsx',
  },
  {
    href: 'https://typestrong.org/ts-node',
    title: 'ts-node',
    icon: 'logos:tsnode',
    size: 40,
  },
  {
    href: 'https://deno.com',
    title: 'Deno',
  },
  {
    href: 'https://bun.sh',
    title: 'Bun',
  },
  {
    href: 'https://www.python.org',
    title: 'Python',
    icon: 'logos:python',
    size: 40,
    marginTop: 2,
  },
  {
    href: 'https://golang.org',
    title: 'Go',
    icon: 'logos:go',
    size: 36,
    marginTop: 2,
  },
  {
    href: 'https://www.rust-lang.org',
    title: 'Rust',
    icon: 'vscode-icons:file-type-rust',
    size: 52,
  },
  {
    href: 'https://www.lua.org',
    title: 'Lua',
    icon: 'logos:lua',
    size: 48,
    marginTop: 2,
  },
  {
    href: 'https://www.ruby-lang.org',
    title: 'Ruby',
    icon: 'logos:ruby',
    size: 40,
    marginTop: 1,
  },
  {
    href: 'https://www.perl.org',
    title: 'Perl',
  },
]

export const fileExtensions = [
  'js',
  'ts',
  'py',
  'go',
  'rs',
  'lua',
  'rb',
  'pl',
  'c',
  'sh',
]

export interface CliCapabilityItem {
  key: 'concurrency' | 'sandbox'
  title: string
  tag?: string
  description: string
}

export const cliCapabilities: CliCapabilityItem[] = [
  {
    key: 'concurrency',
    title: '一键并发执行',
    description: '支持多任务并发执行，批量处理显著提速；各任务日志独立归档，互不干扰。',
  },
  {
    key: 'sandbox',
    title: '沙箱隔离运行',
    tag: '实验性',
    description: '在受限环境中执行代码，严格约束文件与网络访问，稳妥运行来源不明的脚本。',
  },
]
