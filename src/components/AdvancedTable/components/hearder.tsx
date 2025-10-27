import { Button, Col, Form, Grid, Input, Modal, Row, Tabs } from "antd";
import type { SearchForm, SearchItem, SearchItemType, SearchTableOperateItem } from "#/utils";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./search.module.css";
import OperateModal from "./formModal";
// ✅ 用注册表渲染入口，删掉本地 switch
import { renderInputComponent } from "~/components/AdvancedTable/components/formUi/registry";

const { useBreakpoint } = Grid;

interface SearchProps<T extends Record<string, any> = Record<string, any>, R = any> {
    table: SearchForm<T, R>;
    onSearch: (params: T) => void;
    operate?: SearchTableOperateItem[];
}
type FormValues = {
    [key: string]: string | [string, string];
};

const Search = <T extends Record<string, any> = Record<string, any>>(props: SearchProps<T>) => {
    const [form] = Form.useForm();
    const screens = useBreakpoint();
    const isMobile = !screens.md; // < md 视为移动端

    const { table, onSearch, operate } = props;

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<string | undefined>(table.tabs?.tabsList[0]?.value);

    // 初次设置隐藏的 tabs 字段并触发一次查询
    useEffect(() => {
        if (table.tabs?.tabsfield && activeTab != null) {
            form.setFieldsValue({ [table.tabs.tabsfield]: activeTab });
        }
        // 这里不把 form 放依赖，避免重复 submit
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, table.tabs?.tabsfield]);

    // 提交时将值规范化（把 daterange / selectSwap 拆成两个字段）
    function handleFinish(values: FormValues): void {
        const tableList = table.searchList;
        const sendData: FormValues = {};

        Object.entries(values).forEach(([field, value]) => {
            const item = tableList.find((it) => it.field === field);
            if (!item) {
                sendData[field] = value as any;
                return;
            }

            if (Array.isArray(value)) {
                if (isDaterangeItem(item) || isSelectSwapItem(item)) {
                    const [f0, f1] = item.info?.fieldList ?? [];
                    if (f0) sendData[f0] = value[0];
                    if (f1) sendData[f1] = value[1];
                } else {
                    sendData[field] = value as any;
                }
            } else {
                sendData[field] = value as any;
            }
        });

        onSearch(sendData as T);
    }

    // 切换 Tab：同步隐藏字段并提交
    const handleChangeTab = (key: string) => {
        setActiveTab(key);
        if (table.tabs?.tabsfield) {
            form.setFieldsValue({ [table.tabs.tabsfield]: key });
        }
        setTimeout(() => form.submit(), 0); // 放到下一个事件循环，确保字段更新
    };

    // ✅ 用受控 Tabs：activeKey=activeTab
    const tabsItems = useMemo(() => {
        const tabs = table.tabs?.tabsList || [];
        return tabs.map((item) => ({ label: item.label, key: item.value }));
    }, [table]);

    // 新增/弹窗逻辑（保留你的写法）
    const [currentOperate, setCurrentOperate] = useState<SearchTableOperateItem | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);

    const handleChooseModal = (item: SearchTableOperateItem) => {
        if (item.onClick) item.onClick();
        else if (item.component) {
            setCurrentOperate(item);
            setModalVisible(true);
        }
    };
    const handleFormSubmit = async (values: any) => {
        if (!currentOperate?.onOk) return;
        try {
            setSubmitLoading(true);
            await currentOperate.onOk(values);
            setModalVisible(false);
            form.submit();
        } catch {
            setSubmitLoading(false);
        }
    };

    // ✅ 可选：避免每次 map 都创建新函数
    const renderControl = useCallback(
        (item: SearchItem<any>) => renderInputComponent(item, form),
        [form]
    );

    return (
        <div>
            <div>
                <Form form={form} layout="inline" size="small" onFinish={handleFinish}>
                    <div className="flex flex-wrap content-start text-[12px]">
                        {table.searchList.map((item) => (
                            <div
                                key={item.field}
                                className={`${styles.input_div} ${(item.inputType === 'selectSwap' || item.inputType === 'daterange')
                                    ? styles['input_div--full']  // ✅ 手机端整行；桌面端不受影响
                                    : ''
                                    }`}
                            >
                                <div className={styles["input_div_label"]}>{item.name}</div>
                                <Form.Item className={styles["custom_form_item"]} name={item.field}>
                                    {/* ✅ 使用注册表渲染 */}
                                    {renderControl(item)}
                                </Form.Item>
                            </div>
                        ))}

                        {/* 隐藏字段存储当前 Tab 值 */}
                        {table.tabs && (
                            <Form.Item name={table.tabs.tabsfield} initialValue={activeTab} hidden>
                                <Input />
                            </Form.Item>
                        )}

                        <Form.Item style={{ width: "100%", textAlign: "right" }}>
                            <div className="flex justify-start flex-wrap gap-4">
                                <Button type="primary" htmlType="submit" loading={loading}>
                                    查询
                                </Button>
                                <Button type="default" onClick={() => form.resetFields()}>
                                    重置
                                </Button>
                                {operate?.length
                                    ? operate.map((it) => (
                                        <Button key={it.name} onClick={() => handleChooseModal(it)}>
                                            {it.name}
                                        </Button>
                                    ))
                                    : null}
                            </div>
                        </Form.Item>
                    </div>
                </Form>
            </div>

            {/* ✅ 受控 Tabs：activeKey + onChange */}
            {tabsItems.length > 0 && (
                <div className="mt-3">
                    <Tabs activeKey={activeTab} items={tabsItems} onChange={handleChangeTab} />
                </div>
            )}

            <OperateModal
                visible={modalVisible}
                onCancel={() => setModalVisible(false)}
                currentOperate={currentOperate}
                onOkSubmit={handleFormSubmit}
                loading={submitLoading}
            />
        </div>
    );
};

function isDaterangeItem(item: SearchItem<SearchItemType>): item is SearchItem<"daterange"> {
    return item.inputType === "daterange";
}
function isSelectSwapItem(item: SearchItem<SearchItemType>): item is SearchItem<"selectSwap"> {
    return item.inputType === "selectSwap";
}

export default Search;
