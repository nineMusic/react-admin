import { Button } from 'antd'
import { useSyncMenuCounters } from '~/stores/menu/menuCounters'
import { useRouter } from "~/router/hooks";
import { useEffect, useState } from 'react';
import { useActivate, useUnactivate } from 'react-activation'
import { useLocation } from 'react-router-dom';
export default function Ticket() {

    const nav = useRouter()

    const { bump } = useSyncMenuCounters()

    const testBump = () => {
        bump('/orders/domestic-flights/ticket', 1)
        bump('/orders/international-flights/change-ticket', 1)
    }

    const goDetail = () => {
        nav.push('/orders/domestic-flights/ticket/12345')
    }

    const [testCount, setTestCount] = useState(0);

    useEffect(() => {
        console.log('[Ticket] MOUNT')
        return () => console.log('[Ticket] UNMOUNT')
    }, [])

    useActivate(() => console.log('[Ticket] ACTIVATE'))
    useUnactivate(() => console.log('[Ticket] UNACTIVATE'))

    const { pathname, search } = useLocation()
    useEffect(() => { console.log('[Ticket] key=', pathname + search) }, [pathname, search])

    return (
        <div style={{ height: '100%' }}>
            {/* 把滚动放到页面内部 */}
            <div style={{ height: '100%', overflow: 'auto' }}>
                <div style={{ height: 3000, background: '#f7f7f7', borderRadius: 8 }} >
                    {/* 测试高内容：先用内联 height 验证 */}
                    机票出票订单页面
                    <Button type="primary" onClick={testBump}>
                        Antd 按钮：让“机票出票”+1
                    </Button>

                    <Button type="primary" onClick={goDetail} style={{ marginLeft: 16 }}>
                        Antd 按钮：让“改签订单”+1
                    </Button>

                    <Button type="primary" onClick={() => setTestCount(testCount + 1)} style={{ marginLeft: 16 }}>
                        Antd 按钮：测试状态+1
                    </Button>

                    <div>
                        {`测试状态：${testCount}`}
                    </div>
                </div>
            </div>
        </div>
    )
}