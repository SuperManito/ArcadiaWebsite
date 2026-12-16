'use client'
import type { ReactNode } from 'react'
import type { ComboboxOption } from '@/components/ui/creatable-combobox'
import type { SegmentedItem } from '@/components/ui/segmented'
import { Checkbox } from '@base-ui/react/checkbox'
import { Input } from '@base-ui/react/input'
import { NumberField } from '@base-ui/react/number-field'
import { Popover } from '@base-ui/react/popover'
import { Switch } from '@base-ui/react/switch'
import { Tabs } from '@base-ui/react/tabs'
import { createDynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock.core'
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { DockerIcon, Icon, PodmanIcon } from '@/components/Icon'
import { CreatableCombobox } from '@/components/ui/creatable-combobox'
import { usePortalThemeStyle } from '@/components/ui/portal-theme'
import { Segmented } from '@/components/ui/segmented'
import { highlighter } from '@/lib/highlighter'

type CliType = 'docker' | 'podman'
type ComposeType = 'docker-compose-v2' | 'docker-compose-v1' | 'podman-compose'

const mirrorOptions: ComboboxOption[] = [
  { label: '无', value: '' },
  { label: '阿里云（官方备用镜像）', value: 'registry.cn-hangzhou.aliyuncs.com/' },
  { label: '毫秒镜像', value: 'docker.1ms.run/' },
  { label: 'DaoCloud 道客', value: 'docker.m.daocloud.io/' },
]

const mountOptions: ComboboxOption[] = [
  { label: '配置文件', value: 'config' },
  { label: '运行日志', value: 'log' },
  { label: '个人文件', value: 'scripts' },
  { label: '代码仓库', value: 'repo' },
  { label: '远程文件', value: 'raw' },
  { label: 'TG机器人', value: 'tgbot' },
]

const defaultInstallDir = '/opt/arcadia'
const inputClass = 'h-7 w-full rounded-md border border-fd-border bg-fd-background px-2 text-[13px] text-fd-foreground outline-none transition placeholder:text-fd-muted-foreground focus:border-fd-primary focus:ring-2 focus:ring-fd-primary/20'

function useInstallSharedState() {
  const [windowWidth, setWindowWidth] = useState<number | null>(null)
  useEffect(() => {
    setWindowWidth(window.innerWidth)
    const handler = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  const isMobile = windowWidth !== null && windowWidth < 997

  const [mirror, setMirror] = useState('')
  const [mirrorItems, setMirrorItems] = useState(mirrorOptions)
  const [network, setNetwork] = useState('bridge')
  const [networkItems, setNetworkItems] = useState<ComboboxOption[]>([
    { label: 'bridge', value: 'bridge' },
    { label: 'host', value: 'host' },
    { label: 'none', value: 'none' },
  ])
  const [selectedMounts, setSelectedMounts] = useState([
    'config',
    'log',
    'scripts',
    'repo',
    'raw',
  ])
  const [useCurrentDir, setUseCurrentDir] = useState(false)
  const [containerName, setContainerName] = useState('arcadia')
  const [hostname, setHostname] = useState('arcadia')
  const [port, setPort] = useState(5678)

  // 挂载顺序固定按 mountOptions 排列，保证生成的命令顺序稳定
  function toggleMount(value: string, checked: boolean) {
    setSelectedMounts((prev) => {
      const next = checked
        ? [...prev, value]
        : prev.filter(m => m !== value)
      return mountOptions.map(o => o.value).filter(v => next.includes(v))
    })
  }

  return {
    isMobile,
    mirror,
    setMirror,
    mirrorItems,
    setMirrorItems,
    network,
    setNetwork,
    networkItems,
    setNetworkItems,
    selectedMounts,
    toggleMount,
    useCurrentDir,
    setUseCurrentDir,
    containerName,
    setContainerName,
    hostname,
    setHostname,
    port,
    setPort,
  }
}

type SharedState = ReturnType<typeof useInstallSharedState>

function buildRunCommand(type: CliType, s: SharedState) {
  const prefix = s.useCurrentDir ? '$(pwd)' : defaultInstallDir
  const imagePrefix = type === 'podman'
    ? s.mirror || 'docker.io/'
    : s.mirror
  const lines = [
    `${type} run -dit`,
    `--name ${s.containerName}`,
    `--hostname ${s.hostname}`,
    `--network ${s.network}`,
    ...(type === 'docker'
      ? ['--restart always']
      : []),
    '--cap-add SYS_PTRACE',
    `-p ${s.port}:5678`,
    ...s.selectedMounts.map(mount => `-v ${prefix}/${mount}:/arcadia/${mount}`),
    `${imagePrefix}supermanito/arcadia`,
  ]
  return lines.join(' \\\n')
}

function buildComposeFile(type: ComposeType, s: SharedState) {
  const isPodman = type === 'podman-compose'
  const prefix = s.useCurrentDir ? '.' : defaultInstallDir
  const imagePrefix = isPodman
    ? s.mirror || 'docker.io/'
    : s.mirror
  const lines = [
    ...(type === 'docker-compose-v1'
      ? [`version: '2.0'`]
      : []),
    'services:',
    '  arcadia:',
    `    image: ${imagePrefix}supermanito/arcadia`,
    `    container_name: ${s.containerName}`,
    `    hostname: ${s.hostname}`,
    ...(isPodman
      ? []
      : ['    restart: always']),
    '    tty: true',
    '    cap_add:',
    '      - SYS_PTRACE',
    `    network_mode: ${s.network}`,
    '    ports:',
    `      - ${s.port}:5678`,
    ...(s.selectedMounts.length > 0
      ? [
          '    volumes:',
          ...s.selectedMounts.map(mount => `      - ${prefix}/${mount}:/arcadia/${mount}`),
        ]
      : []),
  ]
  return lines.join('\n')
}

const DynamicCodeBlock = createDynamicCodeBlock({ highlighter })

function CodeBlock({ code }: { code: string }) {
  return (
    <DynamicCodeBlock
      lang="bash"
      code={code}
    />
  )
}

function Field({ label, children }: { label: string, children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="shrink-0 text-[13px] text-fd-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

function Segment<T extends string>({ value, onChange, items, ariaLabel, equalSlots = true }: {
  value: T
  onChange: (value: T) => void
  items: SegmentedItem[]
  ariaLabel: string
  equalSlots?: boolean
}) {
  return (
    <Segmented
      aria-label={ariaLabel}
      items={items}
      value={value}
      onChange={v => onChange(v as T)}
      size="md"
      equalSlots={equalSlots}
      radius={8}
      inset={2}
      trackColor="var(--color-fd-secondary)"
      thumbColor="var(--color-fd-background)"
      textColor="var(--color-fd-muted-foreground)"
      activeTextColor="var(--color-fd-foreground)"
      thumbClassName="[filter:drop-shadow(0_1px_2px_rgb(0_0_0/0.15))]"
    />
  )
}

function AdvancedConfig({ s }: { s: SharedState }) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const portalTheme = usePortalThemeStyle(triggerRef)
  return (
    <Popover.Root>
      <Popover.Trigger
        ref={triggerRef}
        openOnHover
        delay={100}
        closeDelay={200}
        className={`inline-flex h-8 cursor-pointer items-center rounded-md bg-fd-muted text-sm font-medium text-fd-foreground outline-none transition-colors hover:bg-fd-accent ${s.isMobile
          ? 'w-8 justify-center'
          : 'gap-1.5 px-2.5'}`}
      >
        <Icon size={18} width={18} height={18} style={{ display: 'block', maxWidth: 18, maxHeight: 18 }}>line-md:cog-loop</Icon>
        {!s.isMobile && <span>高级配置</span>}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side={s.isMobile ? 'bottom' : 'left'}
          align={s.isMobile ? 'end' : 'start'}
          sideOffset={8}
          collisionPadding={8}
          className="z-50"
        >
          <Popover.Popup style={portalTheme} className="w-64 origin-(--transform-origin) rounded-xl border border-fd-border bg-fd-popover p-4 text-fd-popover-foreground shadow-lg outline-none transition duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0">
            <div className="space-y-2">
              <div className="text-sm font-semibold text-fd-foreground">基础配置</div>
              <Field label="容器名称">
                <Input
                  className={inputClass}
                  placeholder="请输入"
                  value={s.containerName}
                  onChange={e => s.setContainerName(e.target.value)}
                />
              </Field>
              <Field label="主机名称">
                <Input
                  className={inputClass}
                  placeholder="请输入"
                  value={s.hostname}
                  onChange={e => s.setHostname(e.target.value)}
                />
              </Field>
              <Field label="网络模式">
                <CreatableCombobox
                  className="w-full min-w-0"
                  placeholder="请选择"
                  options={s.networkItems}
                  value={s.network}
                  onValueChange={s.setNetwork}
                  onOptionsChange={s.setNetworkItems}
                />
              </Field>
              <Field label="端口映射">
                <NumberField.Root
                  className="w-full min-w-0"
                  value={s.port}
                  onValueChange={value => s.setPort(value ?? 5678)}
                  min={1}
                  max={65535}
                  step={1}
                  format={{ useGrouping: false }}
                >
                  <NumberField.Group className="flex h-7 items-center overflow-hidden rounded-md border border-fd-border bg-fd-background transition focus-within:border-fd-primary focus-within:ring-2 focus-within:ring-fd-primary/20">
                    <NumberField.Decrement className="flex h-full w-6 shrink-0 cursor-pointer items-center justify-center text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground disabled:opacity-40">
                      <Icon size={14} width={14} height={14} style={{ display: 'block' }}>mdi:minus</Icon>
                    </NumberField.Decrement>
                    <NumberField.Input className="h-full w-full min-w-0 bg-transparent text-center text-[13px] text-fd-foreground outline-none" />
                    <NumberField.Increment className="flex h-full w-6 shrink-0 cursor-pointer items-center justify-center text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground disabled:opacity-40">
                      <Icon size={14} width={14} height={14} style={{ display: 'block' }}>mdi:plus</Icon>
                    </NumberField.Increment>
                  </NumberField.Group>
                </NumberField.Root>
              </Field>
              <Field label="镜像加速">
                <CreatableCombobox
                  className="w-full min-w-0"
                  placeholder="请选择"
                  options={s.mirrorItems}
                  value={s.mirror}
                  onValueChange={s.setMirror}
                  onOptionsChange={s.setMirrorItems}
                />
              </Field>
            </div>
            <div className="mt-4 space-y-2 border-t border-fd-border pt-4">
              <div className="text-sm font-semibold text-fd-foreground">挂载目录配置</div>
              <div className="flex select-none items-center justify-between gap-3">
                <span className="text-[13px] text-fd-foreground">挂载至当前目录</span>
                <Switch.Root
                  checked={s.useCurrentDir}
                  onCheckedChange={s.setUseCurrentDir}
                  className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-fd-muted-foreground/40 outline-none transition focus-visible:ring-2 focus-visible:ring-fd-primary/40 data-checked:bg-fd-primary"
                >
                  <Switch.Thumb className="pointer-events-none block size-4 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform dark:bg-fd-foreground data-checked:translate-x-4.5" />
                </Switch.Root>
              </div>
              <div className="grid select-none grid-cols-2 gap-x-3 gap-y-2 pt-0.5">
                {mountOptions.map(option => (
                  <label key={option.value} className="flex cursor-pointer items-center gap-2 text-[13px] text-fd-foreground">
                    <Checkbox.Root
                      checked={s.selectedMounts.includes(option.value)}
                      onCheckedChange={checked => s.toggleMount(option.value, checked)}
                      className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-fd-muted-foreground/40 bg-fd-background outline-none transition data-unchecked:hover:border-fd-primary/60 focus-visible:ring-2 focus-visible:ring-fd-primary/40 data-checked:border-fd-primary data-checked:bg-fd-primary"
                    >
                      <Checkbox.Indicator className="flex text-fd-primary-foreground">
                        <Icon size={12} width={12} height={12} style={{ display: 'block' }}>mdi:check</Icon>
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

function CliInstall({ s }: { s: SharedState }) {
  const [type, setType] = useState<CliType>('docker')

  return (
    <div>
      <div className="flex items-center justify-between gap-2 pb-2.5 text-sm">
        <Segment
          ariaLabel="容器运行时"
          value={type}
          onChange={setType}
          equalSlots={!s.isMobile}
          items={[
            { value: 'docker', label: 'Docker', icon: <DockerIcon /> },
            { value: 'podman', label: 'Podman', icon: <PodmanIcon /> },
          ]}
        />
        <AdvancedConfig s={s} />
      </div>
      <CodeBlock code={buildRunCommand(type, s)} />
    </div>
  )
}

function ComposeInstall({ s }: { s: SharedState }) {
  const [type, setType] = useState<ComposeType>('docker-compose-v2')

  const composeFileName = type === 'podman-compose'
    ? 'podman-compose.yaml'
    : 'docker-compose.yaml'

  const steps = [
    {
      label: '新建 YAML 文件',
      code: s.useCurrentDir
        ? `touch ${composeFileName}`
        : `mkdir -p ${defaultInstallDir} && cd ${defaultInstallDir}\ntouch ${composeFileName}`,
    },
    {
      label: (
        <>
          编辑
          {' '}
          <code className="rounded bg-fd-muted px-1 py-0.5 font-mono text-[0.85em]">{composeFileName}</code>
        </>
      ),
      code: buildComposeFile(type, s),
    },
    {
      label: '启动容器',
      code: type === 'podman-compose'
        ? 'podman-compose up -d'
        : 'docker-compose up -d',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between gap-2 pb-2.5 text-sm">
        <Segment
          ariaLabel="编排方式"
          value={type}
          onChange={setType}
          equalSlots={!s.isMobile}
          items={[
            {
              value: 'docker-compose-v2',
              label: s.isMobile ? 'V2' : 'Docker V2',
              icon: <DockerIcon />,
            },
            {
              value: 'docker-compose-v1',
              label: s.isMobile ? 'V1' : 'Docker V1',
              icon: <DockerIcon />,
            },
            { value: 'podman-compose', label: 'Podman', icon: <PodmanIcon /> },
          ]}
        />
        <AdvancedConfig s={s} />
      </div>
      <div className="space-y-3">
        {steps.map((step, index) => (
          <div key={index}>
            <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-fd-foreground">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-fd-muted text-xs text-fd-muted-foreground">
                {index + 1}
              </span>
              {step.label}
            </div>
            <CodeBlock code={step.code} />
          </div>
        ))}
      </div>
    </div>
  )
}

export function InstallCommand() {
  const s = useInstallSharedState()
  const [activeKey, setActiveKey] = useState('cli')
  const contentRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | 'auto'>('auto')
  useEffect(() => {
    if (!contentRef.current)
      return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setHeight(entry.contentRect.height)
      }
    })
    observer.observe(contentRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div>
      <Tabs.Root value={activeKey} onValueChange={value => setActiveKey(String(value))}>
        <Tabs.List className="relative mb-4 flex items-center justify-center gap-8 border-b border-fd-border">
          <Tabs.Tab
            value="cli"
            className="relative cursor-pointer px-1 pb-2.5 pt-1 font-mono text-base font-semibold text-fd-muted-foreground outline-none transition-colors hover:text-fd-foreground data-active:text-fd-foreground"
          >
            CLI 命令行
          </Tabs.Tab>
          <Tabs.Tab
            value="compose"
            className="relative cursor-pointer px-1 pb-2.5 pt-1 font-mono text-base font-semibold text-fd-muted-foreground outline-none transition-colors hover:text-fd-foreground data-active:text-fd-foreground"
          >
            Compose 编排
          </Tabs.Tab>
          <Tabs.Indicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) rounded-full bg-fd-primary transition-all duration-300" />
        </Tabs.List>
      </Tabs.Root>
      <motion.div
        animate={{ height }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        style={{ overflow: 'hidden' }}
      >
        <div ref={contentRef}>
          <motion.div
            key={activeKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            {activeKey === 'cli'
              ? <CliInstall s={s} />
              : <ComposeInstall s={s} />}
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
