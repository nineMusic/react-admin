import { SwapOutlined } from '@ant-design/icons';
import { ProFormSelect, ProTable, type ProColumns } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { Button, Space } from 'antd';
import { useMemo, useState } from 'react';

type Row = {
    id: number;
    name1: string;
    name2: string;
    name3: string;
    name4: string;
    name5: string;
    name6: string;
    name7: string;
    name8: string;
    createdAt: string;
};
const columns: ProColumns<Row>[] = [
    { title: 'ID', dataIndex: 'id', width: 80, search: false },
    { title: '名称', dataIndex: 'name1', width: 280, },
    { title: '名称名称', dataIndex: 'name2', width: 280, },
    { title: '名称22334', dataIndex: 'name3', width: 280, },
    { title: '名称名称名称', dataIndex: 'name4', width: 280, },
    {
        title: '起止城市',
        dataIndex: 'cityPair',
        hideInTable: true,
        renderFormItem: (_, __, form) => {
            const swap = () => {
                const o = form?.getFieldValue('origin');
                const d = form?.getFieldValue('destination');
                form?.setFieldsValue({ origin: d, destination: o });
            };
            return (
                <Space.Compact block style={{ width: '100%' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <ProFormSelect
                            name="origin"
                            showSearch
                            request={async () => [
                                { label: '北京', value: 'PEK' },
                                { label: '上海', value: 'SHA' },
                                { label: '广州', value: 'CAN' },
                            ]}
                            formItemProps={{ noStyle: true }}
                            fieldProps={{
                                mode: 'multiple',            // ✅ 多选
                                maxTagCount: 999,
                                allowClear: true,
                                popupMatchSelectWidth: 280, // 可选：下拉宽度
                                style: { width: '100%' },
                            }}
                        />
                    </div>

                    <Button icon={<SwapOutlined />} onClick={swap} />

                    <div style={{ flex: 1, minWidth: 0 }}>
                        <ProFormSelect
                            name="destination"
                            showSearch
                            request={async () => [
                                { label: '北京', value: 'PEK' },
                                { label: '上海', value: 'SHA' },
                                { label: '广州', value: 'CAN' },
                            ]}
                            formItemProps={{ noStyle: true }}
                            fieldProps={{
                                mode: 'multiple',            // ✅ 多选
                                maxTagCount: 999,
                                allowClear: true,
                                popupMatchSelectWidth: 280, // 可选：下拉宽度
                                style: { width: '100%' },
                            }}
                        />
                    </div>
                </Space.Compact>
            );
        },
    },
    { dataIndex: 'origin', hideInTable: true, hideInSearch: true },
    { dataIndex: 'destination', hideInTable: true, hideInSearch: true },
    { title: '名称的说法的', dataIndex: 'name5', width: 280, },
    { title: '名称', dataIndex: 'name6', width: 180, },
    { title: '名称', dataIndex: 'name7', width: 180, },
    { title: '名称', dataIndex: 'name8', width: 180, },
    {
        title: '状态',
        dataIndex: 'statusList',        // 表单里是一个数组
        valueType: 'select',
        valueEnum: {
            enabled: { text: '启用' },
            disabled: { text: '禁用' },
            archived: { text: '归档' },
        },
        fieldProps: {
            mode: 'multiple',             // 多选
            maxTagCount: 'responsive',
            allowClear: true,
        },
        // 若后端要逗号字符串，可 transform
        search: {
            transform: (v: string[]) => ({ status: v?.join(',') }),
        },
        hideInTable: true,              // 只在查询表单展示
    },

    { title: '创建时间', dataIndex: 'createdAt', valueType: 'dateTime', search: false },
];

export default function TableWithRQ() {
    const [collapsed, setCollapsed] = useState(true);

    return (
        <ProTable<Row>
            rowKey="id"
            columns={columns}
            scroll={{ x: 'max-content' }}
            search={{
                collapsed,                   // 受控
                onCollapse: setCollapsed,    // 切换时回调
                defaultColsNumber: 4,        // 收起时展示的“格数”
                collapseRender: (c) => (c ? '展开全部' : '收起条件'),
                labelWidth: 100,
                span: { xs: 24, sm: 12, md: 8, lg: 6, xl: 6, xxl: 6 }, // 每项占栅格（24 栅格制）
                optionRender: (_, __, dom) => [
                    ...dom,                                    // 默认 查询/重置
                ]
                ,
            }}
            request={async (paramsFromPro: any) => {
                const { current = 1, pageSize = 10, ...formValues } = paramsFromPro;

                console.log('ProTable request params:', paramsFromPro);
                // 你自己的请求/模拟
                const all: Row[] = Array.from({ length: 87 }).map((_, i) => ({
                    id: i + 1,
                    name1: `示例 ${i + 1} - 1`,
                    name2: `示例 ${i + 1} - 2`,
                    name3: `示例 ${i + 1} - 3`,
                    name4: `示例 ${i + 1} - 4`,
                    name5: `示例 ${i + 1} - 5`,
                    name6: `示例 ${i + 1} - 6`,
                    name7: `示例 ${i + 1} - 7`,
                    name8: `示例 ${i + 1} - 8`,
                    createdAt: `2025-10-${String((i % 28) + 1).padStart(2, '0')} 12:00:00`,
                }));
                // 根据 formValues 做过滤，例如：
                const { name, origin, destination, status } = formValues;

                let filtered = all;
                if (name) {
                    filtered = filtered.filter(r =>
                        Object.keys(r).some(k => k.startsWith('name') && String((r as any)[k]).includes(name))
                    );
                }
                if (origin?.length) { /* 根据 origin 过滤 */ }
                if (destination?.length) { /* 根据 destination 过滤 */ }
                if (status) { /* 根据 status 过滤（可能是逗号字符串） */ }

                const start = (current - 1) * pageSize;
                const list = filtered.slice(start, start + pageSize);

                await new Promise(r => setTimeout(r, 400));
                return {
                    data: list,
                    success: true,
                    total: filtered.length,
                };
            }}
            pagination={{
                position: ['bottomCenter'],
            }}
            toolBarRender={() => [
                <Button type='primary' key="show">
                    创建应用
                </Button>]}
        />
    );
}
