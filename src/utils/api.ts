
import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',         // 由 vite 代理到后端
  withCredentials: true,   // 携带 httpOnly Cookie
})