import { EllipsisOutlined, SearchOutlined } from '@ant-design/icons';
import type { ProColumns, ActionType } from '@ant-design/pro-components';
import { ModalForm, ProFormText, ProTable, TableDropdown } from '@ant-design/pro-components';
import { Button, Dropdown, Input, Space, Typography } from 'antd';
import React, { useRef } from 'react';
import { toast } from 'sonner';
import { makeDraggableModalProps } from '~/components/draggable/makeDraggableModal';

type Status = 'close' | 'running' | 'online' | 'error';

const { Link: AntLink } = Typography;

export type TableListItem = {
    key: number;
    name: string;
    containers: number;
    creator: string;
    status: Status;
    createdAt: number;
    progress: number;
    money: number;
    memo: string;
};

const statusEnum: Record<number, Status> = {
    0: 'close',
    1: 'running',
    2: 'online',
    3: 'error',
};

const creators = ['付小小', '曲丽丽', '林东东', '陈帅帅', '兼某某'];

const tableListDataSource: TableListItem[] = Array.from({ length: 62 }).map((_, i) => {
    const k = (Math.floor(Math.random() * 10) % 4) as 0 | 1 | 2 | 3;
    return {
        key: i,
        name: `AppName-${i + 1}`,
        containers: Math.floor(Math.random() * 20),
        creator: creators[Math.floor(Math.random() * creators.length)],
        status: statusEnum[k],
        createdAt: Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 7),
        money: Math.floor(Math.random() * 2000) * (i + 1),
        progress: Math.ceil(Math.random() * 100),
        memo: i % 2 === 1 ? '很长很长很长很长很长很长很长的文字要展示但是要留下尾巴' : '简短备注文案',
    };
});

const columns: ProColumns<TableListItem>[] = [
    {
        title: '排序',
        dataIndex: 'index',
        valueType: 'indexBorder',
        width: 64,
    },
    {
        title: '应用名称',
        dataIndex: 'name',
        // ✅ 用自定义 filterDropdown 且接入回调
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters, close }) => (
            <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
                <Input
                    placeholder="搜索名称"
                    value={selectedKeys[0] as string}
                    style={{ width: 188, marginBlockEnd: 8, display: 'block' }}
                    onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    onPressEnter={() => confirm({ closeDropdown: true })}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                    <Button type="primary" size="small" onClick={() => confirm({ closeDropdown: true })}>
                        搜索
                    </Button>
                    <Button
                        size="small"
                        onClick={() => {
                            clearFilters?.();
                            confirm();
                        }}
                    >
                        重置
                    </Button>
                    <Button size="small" onClick={() => close()}>
                        关闭
                    </Button>
                </div>
            </div>
        ),
        filterIcon: (filtered) => <SearchOutlined style={{ color: filtered ? '#1677ff' : undefined }} />,
        render: (dom) => <a>{dom}</a>,
    },
    {
        title: '创建者',
        dataIndex: 'creator',
        filters: creators.map((c) => ({ text: c, value: c })),
    },
    {
        title: '状态',
        dataIndex: 'status',
        filters: [
            { text: '关闭', value: 'close' },
            { text: '运行中', value: 'running' },
            { text: '已上线', value: 'online' },
            { text: '异常', value: 'error' },
        ],
        valueType: 'select',
        valueEnum: {
            close: { text: '关闭', status: 'Default' },
            running: { text: '运行中', status: 'Processing' },
            online: { text: '已上线', status: 'Success' },
            error: { text: '异常', status: 'Error' },
        },
    },
    {
        title: '备注',
        dataIndex: 'memo',
        ellipsis: true,
        copyable: true,
    },
    // 可选：展示创建时间
    // {
    //   title: '创建时间',
    //   dataIndex: 'createdAt',
    //   valueType: 'dateTime',
    //   renderText: (v) => new Date(v).toISOString(),
    // },
    {
        title: '操作',
        width: 200,
        key: 'option',
        valueType: 'option',
        render: (_, record) => [
            <Space size="small" key="ops" className="not-prose">

                {/* 链路：展示或提交当前行信息 */}
                <ModalForm
                    title={`链路：${record.name}`}
                    trigger={<AntLink>链路</AntLink>}
                    initialValues={{ name: record.name, creator: record.creator }}
                    onFinish={async (values) => {
                        console.log('链路提交:', record.key, values);
                        // await api.link(record.key, values)
                        toast.success('链路配置成功');
                        return true;
                    }}
                    // 关键点：
                    layout="horizontal"  // label 与输入框同一行
                    grid                 // 开启 24 栅格
                    rowProps={{ gutter: 16 }} // 行间距
                    colProps={{ span: 12 }}   // ★ 默认每项占 12 栅格 = 每行 2 项
                    modalProps={{
                        destroyOnClose: true,
                        maskClosable: false,
                        ...makeDraggableModalProps(), // 关键点：拖拽配置
                    }}
                >
                    <ProFormText name="name" label="应用名称" rules={[{ required: true }]} />
                    <ProFormText name="creator" label="创建者" />
                </ModalForm>
                <AntLink onClick={() => console.log('报警', record)}>报警</AntLink>
                <AntLink onClick={() => console.log('监控', record)}>监控</AntLink>

                {/* 保留 TableDropdown 也没问题 */}
                <TableDropdown
                    key="actionGroup"
                    onSelect={(key) => {
                        if (key === 'copy') {
                            navigator.clipboard?.writeText(JSON.stringify(record));
                        }
                        if (key === 'delete') {
                            // 例：二次确认
                            console.log('delete', record.key);
                        }
                    }}
                    menus={[
                        { key: 'copy', name: '复制' },
                        { key: 'delete', name: '删除' },
                    ]}
                />
            </Space>,
        ],
    },
];

export default function Demo() {
    const actionRef = useRef<ActionType>();
    return (
        <ProTable<TableListItem>
            columns={columns}
            scroll={{ x: 'max-content' }}
            rowKey="key"
            // ✅ 服务端/本地混合：这里演示本地过滤 + 排序
            request={async (params, sorter, filter) => {
                console.log('params:', params, 'sorter:', sorter, 'filter:', filter);
                // 简单模拟一下服务端：根据名字关键字过滤
                let data = [...tableListDataSource];
                if (params.name) {
                    data = data.filter((d) =>
                        d.name.toLowerCase().includes(String(params.name).toLowerCase()),
                    );
                }
                return { data, success: true, total: data.length };
            }}
            pagination={{
                pageSize: 10,          // 自定义每页条数
                showSizeChanger: true, // 允许用户切换
                showQuickJumper: true, // 允许输入页码跳转
            }}
            search={{
                layout: 'vertical',
                defaultCollapsed: false,
            }}
            toolBarRender={() => [
                <Button type='primary' key="show" onClick={() => actionRef.current?.reload()}>
                    创建应用
                </Button>,
                <Dropdown
                    key="menu"
                    menu={{
                        items: [
                            { label: '1st item', key: '1' },
                            { label: '2nd item', key: '2' },
                            { label: '3rd item', key: '3' },
                        ],
                    }}
                >
                    <Button>
                        <EllipsisOutlined />
                    </Button>
                </Dropdown>,
            ]}
            actionRef={actionRef}
            dateFormatter="string"
        />
    );
}
