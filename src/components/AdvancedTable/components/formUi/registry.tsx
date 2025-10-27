// src/components/formUi/registry.tsx
import { SearchItem, SearchItemType } from '#/utils';
import { MyInput, MyDatePicker, MyDateRange, MySelect, MySelectSwap } from './index'
import type { ReactNode } from 'react'

// 1) 建一个映射：每种控件对应精确的 SearchItem<T>
type ControlMap = {
    input: SearchItem<'input'>;
    date: SearchItem<'date'>;
    daterange: SearchItem<'daterange'>;
    select: SearchItem<'select'>;
    selectSwap: SearchItem<'selectSwap'>;
};

// 2) 基于映射推导 renderer 的类型
type RendererMap = {
    [K in keyof ControlMap]: (item: ControlMap[K], form: any) => React.ReactNode
};

// 3) 注册表：现在每个条目的 item 参数都是强类型、精确类型
export const CONTROL_REGISTRY: RendererMap = {
    input: (item) => <MyInput item={item} />,
    date: (item) => <MyDatePicker item={item} />,
    daterange: (item) => <MyDateRange item={item} />,
    select: (item) => <MySelect item={item} />,
    selectSwap: (item) => <MySelectSwap item={item} />,
};

// 4) 渲染入口：利用 K 做收窄
export function renderInputComponent<T extends SearchItemType>(data: SearchItem<T>, form: any) {
    if (data.render) return data.render(form, 'custom');

    const type = (data.inputType ?? 'input') as T;
    // 告诉 TS：根据 T 选中正确的 renderer，传入 data 类型也相符
    const renderer = CONTROL_REGISTRY[type] as (item: SearchItem<T>, form: any) => React.ReactNode;
    return renderer(data, form);
}