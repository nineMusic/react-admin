import React, { useEffect, useState } from 'react'
import { Button, Select } from 'antd'
import { SearchItem } from '#/utils';
import './formUi.css'
import { RetweetOutlined } from '@ant-design/icons';

interface MySelectSwapProps {
    item: SearchItem<'selectSwap'>;
    value?: [string, string];
    onChange?: (value: [string, string]) => void;
    name?: string;
}

export const MySelectSwap: React.FC<MySelectSwapProps> = ({
    item,
    value = ['', ''],
    onChange
}) => {

    const [values, setValues] = useState<[string, string]>(value);

    useEffect(() => {
        // 只有当传入的 value 与当前的 values 不同才更新
        if (value[0] !== values[0] || value[1] !== values[1]) {
            setValues(value);
        }
    }, [value, values]);  // 监听 value 和 values 的变化

    const handleChange = (index: number) => (newValue: string) => {
        const newValues = [...values] as [string, string];
        newValues[index] = newValue;
        setValues(newValues);
        onChange?.(newValues);
    };

    const handleSwap = () => {
        const swapped = [values[1], values[0]] as [string, string];
        setValues(swapped);
        onChange?.(swapped);
    };

    return (
        <div className='my_double_input select_swap'>
            <Select
                className='input_div_select'
                showSearch
                placeholder={item.info?.placeholder?.[0]}
                optionFilterProp="label"
                value={values[0] || undefined}
                mode={item.info?.mode}
                maxCount={item.info?.maxCount}
                allowClear
                onChange={handleChange(0)}
                options={item.info?.list}
            />
            <Button
                className='select_swap_icon'
                type="primary"
                shape="circle"
                icon={<RetweetOutlined />}
                onClick={handleSwap} />
            <Select
                className='input_div_select'
                showSearch
                placeholder={item.info?.placeholder?.[1]}
                optionFilterProp="label"
                value={values[1] || undefined}
                onChange={handleChange(1)}
                allowClear
                mode={item.info?.mode}
                maxCount={item.info?.maxCount}
                options={item.info?.list}
            />
        </div>
        // <div className='my_double_input select_swap'>
        //     <Select
        //         className='input_div_select'
        //         showSearch
        //         placeholder={item.info?.placeholder?.[0]}
        //         optionFilterProp="label"
        //         value={values[0] || undefined}
        //         mode={item.info?.mode}
        //         maxCount={item.info?.maxCount}
        //         allowClear
        //         onChange={handleChange(0)}
        //         options={item.info?.list}
        //     />
        //     <Button
        //         className='select_swap_icon'
        //         type="primary"
        //         shape="circle"
        //         icon={<RetweetOutlined />}
        //         onClick={handleSwap} />
        //     <Select
        //         className='input_div_select'
        //         showSearch
        //         placeholder={item.info?.placeholder?.[1]}
        //         optionFilterProp="label"
        //         value={values[1] || undefined}
        //         onChange={handleChange(1)}
        //         allowClear
        //         mode={item.info?.mode}
        //         maxCount={item.info?.maxCount}
        //         options={item.info?.list}
        //     />
        // </div>
    )
}