import type { AppRouteObject } from "#/router";

/** 提取排序权重：未填 order → 放最后 */
function getOrder(v?: number): number {
  return typeof v === "number" && !Number.isNaN(v)
    ? v
    : Number.MAX_SAFE_INTEGER;
}

/** 是否为 index 路由 */
function isIndexRoute(r: AppRouteObject): boolean {
  return "index" in r && !!(r as any).index;
}

/** 是否具有 children（普通路由） */
function hasChildren(
  r: AppRouteObject
): r is AppRouteObject & { children: AppRouteObject[] } {
  return "children" in r && Array.isArray((r as any).children);
}

/** 比较器：order 小的在前；相等时 index 优先；再按 path 稳定排序 */
function compareRoutes(a: AppRouteObject, b: AppRouteObject) {
  const ao = getOrder((a as any).order);
  const bo = getOrder((b as any).order);
  if (ao !== bo) return ao - bo;

  // index 路由优先
  const ai = isIndexRoute(a);
  const bi = isIndexRoute(b);
  if (ai !== bi) return ai ? -1 : 1;

  // 再按 path 稳定（无 path 放后）
  const ap =
    "path" in a && typeof (a as any).path === "string" ? (a as any).path : "";
  const bp =
    "path" in b && typeof (b as any).path === "string" ? (b as any).path : "";
  return ap.localeCompare(bp);
}

/** 递归排序（index 优先 → order → path），并对 children 也排序 */
function sortRoutesRecursively(routes: AppRouteObject[]): AppRouteObject[] {
  const indexRoutes = routes.filter(isIndexRoute);
  const normalRoutes = routes.filter((r) => !isIndexRoute(r));

  normalRoutes.sort(compareRoutes);

  for (const r of normalRoutes) {
    if (hasChildren(r) && r.children.length) {
      r.children = sortRoutesRecursively(r.children);
    }
  }

  return [...indexRoutes, ...normalRoutes];
}

/**
 * 基于 src/router/routes/modules 文件结构动态生成路由（带 order 排序）
 */
export function getRoutesFromModules() {
  const menuModules: AppRouteObject[] = [];

  const modules = import.meta.glob("./routers/modules/**/*.tsx", {
    eager: true,
  });

  for (const key in modules) {
    const mod = (modules as any)[key].default || {};
    const modList = Array.isArray(mod) ? [...mod] : [mod];
    menuModules.push(...modList);
  }

  // 顶层 + 子级排序
  return sortRoutesRecursively(menuModules.sort(compareRoutes));
}
