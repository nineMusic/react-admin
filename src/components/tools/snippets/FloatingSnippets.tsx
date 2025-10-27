// ~/components/snippets/FloatingSnippets.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Drawer, Input, List, Button, Tooltip, Space, App } from 'antd'
import { CodeOutlined, PushpinOutlined, SearchOutlined, CopyOutlined } from '@ant-design/icons'
import { useSnippetStore } from '~/stores/snippet'
import { toast } from 'sonner'


type Snippet = {
    id: string
    title: string
    desc?: string
    code: string
    lang?: string
    tags?: string[]
}

const SNIPPETS: Snippet[] = [
    {
        id: 'axios-wrap',
        title: 'Axios 封装模板',
        desc: '带请求/响应拦截，统一错误处理',
        lang: 'ts',
        tags: ['network', 'axios'],
        code: `import axios from 'axios';
export const http = axios.create({ baseURL: import.meta.env.VITE_API });
http.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err)
);`,
    },
    {
        id: 'zustand-store',
        title: 'Zustand Store',
        desc: '简易全局状态',
        lang: 'ts',
        tags: ['zustand', 'store'],
        code: `import { create } from 'zustand';
type State = { count: number; inc: () => void }
export const useCounter = create<State>((set) => ({
  count: 0, inc: () => set((s)=>({count:s.count+1}))
}));`,
    },
    {
        id: 'react-debounce',
        title: 'useDebounce Hook',
        desc: '防抖输入',
        lang: 'ts',
        tags: ['hook'],
        code: `import { useEffect, useState } from 'react';
export function useDebounce<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(()=>setV(value), delay); return ()=>clearTimeout(t) }, [value, delay]);
  return v;
}`,
    },
]

const BTN_SIZE = 30
const MARGIN = 8
const DRAG_THRESHOLD = 6
const SUPPRESS_CLICK_MS = 150

type Pos = { x: number; y: number; side: 'left' | 'right' }
export default function FloatingSnippets() {
    const { pos, setPos } = useSnippetStore()

    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')

    // ✅ 新增：拖动中的“临时位置”，只用于渲染；松手后再提交到 zustand
    const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)

    const btnRef = useRef<HTMLButtonElement>(null)
    const dragging = useRef(false)
    const moved = useRef(false)
    const dragEndAt = useRef(0)
    const start = useRef({ x: 0, y: 0 })
    const base = useRef(pos)

    const list = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return SNIPPETS
        return SNIPPETS.filter(s =>
            s.title.toLowerCase().includes(q) ||
            (s.desc ?? '').toLowerCase().includes(q) ||
            (s.tags ?? []).some(t => t.toLowerCase().includes(q)) ||
            s.code.toLowerCase().includes(q)
        )
    }, [query])

    useEffect(() => {
        const btn = btnRef.current
        if (!btn) return

        const onPointerDown = (e: PointerEvent) => {
            dragging.current = true
            moved.current = false
            dragEndAt.current = 0
            start.current = { x: e.clientX, y: e.clientY }
            base.current = { ...pos }               // 以全局位置为基准
            setDragPos({ x: pos.x, y: pos.y })      // ✅ 开始拖动时，初始化临时位置
            btn.setPointerCapture?.(e.pointerId)
            document.body.style.userSelect = 'none'
            document.body.style.cursor = 'grabbing'
        }

        const onPointerMove = (e: PointerEvent) => {
            if (!dragging.current) return
            const dx = e.clientX - start.current.x
            const dy = e.clientY - start.current.y

            if (!moved.current && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
                moved.current = true
            }
            if (!moved.current) return

            // 计算临时位置（只更新本地 dragPos，不写 zustand）
            const nextX = Math.max(MARGIN, Math.min(window.innerWidth - BTN_SIZE - MARGIN, base.current.x + dx))
            const nextY = Math.max(MARGIN, Math.min(window.innerHeight - BTN_SIZE - MARGIN, base.current.y + dy))
            setDragPos({ x: nextX, y: nextY })
        }

        const onPointerUp = (e: PointerEvent) => {
            if (!dragging.current) return
            dragging.current = false
            document.body.style.userSelect = ''
            document.body.style.cursor = ''
            btn.releasePointerCapture?.(e.pointerId)

            if (moved.current) {
                // ✅ 仅在松手时，把最终临时位置一次性提交到 zustand
                setPos(dragPos ?? pos)
                dragEndAt.current = Date.now()
                window.setTimeout(() => { moved.current = false }, SUPPRESS_CLICK_MS)
            }

            // 清空临时位置
            setDragPos(null)
        }

        const onClickCapture = (ev: MouseEvent) => {
            if (moved.current || Date.now() - dragEndAt.current < SUPPRESS_CLICK_MS) {
                ev.stopPropagation()
                ev.preventDefault()
            }
        }

        btn.addEventListener('pointerdown', onPointerDown)
        window.addEventListener('pointermove', onPointerMove)
        window.addEventListener('pointerup', onPointerUp)
        btn.addEventListener('click', onClickCapture, true)

        return () => {
            btn.removeEventListener('pointerdown', onPointerDown)
            window.removeEventListener('pointermove', onPointerMove)
            window.removeEventListener('pointerup', onPointerUp)
            btn.removeEventListener('click', onClickCapture, true)
        }
    }, [pos.x, pos.y, dragPos, setPos])

    const onClick = () => {
        const sinceEnd = Date.now() - dragEndAt.current
        if (moved.current || sinceEnd < SUPPRESS_CLICK_MS) return
        setOpen(true)
    }

    const copy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code)
            toast.success?.('已复制到剪贴板')
        } catch {
            toast.error?.('复制失败')
        }
    }

    // ✅ 渲染使用“临时位置优先，fallback 全局位置”
    const renderX = dragPos?.x ?? pos.x
    const renderY = dragPos?.y ?? pos.y

    return (
        <>
            <button
                ref={btnRef}
                onClick={onClick}
                aria-label="指令片段"
                style={{
                    position: 'fixed',
                    left: renderX,
                    top: renderY,
                    width: BTN_SIZE,
                    height: BTN_SIZE,
                    border: 'none',
                    borderRadius: BTN_SIZE / 2,
                    background: '#1677ff',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(0,0,0,.2)',
                    cursor: 'grab',
                    zIndex: 10000,
                }}
            >
                <Tooltip title="协议指令（拖拽可移动）">
                    <CodeOutlined style={{ fontSize: 22 }} />
                </Tooltip>
            </button>

            <Drawer
                title={<Space><CodeOutlined />指令库</Space>}
                placement="right"
                width={520}
                onClose={() => setOpen(false)}
                open={open}
                styles={{ header: { userSelect: 'none' }, body: { paddingTop: 12 } }}
            >
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Input
                        allowClear
                        prefix={<SearchOutlined />}
                        placeholder="搜索标题/描述/标签/代码..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <List
                        itemLayout="vertical"
                        dataSource={list}
                        renderItem={(item) => (
                            <List.Item
                                key={item.id}
                                actions={[
                                    <Button key="copy" icon={<CopyOutlined />} onClick={() => copy(item.code)}>复制</Button>,
                                ]}
                            >
                                <List.Item.Meta title={<strong>{item.title}</strong>} description={item.desc} />
                                <pre style={{ margin: 0, whiteSpace: 'pre-wrap', background: '#0b1221', color: '#d7e1ff', padding: 12, borderRadius: 8, overflowX: 'auto' }}>
                                    {item.code}
                                </pre>
                            </List.Item>
                        )}
                    />
                </Space>
            </Drawer>
        </>
    )
}