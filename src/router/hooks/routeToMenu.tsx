// ~/utils/menu-from-route.tsx
import type { MenuProps } from 'antd'
import type { AppRouteObject } from '#/router'
import BadgeLabel from '~/components/menu/BadgeLabel'  // ← 新增

/** 组合绝对路径：父 '/orders' + 子 'flights' => '/orders/flights' */
function joinAbs(parentAbs = '', childRel = '') {
    const p = parentAbs.replace(/\/+$/, '')
    const c = childRel.replace(/^\/+/, '')
    return p ? `${p}/${c}` : `/${c}`
}

/** 从一级模块路由节点生成 antd Menu.items */
export function toMenuItemsFromModule(moduleRoot: AppRouteObject): MenuProps['items'] {
    const rootAbs = `/${moduleRoot.path}`               // e.g. '/orders'
    const nodes = 'children' in moduleRoot ? moduleRoot.children ?? [] : []

    const walk = (list: AppRouteObject[], parentAbs: string): MenuProps['items'] =>
        list
            .filter(r => !('index' in r && r.index))        // 忽略 index 重定向路由
            .filter(r => !r.meta?.hideMenu)             // 支持隐藏
            .sort((a, b) => (a.meta?.order ?? 0) - (b.meta?.order ?? 0))
            .map(r => {
                const absKey = r.meta?.key || (r.path ? joinAbs(parentAbs, r.path) : parentAbs)
                const label = r.meta?.label ?? r.path

                const showZero = !!r.meta?.showZeroBadge
                const overflow = r.meta?.overflowCount ?? 99
                const asDot = !!r.meta?.asDot
                // 若想用单独的 badgeKey，也可：const keyForBadge = r.meta?.badgeKey || absKey
                const keyForBadge = r.meta?.badgeKey || absKey

                const staticBadge = typeof r.meta?.badge === 'number' ? r.meta.badge : undefined

                const labelNode = (
                    <BadgeLabel
                        label={label}
                        keyPath={keyForBadge}
                        dot={asDot}
                        showZero={showZero}
                        overflowCount={overflow}
                        count={staticBadge}  // ← 新增
                    />
                )

                return {
                    key: absKey,                     // 用绝对路径当 key，点击时可直接 nav(key)
                    label: labelNode,
                    icon: r.meta?.icon,
                    children: r.children ? walk(r.children, absKey) : undefined,
                }
            })

    return walk(nodes, rootAbs)
}

/** 把一级模块路由包装为 { label, menus } 供 Shell 使用 */
export function toModuleShape(moduleRoot: AppRouteObject) {
    return {
        label: String(moduleRoot.meta?.label ?? moduleRoot.path),
        menus: toMenuItemsFromModule(moduleRoot),
    } as const
}
