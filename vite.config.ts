import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path, { resolve } from 'path'
import { createSvgIconsPlugin } from "vite-plugin-svg-icons";
import tsconfigPaths from "vite-tsconfig-paths";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
// import { APPCONFIG } from './src/config/APPCONFIG.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
      vanillaExtractPlugin({
        identifiers: ({ debugId }) => `${debugId}`,
      }),
      tsconfigPaths(),
      createSvgIconsPlugin({
        iconDirs: [path.resolve(process.cwd(), "src/assets/icons")],
        symbolId: "icon-[dir]-[name]",
      })
  ],
  server: {
    host:true,
    open: true,           // 启动时自动打开默认浏览器
    port: 9530,         // 可选：固定端口
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, 'src'),
      '#': resolve(__dirname, 'types')
    },
  },
})
