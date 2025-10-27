// ~/components/menu/MenuIcon.tsx
import { useMenuCounter } from '~/stores/menu/menuCounters'

export default function MenuIcon({
    icon,
    keyPath,
    collapsed,
    showZero = false,   // 折叠时 0 是否也显示红点
    dotSize = 6,
}: {
    icon: React.ReactNode
    keyPath: string
    collapsed: boolean
    showZero?: boolean
    dotSize?: number
}) {
    const raw = useMenuCounter(keyPath)
    const count = typeof raw === 'number' ? raw : 0
    const dot = collapsed && (showZero || count > 0)

    return (
        <span
            className="ant-menu-item-icon"
            style={{
                position: 'relative',
                width: 24, height: 24,             // 稳定锚点盒
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'inherit',
                lineHeight: 0,
                overflow: 'visible',
                flexShrink: 0,
            }}
        >
            {icon}
            {dot && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0, right: 0,
                        width: dotSize, height: dotSize,
                        borderRadius: '50%',
                        background: '#ff4d4f',
                        transform: 'translate(35%,-35%)',
                        boxShadow: '0 0 0 1px rgba(0,0,0,0.35)',
                        pointerEvents: 'none',
                    }}
                />
            )}
        </span>
    )
}
