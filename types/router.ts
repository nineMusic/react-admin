// types/router.ts（或 #/router）
import type { IndexRouteObject, NonIndexRouteObject, RouteObject } from 'react-router-dom'
import type { ReactNode } from 'react'

export interface RouteMeta {
  label?: string
  icon?: ReactNode
  key?: string       // 建议放“绝对路径”，作为 Menu 的唯一 key
  hideMenu?: boolean,
	hideTab?: boolean,
  order?: number
  // 角标策略：
  badge?: string | number // 显示的数字或文本
  badgeKey?: string       // 计数使用的 key（不写则默认等于 meta.key）
  showZeroBadge?: boolean // 0 是否显示
  overflowCount?: number  // 99+
  asDot?: boolean         // 是否用小红点（不显示数字）
}

/** index 路由（不能有 path/children） */
export type AppIndexRouteObject = Omit<IndexRouteObject, 'children'> & {
  meta?: RouteMeta
  order?: number         // ← 新增
}

/** 非 index 路由（必须有 path，可有 children） */
export type AppPathRouteObject = Omit<NonIndexRouteObject, 'children'> & {
  meta?: RouteMeta
  order?: number         // ← 新增
  children?: AppRouteObject[]
}

export type AppRouteObject = AppIndexRouteObject | AppPathRouteObject