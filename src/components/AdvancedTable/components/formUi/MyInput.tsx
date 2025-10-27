import React from 'react'
import { Input } from 'antd'
import { SearchItem } from '#/utils';
import './formUi.css'

interface MyInputProps {
    item: SearchItem<'input'>;
    value?: string;
    onChange?: (value: string) => void;
    name?: string;

}

export const MyInput: React.FC<MyInputProps> = ({ item, value, onChange, name }) => {
    const placeholder = item.info?.placeholder || `请输入${item.name}`;
    return (
        <div className='my_input'>
            <Input
                className='input_div_input'
                name={item.field}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange?.(e.target.value.trim())}
            />
        </div>
    )
}