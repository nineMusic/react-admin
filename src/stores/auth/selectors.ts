// src/stores/auth/selectors.ts
import dayjs from 'dayjs'
import { useUserToken } from './auth' // 同目录或相对路径
export function useIsLoggedInToday() {
  const t = useUserToken()
  return !!t?.token && t.loginDate === dayjs().format('YYYY-MM-DD')
}
