// src/router/from-api.tsx
import type { RouteObject } from 'react-router-dom'
import { lazyByComponentPath } from '../registry'
import type { ApiRouteNode } from '~/mock/routes'
import { joinBySegs } from '~/utils/path'
import { Suspense } from 'react'
import { Spin } from 'antd'
import { KeepAlive } from 'react-activation'

/** 从接口节点生成 RouteObject[]；子路由 path 必须相对；仅叶子包 KeepAlive */
// export function routesFromApi(nodes: ApiRouteNode[]): RouteObject[] {
//     const walk = (list: ApiRouteNode[], segs: string[]): RouteObject[] => {
//         return list
//             .filter(n => n.status === '0')
//             .sort((a, b) => Number(a.sequence) - Number(b.sequence))
//             .flatMap((n): RouteObject[] => {
//                 const curSegs = n.route ? [...segs, n.route] : segs
//                 const fullPath = joinBySegs(...curSegs)     // 绝对路径，仅用于 KeepAlive name
//                 const routePath = n.route || ''             // ★ 相对 path（关键）
//                 const hasKids = Array.isArray(n.children) && n.children.length > 0
//                 const isLeaf = n.type === 1 && !hasKids

//                 if (hasKids) {
//                     // 中间节点：不要设置 element（避免多一层 Outlet 隔断 KeepAlive）
//                     return [{
//                         path: routePath,
//                         children: walk(n.children!, curSegs),
//                     }]
//                 }

//                 if (isLeaf && n.component) {
//                     const Page = lazyByComponentPath(n.component)
//                     return [{
//                         path: routePath,
//                         element: (
//                             // ✅ Suspense 在外，KeepAlive 在内 —— 这个组合在实践里更稳
//                             <Suspense fallback={<Spin />}>
//                                 <KeepAlive name={fullPath} /* saveScrollPosition="screen" 可选 */>
//                                     <Page />
//                                     {/* {Page} */}
//                                 </KeepAlive>
//                             </Suspense>
//                         ),
//                     }]
//                 }

//                 // 兜底：非叶子又没 children，丢弃
//                 return []
//             })
//     }

//     return walk(nodes, [])
// }

export function routesFromApi(nodes: ApiRouteNode[]): RouteObject[] {
    const walk = (list: ApiRouteNode[], segs: string[]): RouteObject[] => {
        return list
            .filter(n => n.status === '0')
            .sort((a, b) => Number(a.sequence) - Number(b.sequence))
            .flatMap((n): RouteObject[] => {
                const curSegs = n.route ? [...segs, n.route] : segs
                const fullPath = joinBySegs(...curSegs)      // 仅用作 keepalive 的唯一 name
                const routePath = n.route || ''              // 必须是相对 path
                const hasKids = Array.isArray(n.children) && n.children.length > 0
                const isLeaf = n.type === 1 && !hasKids

                if (hasKids) {
                    return [{
                        path: routePath,
                        children: walk(n.children!, curSegs),
                    }]
                }

                if (isLeaf && n.component) {
                    const Page = lazyByComponentPath(n.component)   // ★ 拿到组件
                    console.log('page', Page);
                    return [{
                        path: routePath,
                        element: (
                            <Suspense fallback={<Spin />}>
                                <KeepAlive name={fullPath}>
                                    {/* <Page />  */}
                                    {Page}
                                </KeepAlive>
                            </Suspense>
                        ),
                    }]
                }

                return []
            })
    }

    return walk(nodes, [])
}