import { SearchForm } from "#/utils";
import SearchTable from "~/components/AdvancedTable/index";
import { CalendarType, CalendarParams, CalendarWithId, CalendarItem } from "#/base";
import AddCalendar from "./components/addCalendar";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import baseApi from "~/api/test";
// /** 日期类型，1-工作日，2-双休日，3-节假日，4-调工作日 */

const CalendarPage = () => {

    const { mutateAsync: setCalendar, isPending: addAccountLoading } = useMutation({
        mutationFn: baseApi.setCxdCalendar,
        onSuccess: (data) => {
            toast.success('设置成功');
            console.log('设置成功:', data);
            const hasFail = data.list.filter(it => it.includes('失败'));
            if (hasFail.length > 0) {
                toast.error(`部分设置失败: ${hasFail.join(', ')}`);
            }
            return Promise.resolve();
        },
        onError: (error) => {
            toast.error(error.message);
            return Promise.reject();
        }
    })

    const tableData: SearchForm<CalendarParams, CalendarWithId> = {
        api: baseApi.searchCxdCalendar,
        key: 'back/walletManage/searchCxdCalendar',
        rowKey: (record) => record.id,
        pageShow: true,
        searchList: [
            {
                name: '最多五个年份',
                field: 'year',
            },
            {
                name: '月份',
                field: 'month',
            },
            {
                name: '类型',
                field: 'type',
                inputType: 'selectSwap',
                info: {
                    fieldList: 'type',
                    placeholder: '请选择请选择',
                    list: [
                        {
                            id: '1',
                            label: '全部',
                            value: ''
                        },
                        {
                            id: '2',
                            label: '工作日',
                            value: 1
                        },
                        {
                            id: '3',
                            label: '双休日',
                            value: 2
                        },
                        {
                            id: '4',
                            label: '节假日',
                            value: 3
                        },
                        {
                            id: '5',
                            label: '调工作日',
                            value: 4
                        },
                    ],
                }
            },
            {
                name: '日期',
                field: 'testData',
                inputType: 'daterange',
                info: {
                    fieldList: ['startDate', 'endDate'],
                    placeholder: ['开始日期', '结束日期'],
                    dataType: 'date'
                }
            },
            {
                name: '单个日期',
                field: 'date',
                inputType: 'date',
                info: {
                    placeholder: '请选择日期',
                    dataType: 'date'
                }
            },
            {
                name: '最多五个年份',
                field: 'year2',
            },
            {
                name: '月份',
                field: 'month2',
            },
            {
                name: '最多五个年份',
                field: 'year3',
            },
            {
                name: '月份',
                field: 'month3',
            },
            {
                name: '最多五个年份',
                field: 'year4',
            },
            {
                name: '月份',
                field: 'month4',
            },
        ],
        colums: [
            {
                name: '日期',
                field: 'date',
                width: 120,
            },
            {
                name: '类型',
                field: 'type',
                render: (text) => {
                    return CalendarType[text] || '未知类型';
                },
                width: 120,
            },
            {
                name: '备注',
                field: 'note'
            }
        ],
        tabs: {
            tabsfield: 'type',
            tabsList: [
                { label: '全部', value: '' },
                { label: '工作日', value: '1' },
                { label: '双休日', value: '2' },
                { label: '节假日', value: '3' },
                { label: '调工作日', value: '4' },
                { label: '调工作日', value: '5' },
                { label: '调工作日', value: '6' },
                { label: '调工作日', value: '7' },
            ],
        },
        operate: [
            {
                'name': '添加日期',
                'component': AddCalendar,
                'onOk': async (data) => {
                    await setCalendar(data)
                },
                modalProps: {
                    title: '添加日期',
                    width: 600,
                }
            },
        ]
    }
    return (
        <div>
            <SearchTable
                tableData={tableData}
            />
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
            <div className="h-12">
                测试
            </div>
        </div>
    )
}

export default CalendarPage;