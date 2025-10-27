import React, { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Dropdown, MenuProps } from 'antd'
import { useTabsStore } from '~/stores/tabsStore'
import { CloseOutlined } from '@ant-design/icons'


export default function MultiTabs() {
    const nav = useNavigate()
    const { pathname, search } = useLocation()
    const key = pathname + search
    const { list, activeKey, remove, removeOthers, removeAll, setActive } = useTabsStore()


    // 路由变化时，高亮当前项（上层在路由切换时会调用 add()）
    React.useEffect(() => { setActive(key) }, [key])


    const onClick = (k: string) => { setActive(k); nav(k) }


    const menu = (k: string): MenuProps => ({
        items: [
            { key: 'close', label: '关闭', onClick: () => remove(k) },
            { key: 'closeOthers', label: '关闭其他', onClick: () => removeOthers(k) },
            { key: 'closeAll', label: '关闭全部', onClick: () => removeAll() },
        ]
    })

    console.log('🚀 [MultiTabs] render:', list, activeKey)


    return (
        <div className="flex h-10 items-center gap-2 border-b bg-white px-2">
            {list.map(t => (
                <Dropdown key={t.key} menu={menu(t.key)} trigger={['contextMenu']}>
                    <button
                        onClick={() => onClick(t.key)}
                        className={`flex items-center gap-2 rounded-xl px-3 py-1 text-sm shadow-sm transition
${activeKey === t.key ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 hover:bg-gray-100'}`}
                        title={t.path}
                    >
                        <span className="truncate max-w-[180px]">{t.title}</span>
                        {t.closable !== false && (
                            <CloseOutlined
                                size={14}
                                onClick={(e) => { e.stopPropagation(); remove(t.key) }}
                                className="opacity-60 hover:opacity-100"
                            />
                        )}
                    </button>
                </Dropdown>
            ))}
            <div className="ml-auto text-xs text-gray-400">右键标签：关闭 / 关闭其他 / 全部</div>
        </div>
    )
}