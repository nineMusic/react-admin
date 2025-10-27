// ~/components/menu/BadgeLabel.tsx
import { Badge } from 'antd'
import { useMenuCounter } from '~/stores/menu/menuCounters'

export default function BadgeLabel({
    label,
    keyPath,
    dot = false,
    showZero = false,
    overflowCount = 99,
    count, // ← 新增：允许传入一个静态数字
}: {
    label: React.ReactNode
    keyPath: string
    dot?: boolean
    showZero?: boolean
    overflowCount?: number
    count?: number  // ← 新增：允许传入一个静态数字
}) {
    const storeCount = useMenuCounter(keyPath) // 只订阅这个 key 的计数
    const finalCount = typeof count === 'number' ? count : storeCount
    if (dot) {
        return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span>{label}</span>
                <Badge dot />
            </span>
        )
    }
    if (!showZero && !finalCount) return <>{label}</>
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span>{label}</span>
            <Badge count={finalCount} size="small" overflowCount={overflowCount} />
        </span>
    )
}
