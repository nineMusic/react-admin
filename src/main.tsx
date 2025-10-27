// react-query
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// react
import { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
// svg icons
import "virtual:svg-icons-register";
// mock api
import "./index.css";
import './styles/tailwind.css'
import './styles/variables.css'
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import 'antd/dist/reset.css'
import '@ant-design/pro-components/es/index'
import { AliveScope } from 'react-activation'


// mock api
// import worker from "./_mock";

// root component
import App from "./App";
import ProgressBar from "./components/progress-bar";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

dayjs.locale('zh-cn')

const queryClient = new QueryClient(); // ✅ 单例，放到 render 外

root.render(
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
      <AliveScope >
        <Suspense fallback={null}>
          <ProgressBar />
          <ConfigProvider locale={zhCN}>
            <App />
          </ConfigProvider>
        </Suspense>
      </AliveScope>
    </QueryClientProvider>
  </HelmetProvider>
);

// 🥵 start service worker mock in development mode
// worker.start({ onUnhandledRequest: "bypass" });
