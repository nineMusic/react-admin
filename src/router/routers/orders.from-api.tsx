// src/router/modules/from-api.all.tsx
import { Suspense } from 'react';
import { Spin } from 'antd';
import { Outlet, Navigate, type RouteObject } from 'react-router-dom';

import { routesFromApi } from '~/router/hooks/form-api';
import { menusFromApi } from '~/router/hooks/menus-form-api';
// ← 你的 mock 接口数据（可替换成真实接口）
import { ALL_ROUTES_API } from '~/mock/routes';
import type { MenuProps } from 'antd';
import PageOutlet from '../Pageoutlet';

/** 给每个根模块一个默认跳转（相对其根的“子路径”） */
const MODULE_DEFAULTS: Record<string, string | undefined> = {
    orders: 'flights/ticket',
    base: 'data',
    report: 'compreReport',
    customer: 'companyCustomer',
    user: 'user',           // 你的 mock 里是 route: 'user'（避免写成 userInfo）
}

/** 根节点 sequence 排序值（无则返回 +∞） */
function getRootSeq(root: any): number {
    const n = Number(root?.sequence)
    return Number.isFinite(n) ? n : Number.POSITIVE_INFINITY
}

// 先按根 sequence 排序，保证模块间顺序正确
const ROOTS_SORTED = [...(ALL_ROUTES_API ?? [])].sort((a, b) => getRootSeq(a) - getRootSeq(b))

/** 工具：给某个模块生成一段 RouteObject（含默认 index 跳转） */
function moduleRoutes(
    api: any[], // 这里传入的是“单个根”的数组：[root]
    opts?: { defaultToAbs?: string }
): RouteObject[] {
    const children = routesFromApi(api as any)   // 直接得到该根下所有孩子的 routes
    const indexRedirect = opts?.defaultToAbs
        ? [{ index: true, element: <Navigate to={opts.defaultToAbs} replace /> }]
        : []
    return [{
        path: '',
        element: (
            <PageOutlet />
        ),
        children: [...indexRedirect, ...children],
    }]
}
/* ---------------- 统一导出：全站路由 ---------------- */

// ✅ 全站路由：每个根一个 Outlet 容器 + 自己的 index 跳转
export const appRoutesFromApi: RouteObject[] =
    ROOTS_SORTED.flatMap((root) =>
        moduleRoutes(
            [root],
            { defaultToAbs: MODULE_DEFAULTS[root?.route as string] }
        )
    )
/* ---------------- 统一导出：各模块菜单（拍平与否都给） ---------------- */

function moduleMenusForRoot(root: any): NonNullable<MenuProps['items']> {
    const flattenAtLevel = root?.route === 'orders' ? 1 : undefined
    return (menusFromApi([root], { flattenAtLevel }) ?? []) as NonNullable<MenuProps['items']>
}
// ✅ 左侧菜单：orders 拍平，其它保持层级；再整体合并
export const ALL_SIDE_MENUS: MenuProps['items'] =
    ROOTS_SORTED.flatMap((root) => moduleMenusForRoot(root))