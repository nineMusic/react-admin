import { Spin, type MenuProps } from 'antd'
import { lazy, Suspense } from 'react'
import { Iconify } from '~/components/icon'
import type { AppRouteObject } from '#/router'
import { Navigate, Outlet } from 'react-router-dom'


const Ticket = lazy(() => import('~/pages/orders/domestic-flights/ticket'))
const orders: AppRouteObject = {
    order: 1,
    path: 'orders',
    meta: { label: '订单管理', icon: <Iconify icon="ri:file-list-2-fill" />, key: '/orders' },
    element: (
        <Suspense fallback={<Spin />}>
            <Outlet />
        </Suspense>
    ),
    children: [
        { index: true, element: <Navigate to="flights" replace /> },
        {
            path: 'flights',
            meta: {
                label: '机票订单',
                icon: <Iconify icon="ri:flight-takeoff-line" />,
                key: '/orders/flights',
            },
            children: [
                { index: true, element: <Navigate to="ticket" replace /> },
                {
                    path: 'ticket',
                    element: <Ticket />,
                    meta: {
                        label: '机票出票',
                        key: '/orders/flights/ticket',
                        badgeKey: 'orders_flights_ticket', // 计数使用的 key
                    }
                },
            ],
        },
    ],
}

export default orders