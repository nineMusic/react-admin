// src/router/menus-from-api.tsx
import type { MenuProps } from 'antd'
import { Iconify } from '~/components/icon'
import type { ApiRouteNode } from '~/mock/routes'
import { joinBySegs } from '~/utils/path'
import BadgeLabel from '~/components/menu/BadgeLabel'

type MenuItems = NonNullable<MenuProps['items']>

function childrenVisible(n: ApiRouteNode[]) {
    return n.filter(x => x.hidden !== true && x.status === '0')
}

export function menusFromApi(
    nodes: ApiRouteNode[],
    options?: { flattenAtLevel?: number; onlyLeafBadge?: boolean } // ← 可选：只给叶子加角标
): MenuProps['items'] {
    const { flattenAtLevel, onlyLeafBadge = false } = options ?? {}

    function walk(list: ApiRouteNode[], segs: string[], level: number): MenuItems {
        const vis = childrenVisible(list).sort((a, b) => Number(a.sequence) - Number(b.sequence))
        const out: MenuItems = []

        for (const n of vis) {
            const curSegs = n.route ? [...segs, n.route] : segs
            const key = joinBySegs(...curSegs)

            const hasKids = Array.isArray(n.children) && n.children.length > 0
            // 原始文字标签
            const rawLabel = n.label
            // 是否给这个节点挂角标（默认父子都挂；onlyLeafBadge=true 时仅叶子挂）
            const shouldBadge = onlyLeafBadge ? !hasKids : true
            const item: any = {
                key,
                // 关键：用 BadgeLabel 包一层
                label: shouldBadge
                    ? <BadgeLabel label={rawLabel} keyPath={key} />
                    : rawLabel,
                icon: n.icon ? <Iconify icon={n.icon} /> : undefined,
            }

            // 拍平逻辑：把命中层级的目录的子项提升
            if (flattenAtLevel && level === flattenAtLevel && n.type === 0 && hasKids) {
                out.push(...walk(n.children!, curSegs, level + 1))
            } else {
                if (hasKids) item.children = walk(n.children!, curSegs, level + 1)
                out.push(item)
            }
        }
        return out
    }

    // 顶层 children 视为 level=1
    return walk(nodes, [], 1)
}
