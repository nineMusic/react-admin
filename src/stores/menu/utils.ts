// src/stores/menuCounters.utils.ts
export type CountersMap = Record<string, number>;

/** 规范化：把可能是 'user/user'、'user/user/'、'/user/user/index.tsx' 统一成 '/user/user' */
export function normalizeRouteKey(k: string): string {
  k = (k || '').trim();
  if (!k) return k;
  if (!k.startsWith('/')) k = '/' + k;

  // 文件风格 -> 去扩展名、去 /index
  const fileLike = /\.[tj]sx?$/.test(k);
  if (fileLike) {
    k = k.replace(/\.[tj]sx?$/i, '').replace(/\/index$/i, '');
  }

  // 去结尾多余 /
  if (k.length > 1) k = k.replace(/\/+$/,'');
  return k;
}

/** 拿祖先路径（不含自身）：'/a/b/c' -> ['/a/b', '/a'] */
export function getAncestors(path: string): string[] {
  const parts = normalizeRouteKey(path).split('/').filter(Boolean);
  const ancestors: string[] = [];
  for (let i = parts.length - 1; i > 0; i--) {
    ancestors.push('/' + parts.slice(0, i).join('/'));
  }
  return ancestors;
}

/** 包含自身：'/a/b/c' -> ['/a/b/c', '/a/b', '/a'] */
export function getAncestorsInclSelf(path: string): string[] {
  const norm = normalizeRouteKey(path);
  return [norm, ...getAncestors(norm)];
}

/** 用“叶子计数”计算“父级合计后”的 map（父级 = 所有子孙之和） */
export function rollupCounts(leafMap: CountersMap): CountersMap {
  const totals: CountersMap = {};
  for (const [rawKey, cnt] of Object.entries(leafMap)) {
    const leaf = normalizeRouteKey(rawKey);
    const val = cnt ?? 0;
    for (const p of getAncestorsInclSelf(leaf)) {
      totals[p] = (totals[p] ?? 0) + val;
    }
  }
  // 确保所有叶子至少出现一次（即使是 0）
  for (const k of Object.keys(leafMap)) {
    const leaf = normalizeRouteKey(k);
    totals[leaf] = totals[leaf] ?? 0;
  }
  return totals;
}


export const shallowEqualCounters = (a: CountersMap, b: CountersMap) => {
  if (a === b) return true
  const ak = Object.keys(a), bk = Object.keys(b)
  if (ak.length !== bk.length) return false
  for (const k of ak) if ((a[k] ?? 0) !== (b[k] ?? 0)) return false
  return true
}