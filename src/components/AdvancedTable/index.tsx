import Hearder from './components/hearder'
import Content from "./components/content";
import { Input } from "antd";
import { useCallback, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { SearchListRespone, SearchForm } from "#/utils";
import { useLocation } from "react-router-dom";

type QueryParams = Record<string, string | string[]>

interface SearchTableProps<T = any, R = any> {
    tableData: SearchForm<T, R>
}


const SearchTable = <T extends Record<string, any> = any>({ tableData }: SearchTableProps<T>) => {

    const [queryParams, setQueryParams] = useState<T>({} as T);
    const [pagination, setPagination] = useState({ page: 1, pageSize: 10 });

    const [requestId, setRequestId] = useState(0); // 强制触发器

    const location = useLocation();

    const handleSearch = (params: T) => {
        console.log('Search params:', params);
        setQueryParams(params);
        setPagination(prev => ({ ...prev, page: 1 })); // 查询时重置页码
        setRequestId(prev => prev + 1); // 更新请求 ID
    };

    const { data, isLoading, isError, refetch } = useQuery<SearchListRespone, Error>({
        queryKey: ["tableData", queryParams, requestId, tableData.key],
        queryFn: async () => {
            const queryParamsWithPagination = {
                ...queryParams,
                pageNum: pagination.page,
                pageSize: pagination.pageSize,
            };
            return tableData.api(queryParamsWithPagination)
            // const res = await tableData.api(queryParamsWithPagination);
            // console.log('接口返回数据:', res);
            // // 业务状态码判断
            // if (res.code !== 0) {
            //     throw new Error(res.error || `接口返回错误: ${res.code}`);
            // }

            // return res;
        },
        enabled: !!queryParams,
        refetchOnWindowFocus: false,
        placeholderData: keepPreviousData
    });

    const { rowOperate, operate } = useMemo(() => {
        const rowOperate = tableData.operate?.filter(item => item.row);
        const operate = tableData.operate?.filter(item => !item.row);
        return { rowOperate, operate }
    }, [tableData])

    // 暴露刷新方法给 Search 组件
    const contextValue = useMemo(() => ({
        refresh: () => refetch(),
    }), [refetch]);

    const defaultRowKey = useCallback((record: any) => record.id, []);

    const handlePaginationChange = (page: number, pageSize: number) => {
        setPagination({ page, pageSize });
        setRequestId(prev => prev + 1); // ⚠️ 触发 refetch
    };

    return (
        <div className="flex flex-col gap-y-2">
            <Hearder table={tableData} onSearch={handleSearch} operate={operate} />
            <Content
                tableData={data}
                cusColumns={tableData.colums}
                rowkey={tableData.rowKey || defaultRowKey}
                operate={rowOperate}
                refresh={refetch}
                onPaginationChange={handlePaginationChange}
                param={queryParams}
            />
        </div>
    )
}

export default SearchTable;