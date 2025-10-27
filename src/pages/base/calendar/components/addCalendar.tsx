import { CalendarItem } from "#/base";
import { TableCompanentProps } from "#/utils"
import { Button, DatePicker, Form, Input, Select } from "antd";
import dayjs, { Dayjs } from "dayjs";
interface FormValuesType {
    type: string;
    date: Dayjs[];
    note: string;
}
const AddCalendar: React.FC<TableCompanentProps> = ({ onSubmit, onCancel, initialValues, loading, info }) => {
    const [form] = Form.useForm<FormValuesType>();

    const typeOptions = [
        { label: '工作日', value: 1 },
        { label: '双休日', value: 2 },
        { label: '节假日', value: 3 },
        { label: '调工作日', value: 4 },
    ];

    const nowData = dayjs();

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            console.log('表单值:', values);
            const sendData: CalendarItem[] = values.date.map(date => {
                return {
                    type: Number(values.type),
                    date: date.format('YYYY-MM-DD'),
                    year: date.format('YYYY'),
                    month: date.format('MM'),
                    day: date.format('DD'),
                    note: values.note || ''
                }
            })

            onSubmit({ calendarList: sendData });
            // console.log('发送数据:', sendData);

        } catch (errorInfo) {
            console.log('Failed:', errorInfo);
        }
    }

    return (
        <div className="w-full">
            <Form
                form={form}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 16 }}
                initialValues={initialValues}
                onFinish={handleSubmit}
            >
                <Form.Item
                    label="类型"
                    name="type"
                    rules={[{ required: true, message: '请选择类型' }]}
                >
                    <Select options={typeOptions} />
                </Form.Item>
                <Form.Item
                    label="日期"
                    name="date"
                    rules={[{ required: true, message: '请输入日期' }]}
                >
                    <DatePicker multiple minDate={nowData} />
                </Form.Item>
                <Form.Item
                    label="备注"
                    name="note"
                >
                    <Input placeholder="请输入备注" />
                </Form.Item>
                <div className="flex items-center justify-center">
                    <Button type="primary" htmlType="submit" >
                        {info?.name}
                    </Button>
                </div>
            </Form>

        </div>
    )
}

export default AddCalendar;