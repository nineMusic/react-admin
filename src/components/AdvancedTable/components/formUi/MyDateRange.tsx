import { SearchItem } from "#/utils";
import { DatePicker } from "antd"
import dayjs, { Dayjs } from "dayjs";
import './formUi.css'
import { useState } from "react";
import type { RangePickerProps } from "antd/es/date-picker";

interface MyDateRangeProps {
    item: SearchItem<'daterange'>;
    value?: string[];
    onChange?: (value: string[]) => void;
    name?: string;
}

const { RangePicker } = DatePicker;

export const MyDateRange: React.FC<MyDateRangeProps> = ({ item, name, value, onChange }) => {
    const dateFormat = 'YYYY-MM-DD';
    // 将 value 转换为 dayjs 对象数组
    const valueRange: [Dayjs | null, Dayjs | null] = value
        ? [dayjs(value[0], dateFormat), dayjs(value[1], dateFormat)]
        : [null, null]; // 确保值为两个元素的数组

    // 使用内部状态控制日期范围
    const [dates, setDates] = useState<[Dayjs | null, Dayjs | null]>(
        value ? [dayjs(value[0], dateFormat), dayjs(value[1], dateFormat)] : [null, null]
    );

    // 明确的类型定义
    // const disabledDate: Exclude<RangePickerProps['disabledDate'], undefined> = (
    //     current: Dayjs,
    //     info: Parameters<NonNullable<RangePickerProps['disabledDate']>>[1]
    // ) => {
    //     if (info.type === 'start' && dates[1]) {
    //         return current.isAfter(dates[1], 'day');
    //     }
    //     if (info.type === 'end' && dates[0]) {
    //         return current.isBefore(dates[0], 'day');
    //     }
    //     return false;
    // };

    const handleChange = (dates: any, dateStrings: string[]) => {
        // 将选择的日期转为字符串并传递给 onChange
        if (onChange) {
            onChange(dateStrings);  // 将日期数组拼接成一个字符串
        }
    };
    return (
        <div className="my_double_date">
            <RangePicker
                className='input_div_input'
                value={dates}
                onChange={handleChange}
                format={dateFormat}
                name={name}
                onCalendarChange={(dates) => dates && setDates(dates)}
            />
        </div>
        // <div className="">
        //     <RangePicker
        //         className=''
        //         value={valueRange}
        //         onChange={handleChange}
        //         minDate={dayjs('2024-02-01')}
        //         format={dateFormat}
        //         name={name} />
        // </div>
    )
}