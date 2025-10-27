// src/router/utils/path.ts
import type { MenuProps } from 'antd'

export function joinBySegs(...segs: (string | null | undefined)[]) {
const parts = segs
        .filter(Boolean)
        .map(s => String(s).replace(/^\/+|\/+$/g, ''));
    return '/' + parts.join('/');
}

// utils/menuIndex.ts
// utils/menuIndex.ts
export type MenuMeta = {
  title: string
  closable?: boolean
  pinned?: boolean
  parentKey?: string
  parentTitle?: string
}

function pickKey(it: any): string | undefined {
  return String(it?.key ?? it?.label?.props?.keyPath ?? '')
}

function pickTitle(it: any): string | undefined {
  console.log('[pickTitle] item:', it)
  const l = it?.label
  if (typeof l === 'string') return l
  if (l?.props?.label) return String(l.props.label) // ← 你的结构
  if (it?.meta?.title) return String(it.meta.title)
  if (it?.title) return String(it.title)
  if (it?.name) return String(it.name)
  return undefined
}

export function buildMenuIndex(items: MenuProps['items'] = []) {
  const map = new Map<string, MenuMeta>()
  const walk = (arr?: MenuProps['items'], parent?: { key?: string; title?: string }) => {
    for (const raw of arr ?? []) {
      if (!raw) continue
      const it = raw as any
      const key = pickKey(it)
      const title = pickTitle(it) ?? key
      if (key) {
        map.set(key, {
          title: title || key,
          closable: it?.closable,
          pinned: it?.pinned,
          parentKey: parent?.key,
          parentTitle: parent?.title,
        })
      }
      if (it?.children?.length) {
        walk(it.children, { key, title })
      }
    }
  }
  walk(items, undefined)
  return map
}
/** 最长前缀匹配（保留你现有的） */
export function matchMenuMeta(pathname: string, map: Map<string, MenuMeta>): MenuMeta | undefined {
  let best: { key: string; meta: MenuMeta } | undefined
  const clean = (p: string) => p.split('#')[0].split('?')[0]
  const pn = clean(pathname)
  for (const [key, meta] of map.entries()) {
    const kk = clean(key)
    if (pn === kk || pn.startsWith(kk + '/')) {
      if (!best || kk.length > best.key.length) best = { key: kk, meta }
    }
  }
  return best?.meta
}

/** 精确命中（只接受完全等于菜单项的 key） */
export function exactMenuMeta(pathname: string, map: Map<string, MenuMeta>) {
  const clean = (p: string) => p.split('#')[0].split('?')[0].replace(/\/+$/,'') || '/'
  const pn = clean(pathname)
  for (const [key, meta] of map.entries()) if (clean(key) === pn) return meta
  return undefined
}

export function makeTitleWithParent(opts: {
  pathname: string
  menuIndex: Map<string, MenuMeta>
  parentPrefixLen?: number   // 例如 2 表示父级取前两字
  childFallback?: string     // 子级命不中时的兜底（如接口 label 或路径最后一段）
}) {
  const { pathname, menuIndex, parentPrefixLen = 0, childFallback } = opts
  // 子：先尝试精确匹配（隐藏详情页通常匹配不到）
  const child = exactMenuMeta(pathname, menuIndex)
  // 父：若子不存在，用最长前缀匹配到的 meta；否则用子记录的 parentTitle
  const parentTitle =
    child?.parentTitle ??
    matchMenuMeta(pathname, menuIndex)?.title ??
    ''

  const childTitle =
    child?.title ??
    childFallback ??
    pathname.split('#')[0].split('?')[0].split('/').filter(Boolean).pop() ??
    '/'

  const parentPart = parentPrefixLen > 0 ? parentTitle.slice(0, parentPrefixLen) : parentTitle

  // 避免重复：当子标题本身以父前缀开头，就只用子
  if (!parentPart || childTitle.startsWith(parentPart)) return childTitle
  // 你可以用空格、斜杠或短横线分隔
  return `${parentPart}${childTitle}`
}


// utils/hiddenRoutes.ts
export type HiddenPattern = { regex: RegExp }

// 把 "ticket/:orderId" 这类相对路径拼成绝对路径，并转成正则
export function compileHiddenPatterns(modules: Array<{
  route: string        // 如 "ticket/:orderId" 或 "/orders/domestic-flights/ticket/:orderId"
  base?: string        // 可传父级基准 "/orders/domestic-flights"
  hidden?: boolean
}>): HiddenPattern[] {
  const toRegex = (p: string) => {
    // 支持 :param 动态段；不跨层匹配
    const esc = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
                 .replace(/\\:([a-zA-Z0-9_]+)/g, '[^/]+')
    return new RegExp('^' + esc + '$')
  }

  const list: HiddenPattern[] = []
  for (const m of modules) {
    if (!m.hidden) continue
    const full = m.route.startsWith('/') ? m.route
               : (m.base ? `${m.base.replace(/\/$/, '')}/${m.route.replace(/^\//, '')}` : m.route)
    list.push({ regex: toRegex(full) })
  }
  return list
}

export function isHiddenPath(pathname: string, patterns: HiddenPattern[]) {
  return patterns.some(p => p.regex.test(pathname))
}

export function buildTitleWithParent2Chars(opts: {
  pathname: string
  parentTitle?: string   // 最长前缀匹配到的父菜单标题（如 "国内机票"）
  selfTitle?: string     // 当前页标题（菜单子项或模块 label）
}) {
  const parent = (opts.parentTitle || '').toString()
  const prefix = parent ? parent.slice(0, 2) : ''  // 前两字
  const self = opts.selfTitle || parent || opts.pathname
  return prefix ? `${prefix}${self}` : self
}
