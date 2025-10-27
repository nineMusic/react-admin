import { SearchItem } from "#/utils";
import { DatePicker, DatePickerProps } from "antd"
import dayjs, { Dayjs } from "dayjs";
import './formUi.css'

interface MyDatePickerProps {
    item: SearchItem<'date'>;
    value?: string;
    onChange?: (value: string) => void;
    name?: string;
}

export const MyDatePicker: React.FC<MyDatePickerProps> = ({ item, name, value, onChange }) => {
    const dateFormat = 'YYYY-MM-DD';

    const dateValue = value ? dayjs(value, dateFormat) : null;

    const handleChange: DatePickerProps['onChange'] = (date, dateString) => {
        if (onChange && typeof dateString === 'string') {
            onChange(dateString); // 直接传递格式化后的字符串
        }
    };

    return (
        <div className="my_input">
            <DatePicker
                className='input_div_input'
                value={dateValue}
                onChange={handleChange}
                minDate={dayjs('2024-02-01')}
                format={dateFormat}
                name={name}
                placeholder={item.info?.placeholder || name}
            />
        </div>
    )
}