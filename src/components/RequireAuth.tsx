import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useUserInfo } from '~/stores/auth/auth'
import { useIsLoggedInToday } from '~/stores/auth/selectors'

export function RequireAuth() {
    const user = useIsLoggedInToday()
    const loc = useLocation()
    if (!user) return <Navigate to="/login" replace state={{ from: loc }} />
    return <Outlet />
}
