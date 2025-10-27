// src/router/view-registry.ts
import React from 'react'

// 把 /src/pages/** 下所有 tsx/jsx 做成可懒加载模块库
// 例如后端给的 component="/dealings/RechargePage/index.tsx"
// 只收页面，排除 components / __tests__ / __mocks__ / stories 等
export const viewModules = import.meta.glob([
    '/src/pages/**/*.{tsx,jsx}',
    '!/src/pages/**/components/**/*',
])


export function lazyByComponentPath(component?: string): React.ReactNode {
    if (!component) return undefined;
    const full = component.startsWith('/src/pages')
        ? component
        : '/src/pages' + (component.startsWith('/') ? component : `/${component}`);
    const mod = viewModules[full];
    if (!mod) {
        if (import.meta.env.DEV) console.warn('[view] not found:', full);
        return undefined;
    }
    const Comp = React.lazy(mod as () => Promise<any>);
    return (
        <Comp />

    );
}

// ✅ 返回 “Lazy 组件”（Component），而不是 <Suspense><Comp/></Suspense> 这样的节点
// export function lazyByComponentPath(component?: string) {
//     if (!component) {
//         if (import.meta.env.DEV) console.warn('[view] empty component path')
//         return (() => null) as React.ComponentType<any>
//     }

//     const full = component.startsWith('/src/pages')
//         ? component
//         : '/src/pages' + (component.startsWith('/') ? component : `/${component}`)

//     const loader = viewModules[full] as
//         | (() => Promise<{ default: React.ComponentType<any> }>)
//         | undefined

//     if (import.meta.env.DEV) {
//         console.log('[view] resolve:', component, '->', full, 'hit=', !!loader)
//     }

//     if (!loader) {
//         const Fallback: React.FC = () => (
//             <div style={{ padding: 24, color: '#c00' }}>
//                 页面文件未找到：<code>{full}</code>
//             </div>
//         )
//         return Fallback
//     }

//     return React.lazy(async () => {
//         const mod = await loader()
//         const Comp = (mod as any).default
//         if (!Comp) {
//             if (import.meta.env.DEV) {
//                 console.error('[view] module has NO default export:', full, mod)
//             }
//             const NoDefault: React.FC = () => (
//                 <div style={{ padding: 24, color: '#c00' }}>
//                     该页面模块没有 <code>export default</code>：<code>{full}</code>
//                 </div>
//             )
//             return { default: NoDefault }
//         }
//         return { default: Comp as React.ComponentType<any> }
//     })
// }