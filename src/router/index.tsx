// // router/index.tsx
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import { RequireAuth } from '~/components/RequireAuth'
import Shell from '~/layouts/Shell'
import Login from '~/pages/sys/login'
import { getRoutesFromModules } from './utils'
import { AppRouteObject } from '#/router'
import AppProviders from '~/layouts/AppProvideers'
import { appRoutesFromApi } from '~/router/routers/orders.from-api';
import { lazy, Suspense } from 'react'
import KeepAlive from 'react-activation'
import { Spin } from 'antd'


const Home = lazy(() => import('~/pages/sys/home'))

const modules: AppRouteObject[] = getRoutesFromModules()           // e.g. [orders, base, user, ...]
const defaultPath = '/orders'

const router = createBrowserRouter([
    { path: '/login', element: <Login /> },
    {
        element: <RequireAuth />,
        children: [
            {
                path: '/',
                element: (
                    <AppProviders>
                        <Shell />
                    </AppProviders>
                ),
                children: [
                    { index: true, element: <Suspense fallback={null}><Home /></Suspense> },
                    ...appRoutesFromApi,
                    { path: '*', element: <Navigate to={defaultPath} replace /> },
                ],
            },
        ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
])

export default function AppRoutes() {
    return (
        <RouterProvider router={router} />
    )
}
