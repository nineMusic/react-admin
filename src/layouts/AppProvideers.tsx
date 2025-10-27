import { PropsWithChildren, useMemo, useState } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import 'dayjs/locale/zh-cn';
import { ProConfigProvider } from '@ant-design/pro-components';

export default function AppProviders({ children }: PropsWithChildren) {
    // 可选：暗黑切换示例
    const [dark] = useState(false);

    const theme = useMemo(
        () => ({
            algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            token: {
                colorPrimary: '#1677ff',
                fontSize: 14,
            },
        }),
        [dark]
    );

    // 可选：Pro 的全局自定义 valueType（没有就留空）
    const proConfig = useMemo(
        () => ({
            // valueTypeMap: { ... }
        }),
        []
    );

    return (
        <ConfigProvider locale={zhCN} theme={theme}>
            <ProConfigProvider {...proConfig}>{children}</ProConfigProvider>
        </ConfigProvider>
    );
}
