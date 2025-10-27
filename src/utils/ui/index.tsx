import type { ColumnsType } from 'antd/es/table';
import { SearchTableColums } from '#/utils';
// 转换函数
export function convertToAntdColumns<T = any>(cols: SearchTableColums[]): ColumnsType<T> {
    return cols.map((col): ColumnsType<T>[number] => ({
        title: col.name,
        dataIndex: col.field,
        key: col.field as string | number,
        render: col.render,
        ...col,
    }));
}
