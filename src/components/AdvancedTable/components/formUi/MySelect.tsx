import React, { useMemo } from 'react'
import { Tag, Select, type SelectProps } from 'antd'
import { SearchItem } from '#/utils';
import './formUi.css'
import { keepPreviousData, useQuery } from '@tanstack/react-query';

interface MySelectProps {
    item: SearchItem<'select'>;
    value?: string;
    onChange?: (value: string) => void;
    name?: string;
}

type TagRender = SelectProps['tagRender'];

export const MySelect: React.FC<MySelectProps> = ({ item, value, onChange, name }) => {
    const onSearch = (value: string) => {
    };

    const tagRender: TagRender = (props) => {
        const { label, value, closable, onClose } = props;
        const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
            event.preventDefault();
            event.stopPropagation();
        };
        return (
            <div className='w-full'>
                {label}
            </div>
        );
    };

    const { data: queryOptions, isLoading } = useQuery({
        queryKey: ['select-options', item.field],
        queryFn: async () => {
            if (item.info?.remote) {
                const response = await item.info.remote.queryFn();
                return item.info.remote.transform ? item.info.remote.transform(response) : response;
            }
            return [];
        },
        enabled: !!item.info?.remote,
        placeholderData: keepPreviousData
    })

    const options = useMemo(() => {
        if (item.info?.remote) {
            console.log('queryOptions:', queryOptions)
            return queryOptions || [];
        }
        return item.info?.list || [];
    }, [item, queryOptions]);


    return (
        <div className='my_input'>
            <Select
                className='input_div_select custom-multi-select'
                showSearch
                placeholder={item.info?.placeholder}
                optionFilterProp="label"
                mode={item.info?.mode}
                maxCount={item.info?.maxCount}
                onChange={onChange}
                onSearch={onSearch}
                options={options}
                filterOption={(input, option) => {
                    const label = option?.label?.toString().toLowerCase() || '';
                    const value = option?.value?.toString().toLowerCase() || '';
                    const keyword = input.toLowerCase();
                    return label.includes(keyword) || value.includes(keyword);
                }}
            />
        </div>
    )
}