// ~/components/NoticeBarTW.tsx
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

type Msg = string | { text: string; href?: string }
type Tone = 'info' | 'warning' | 'success' | 'error'

interface NoticeBarProps {
    tone?: Tone
    speed?: number
    pauseOnHover?: boolean
    betweenGap?: number
    closable?: boolean
    className?: string
    style?: React.CSSProperties
}

const toneClasses: Record<Tone, string> = {
    info: 'bg-blue-50 text-blue-700',
    warning: 'bg-amber-50 text-amber-700',
    success: 'bg-green-50 text-green-700',
    error: 'bg-red-50 text-red-700',
}

async function loadNoticesMock(): Promise<Msg[]> {
    await new Promise(r => setTimeout(r, 200))
    return [
        '00：出卡塔尔航空的票录入 OSI QR DC/CNQ00CS',
        '发票模块已支持批量下载与状态回写。',
        { text: '【查看操作指南】', href: 'https://example.com/guide' },
    ]
}

export default function NoticeBarTW({
    tone = 'info',
    speed = 80,
    pauseOnHover = true,
    betweenGap = 40,
    closable = true,
    className,
    style,
}: NoticeBarProps) {
    const [visible, setVisible] = useState(true)
    const [paused, setPaused] = useState(false)
    const pausedRef = useRef(false)
    useEffect(() => { pausedRef.current = paused }, [paused])

    const [items, setItems] = useState<{ text: string; href?: string }[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const viewportRef = useRef<HTMLDivElement | null>(null)
    const trackRef = useRef<HTMLDivElement | null>(null)
    const measureRef = useRef<HTMLDivElement | null>(null)

    const offsetRef = useRef(0)     // 当前 translateX
    const unitWidthRef = useRef(0)  // 单段（全部消息+间隔）宽度
    const rafRef = useRef<number | null>(null)
    const lastTsRef = useRef<number | null>(null)

    useEffect(() => {
        let aborted = false
            ; (async () => {
                try {
                    setLoading(true); setError(null)
                    const list = await loadNoticesMock()
                    if (aborted) return
                    setItems((list ?? []).map(m => (typeof m === 'string' ? { text: m } : m)))
                } catch (e: any) {
                    if (!aborted) setError(e?.message || '加载失败')
                } finally {
                    if (!aborted) setLoading(false)
                }
            })()
        return () => { aborted = true }
    }, [])

    const Unit = useMemo(() => {
        if (!items.length) return null
        return (
            <div className="inline-flex items-center whitespace-nowrap">
                {items.map((it, i) => (
                    <div key={i} className="inline-flex items-center" style={{ flex: '0 0 auto' }}>
                        {it.href ? (
                            <a
                                href={it.href}
                                target="_blank"
                                rel="noreferrer"
                                className="underline-offset-2 hover:underline"
                                style={{ flex: '0 0 auto' }}
                            >
                                {it.text}
                            </a>
                        ) : (
                            <span style={{ flex: '0 0 auto' }}>{it.text}</span>
                        )}
                        <span style={{ display: 'inline-block', width: betweenGap }} />
                    </div>
                ))}
            </div>
        )
    }, [items, betweenGap])

    // 让屏幕上渲染足够多的 Unit 以覆盖视口宽度 + 1 段，避免黑边
    const [loopCount, setLoopCount] = useState(2)

    useLayoutEffect(() => {
        if (!items.length) return
        const measure = measureRef.current
        const viewport = viewportRef.current
        const track = trackRef.current
        if (!measure || !viewport || !track) return

        // 先测量单段宽度
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        measure.offsetWidth
        const unit = measure.offsetWidth
        unitWidthRef.current = unit

        // 根据视口宽度动态决定要渲染几段（至少 2 段）
        const need = unit > 0 ? Math.ceil(viewport.offsetWidth / unit) + 1 : 2
        setLoopCount(Math.max(2, need))

        // ★ 从右侧视口外开始：初始 offset = 视口宽度
        offsetRef.current = viewport.offsetWidth
        track.style.transform = `translate3d(${Math.round(offsetRef.current)}px,0,0)`

        // 启动 rAF
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
        lastTsRef.current = null
        rafRef.current = requestAnimationFrame(tick)
    }, [items, betweenGap, speed])

    const tick = (ts: number) => {
        if (lastTsRef.current == null) lastTsRef.current = ts
        const dt = Math.max(0, ts - lastTsRef.current) / 1000
        lastTsRef.current = ts

        const track = trackRef.current
        const unit = unitWidthRef.current

        if (!pausedRef.current && track) {
            let next = offsetRef.current - speed * dt

            // 当整个“Unit 串”左移超过其宽度时，用取模回绕，实现无缝
            if (unit > 0 && next <= -unit) {
                // 用 while 或取模，兼容掉帧
                next = next % -unit
            }

            offsetRef.current = next
            track.style.transform = `translate3d(${Math.floor(next)}px,0,0)`
        }

        rafRef.current = requestAnimationFrame(tick)
    }

    // resize：重新测量、重启
    useEffect(() => {
        const onResize = () => {
            // 触发一次 layoutEffect：改变一个无害 state 来刷新
            setLoopCount(c => c) // 轻触发
        }
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [])

    useEffect(() => {
        return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
    }, [])

    if (!visible) return null

    return (
        <div
            className={[
                'sticky top-0 z-10 flex h-9 items-center overflow-hidden px-3 text-sm',
                toneClasses[tone],
                className || '',
            ].join(' ')}
            style={style}
            onMouseEnter={() => pauseOnHover && setPaused(true)}
            onMouseLeave={() => pauseOnHover && setPaused(false)}
        >
            <div
                ref={viewportRef}
                className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent_0,black_20px,black_calc(100%-20px),transparent_100%)]"
            >
                {loading && <span className="text-xs opacity-70">加载中…</span>}
                {!loading && error && <span className="text-xs opacity-70">加载失败</span>}

                {!loading && !error && items.length > 0 && (
                    <>
                        <div
                            ref={trackRef}
                            className="will-change-transform whitespace-nowrap"
                            style={{ transform: 'translate3d(0,0,0)' }}
                        >
                            {Array.from({ length: loopCount }).map((_, i) => (
                                <div key={i} className="inline-block">{Unit}</div>
                            ))}
                        </div>

                        {/* 隐藏测量节点（不参与 hover） */}
                        <div
                            ref={measureRef}
                            className="absolute left-[-99999px] top-0 whitespace-nowrap invisible"
                            aria-hidden
                        >
                            {Unit}
                        </div>
                    </>
                )}
            </div>

            {closable && (
                <button
                    className="ml-2 rounded px-1 text-xs opacity-70 hover:opacity-100"
                    onClick={() => setVisible(false)}
                    aria-label="关闭公告"
                >
                    ×
                </button>
            )}
        </div>
    )
}
