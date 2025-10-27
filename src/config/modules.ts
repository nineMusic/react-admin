// ~/config/modules.ts
import type { MenuProps } from 'antd'
import type { AppRouteObject } from '#/router'
import { toModuleShape } from '~/router/hooks/routeToMenu'
import { ReactNode } from 'react'

type ModuleShape = Readonly<{
  label: string
  menus: MenuProps['items']
}>

type MenuItems = NonNullable<MenuProps['items']>;

// ---- 新增：指定需要扁平化的模块文件名（以文件名为准：orders.tsx => 'orders'）
const FLATTEN_MODULES = new Set<string>(['orders'])


/** 扫描所有 ~/router/routers/modules/*.tsx（默认导出 AppRouteObject） */
const routeModules = import.meta.glob('~/router/routers/modules/*.tsx', {
  eager: true,
  import: 'default',     // 直接取 default
}) as Record<string, AppRouteObject>

function fileBaseName(p: string) {
  const n = p.split('/').pop() || ''
  return n.replace(/\.[^.]+$/, '') // 去扩展名
}

function asItems(items: MenuProps['items']): MenuItems {
  return (items ?? []).filter(Boolean) as any[];
}

function injectIndexOrder(items: MenuProps['items'] = []): MenuItems {
  return (items ?? []).map((it: any, i: number) => {
    if (!it) return it;
    const children = Array.isArray(it.children) ? injectIndexOrder(it.children) : undefined;
    return {
      ...it,
      // 若已有明确的 order / meta.order 则尊重；否则用下标
      order: it.order ?? it.meta?.order ?? i,
      children,
    };
  }) as MenuItems;
}

/** 组装 MODULES：文件名 => { label, menus } */
export const MODULES: Record<string, ModuleShape> = Object.fromEntries(
  Object.entries(routeModules).map(([path, route]) => {
    const name = fileBaseName(path)    // e.g. 'orders'
    const shape = toModuleShape(route) // 从 AppRouteObject 派生 ModuleShape
    const menusWithIdx = injectIndexOrder(shape.menus); // ★ 注入 index
    return [name, { ...shape, menus: menusWithIdx } as ModuleShape];
  }),
)

export type ModuleKey = keyof typeof MODULES
export const DEFAULT_MODULE: ModuleKey = 'orders'

/** 从 URL 推导当前一级模块（/orders /base ...） */
export function getModuleFromPathname(pathname: string): ModuleKey {
  const seg = (pathname.split('/')[1] || '') as ModuleKey
  return seg && seg in MODULES ? seg : DEFAULT_MODULE
}

/* ---------------------- 新增：一次性展示所有模块的菜单 ---------------------- */

/** 把模块文件名 => 根路由 meta.icon 提取出来（只用于一级显示图标） */
const ROOT_ICONS: Record<string, ReactNode | undefined> = Object.fromEntries(
  Object.entries(routeModules).map(([path, route]) => {
    const name = fileBaseName(path)
    return [name, route.meta?.icon]
  }),
)

// ---- 新增：通用取序工具 ----
function getOrder(v?: number) {
  return typeof v === 'number' && !Number.isNaN(v) ? v : Number.MAX_SAFE_INTEGER;
}

// 允许从 route.order 或 route.meta.order 读取模块级顺序
function getModuleOrder(route: AppRouteObject) {
  const o1 = (route as any).order as number | undefined;
  const o2 = (route as any).meta?.order as number | undefined;
  return getOrder(o1 ?? o2);
}

// MenuItem 里不存在官方的 order 字段，我们从生成 menus 时塞进去的
// `order` 或 `meta.order` 读取；没有就排最后
function getMenuItemOrder(it: any) {
  const o1 = it?.order as number | undefined;
  const o2 = it?.meta?.order as number | undefined;
  return getOrder(o1 ?? o2);
}

// 次级稳定比较：按 label / key 排
function stableKey(a: any) {
  return (a?.label ?? a?.key ?? '').toString();
}

// ---- 新增：对子菜单进行递归排序 ----
function sortMenusRecursively(items: MenuProps['items'] = []): MenuProps['items'] {
  const arr = asItems(items);

  arr.sort((a, b) => {
    const ao = getMenuItemOrder(a);
    const bo = getMenuItemOrder(b);
    if (ao !== bo) return ao - bo;
    return stableKey(a).localeCompare(stableKey(b));
  });

  for (const it of arr) {
    if (Array.isArray((it as any).children) && (it as any).children.length) {
      (it as any).children = sortMenusRecursively((it as any).children);
    }
  }
  return arr;
}

// ---- 保留一级图标，仅去掉子级图标 ----
function stripChildIcons(items: MenuProps['items'] = []): MenuItems {
  return asItems(items).map((raw: any) => {
    if (!raw) return raw;
    const children = Array.isArray(raw.children) ? raw.children : undefined;
    return {
      ...raw,
      icon: undefined,
      children: children ? stripChildIcons(children) : undefined,
    };
  }) as MenuItems;
}

// ---- 仅在“菜单层”做扁平化：把模块的 menus 直接提升为顶层项
// 1) 修改工具函数
function liftModuleMenusToTop(
  shape: { menus: MenuProps['items'] },
  opts?: { keepIcons?: boolean }
): MenuItems {
  const sorted = sortMenusRecursively(shape.menus);
  return opts?.keepIcons ? (sorted as MenuItems) : stripChildIcons(sorted);
}

// ---- 从 routeModules 抽出排序/图标元数据（不传给 toModuleShape）
const MODULE_META = Object.entries(routeModules).map(([path, route]) => {
  const name = fileBaseName(path);
  const order = getModuleOrder(route);
  const icon = route.meta?.icon as ReactNode | undefined;
  return { name, order, icon };
});

// ---- 按模块 order 排序（再按 name 稳定）
const SORTED_MODULE_NAMES = [...MODULE_META]
  .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.name.localeCompare(b.name)))
  .map((m) => m.name);


// ---- 从 routeModules 形成“可排序”的模块条目 ----
const MODULE_ENTRIES = Object.entries(routeModules).map(([path, route]) => {
  const name = fileBaseName(path);
  const shape = toModuleShape(route);          // { label, menus }
  const order = getModuleOrder(route);         // 模块级顺序
  const icon = route.meta?.icon as ReactNode;  // 仅一级用
  return { name, shape, order, icon };
});

// ---- 按模块 order 排序（再按 name 稳定）----
const SORTED_MODULE_ENTRIES = [...MODULE_ENTRIES].sort((a, b) => {
  if (a.order !== b.order) return a.order - b.order;
  return a.name.localeCompare(b.name);
});

console.log('SORTED_MODULE_ENTRIES', SORTED_MODULE_ENTRIES);

// ✅ ALL_MENUS：左侧一次性展示所有模块（一级=模块，带图标；子级不带图标；所有层级按 order 排序）
export const ALL_MENUS: MenuProps['items'] = SORTED_MODULE_ENTRIES.map(
  ({ name, shape, icon }) => ({
    key: `/${name}`,
    label: shape.label,
    icon,
    // 先递归排序，再去掉子级图标
    children: stripChildIcons(sortMenusRecursively(shape.menus)),
  }),
);

// ✅ ALL_MENUS：一次性展示所有模块；对 FLATTEN_MODULES 里的模块提升其二级为顶层
export const ALL_MENUS_Order: MenuProps['items'] = (() => {
  const top: MenuItems = [];

  for (const name of SORTED_MODULE_NAMES) {
    const shape = MODULES[name];                // { label, menus }
    const icon = ROOT_ICONS[name];             // 仅一级模块用

    if (!shape) continue; // 容错：极端情况下 MODULES 与 routeModules 不一致

    if (FLATTEN_MODULES.has(name)) {
      const keepIcons = name === 'orders'; // 只给 orders 保留图标
  top.push(...liftModuleMenusToTop(shape, { keepIcons }));
    } else {
      // 常规：父级=模块节点，子级=模块内部菜单（去掉子级图标）
      top.push({
        key: `/${name}`,
        label: shape.label,
        icon,
       children: stripChildIcons(shape.menus),
      } as any);
    }
  }
  return top;
})();

// （可选）根据排序后的首模块动态设置默认模块
export const DEFAULT_MODULE_NEW: ModuleKey =
  (SORTED_MODULE_ENTRIES[0]?.name as ModuleKey) ?? 'orders';