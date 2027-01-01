export interface ScrollFeatureItem {
  title: string
  description: string
  imgUrlDark: string
  imgUrlLight: string
  badge: string
  icon: string
}

export const scrollFeatures: ScrollFeatureItem[] = [
  {
    title: '定时任务数据监控可视化',
    description: '多维监控仪表盘实时呈现运行状态与历史趋势，异常一眼定位。',
    imgUrlDark: '/images/feature/scroll-feature-1-dark.png',
    imgUrlLight: '/images/feature/scroll-feature-1-light.png',
    badge: '任务可视化',
    icon: 'tabler:chart-line',
  },
  {
    title: '灵活的脚本订阅与仓库同步',
    description: 'Git 仓库一键拉取脚本，远程单文件直接订阅，内容始终与上游同步。',
    imgUrlDark: '/images/feature/scroll-feature-2-dark.png',
    imgUrlLight: '/images/feature/scroll-feature-2-light.png',
    badge: '代码同步',
    icon: 'tabler:git-branch',
  },
  {
    title: '全天候的服务健康监测',
    description: 'HTTP、TCP 与 Ping 三类探测按分钟巡检，连续失败即刻推送告警。',
    imgUrlDark: '/images/feature/scroll-feature-3-dark.png',
    imgUrlLight: '/images/feature/scroll-feature-3-light.png',
    badge: '健康监测',
    icon: 'tabler:activity',
  },
  {
    title: '强大的运行日志检索',
    description: '内容高亮、实时滚动追踪与日期范围过滤，异常排查直观可控。',
    imgUrlDark: '/images/feature/scroll-feature-4-dark.png',
    imgUrlLight: '/images/feature/scroll-feature-4-light.png',
    badge: '日志检索',
    icon: 'mdi:text-box-search-outline',
  },
  {
    title: '桌面级文件管理',
    description: '平铺与列表视图自由切换，支持框选多选、拖拽移动等桌面级交互。',
    imgUrlDark: '/images/feature/scroll-feature-5-dark.png',
    imgUrlLight: '/images/feature/scroll-feature-5-light.png',
    badge: '文件管理',
    icon: 'tabler:folder-open',
  },
]
