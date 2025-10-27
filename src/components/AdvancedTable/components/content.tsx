import type { SearchTableColums, SearchTableOperateItem } from '#/utils';
import { convertToAntdColumns } from '~/utils/ui';
import { Button, Popover, Table } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { useMemo, useState } from 'react';
import OperateModal from './formModal';
import { useOperateModal } from '~/hooks/useOperateModal';
import { useRouter } from '~/router/hooks';

interface TableData<T> {
    list: T[];
    lastPage: boolean;
    page: number;
    pages: number;
    size: number;
    total: number;
}

interface DataTableProps<T> {
    tableData: TableData<T> | undefined
    cusColumns: SearchTableColums[]
    rowkey?: keyof T | ((record: T) => React.Key)
    operate?: SearchTableOperateItem[]
    refresh?: () => void
    onPaginationChange: (page: number, pageSize: number) => void
    param: Record<string, any>
}

const DataTable = <T,>(props: DataTableProps<T>) => {
    const { tableData, cusColumns, rowkey, operate, refresh, onPaginationChange } = props;
    const { push } = useRouter();

    const {
        visible,
        loading,
        currentOperate,
        currentRecord,
        open,
        close,
        onOkSubmit,
    } = useOperateModal<T>();


    // console.log('DataTable', tableData, cusColumns, rowkey);
    const baseCols = convertToAntdColumns<T>(cusColumns);

    const [openPopoverKey, setOpenPopoverKey] = useState<React.Key | null>(null);

    const actionColumn = useMemo<ColumnsType<T>[number] | null>(() => {
        if (!operate || operate.length === 0) return null;
        const rowOperate = operate.filter(op => op.row);
        if (rowOperate.length === 0) return null;
        return {
            title: '操作',
            key: 'action',
            // fixed: 'right',
            render: (_: any, record: T) => {
                const key = resolvedRowKey(record);

                const visibleOps = rowOperate.filter(op => {
                    if (!op.condition) return true;
                    try {
                        const fn = new Function('record', `return ${op.condition}`);
                        return fn(record);
                    } catch {
                        return false;
                    }
                });

                if (visibleOps.length === 0) return null; // ✅ 不显示操作按钮

                return (
                    <div className="">
                        <Popover
                            placement="bottom"
                            open={openPopoverKey === key} // ✅ 受控显示
                            onOpenChange={(open) => {
                                setOpenPopoverKey(open ? key : null);
                            }}
                            trigger="click"
                            content={(
                                <div className='flex flex-wrap gap-2 max-w-[400px]'>
                                    {visibleOps.map(op => (
                                        <Button
                                            type={op.btnType || 'primary'}
                                            key={op.name}
                                            onClick={() => {
                                                setOpenPopoverKey(null);
                                                if (op.navigateTo) {
                                                    push(op.navigateTo(record));
                                                    return;
                                                } else {
                                                    open(op, record)
                                                }
                                            }} // 行内操作传 record，全局操作不传
                                        >
                                            {op.name}
                                        </Button>
                                    ))}
                                </div>
                            )}>
                            <Button onClick={() => setOpenPopoverKey(key)}>操作</Button>
                        </Popover>
                    </div>
                )
            }
        };
    }, [props.operate, openPopoverKey]);

    const allCols = useMemo(() => {
        return actionColumn ? [...baseCols, actionColumn] : baseCols;
    }, [baseCols, actionColumn]);

    const resolvedRowKey = useMemo(() => {
        if (!rowkey) return (record: T) => (record as any).id;
        if (typeof rowkey === 'function') return rowkey;
        return (record: T) => record[rowkey];
    }, [rowkey]);



    return (
        <div>
            <Table
                columns={allCols}
                dataSource={tableData?.list}
                pagination={{
                    position: ['bottomCenter'],
                    total: tableData?.total,
                    pageSize: tableData?.size,
                    current: tableData?.page,
                    showTotal: (total) => `共 ${total} 条`,
                    showSizeChanger: true,
                    onChange: (page, pageSize) => {
                        onPaginationChange(page, pageSize);
                    },
                }}
                bordered
                rowKey={resolvedRowKey}
                loading={!tableData}
                scroll={{ x: 'max-content' }}
            />

            <OperateModal
                visible={visible}
                onCancel={close}
                currentOperate={currentOperate}
                currentRecord={currentRecord}
                onOkSubmit={(values) => onOkSubmit(values, refresh)} // ✅ 提交后刷新
                loading={loading}
            />
        </div>
    )
}

export default DataTable;