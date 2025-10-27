import { type ClassValue, clsx } from "clsx";
// import { twMerge } from "tailwind-merge";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}


export const replaceUndefinedWithNull = (obj: Record<string, any>): Record<string, any>  => {
	const result: Record<string, any> = {};
  
	Object.entries(obj).forEach(([key, value]) => {
	  if (value === undefined) {
		result[key] = null;
	  } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
		// 递归处理嵌套对象
		result[key] = replaceUndefinedWithNull(value);
	  } else {
		result[key] = value;
	  }
	});
  
	return result;
}

export const replaceUndefinedWithNullStr = (obj: Record<string, any>): Record<string, any>  => {
	const result: Record<string, any> = {};
  
	Object.entries(obj).forEach(([key, value]) => {
	  if (value === undefined) {
		result[key] = '';
	  } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
		// 递归处理嵌套对象
		result[key] = replaceUndefinedWithNull(value);
	  } else {
		result[key] = value;
	  }
	});
  
	return result;
}

export const getCheckedKeysWithParents = (tree: any[], checked: string[]): string[] => {
	const result = new Set<string>();
  
	const traverse = (nodes: any[], parentKey: string | null = null) => {
	  nodes.forEach((node) => {
		if (checked.includes(node.key)) {
		  result.add(node.key);
		  if (parentKey) result.add(parentKey);
		}
  
		if (node.children) {
		  traverse(node.children, node.key);
		}
	  });
	};
  
	traverse(tree);
	return Array.from(result);
  };
  