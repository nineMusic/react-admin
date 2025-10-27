import axios, {
	type AxiosRequestConfig,
	type AxiosError,
	type AxiosResponse,
	type RawAxiosRequestHeaders,
	AxiosHeaders,
} from 'axios'

import userStore from '~/stores/auth/auth'

import { toast } from 'sonner'
import { toastHttpError } from './toastSingle';
import type { Result } from '#/utils'
import { ResultEnum } from '#/enum'

//   const { accessToken } = useUserToken()

// 创建 axios 实例
const axiosInstance = axios.create({
	baseURL: import.meta.env.VITE_APP_BASE_API,
	timeout: 50000,
	// headers: { "Content-Type": "application/json;charset=utf-8" },
})

// 请求拦截
axiosInstance.interceptors.request.use(
	config => {
		// // 在请求被发送之前做些什么
		// config.headers.Authorization = "Bearer Token";
		// config.headers._token = _token
		// console.log('config', config)

		// 1. 创建默认的 AxiosHeaders 实例
		const defaultHeaders = new AxiosHeaders({
			Authorization: 'Bearer Token',
			Token: userStore.getState().userToken.token || ''
		})

		// 2. 合并外部传入的 headers（兼容 AxiosHeaders 实例或普通对象）
		if (config.headers) {
			if (config.headers instanceof AxiosHeaders) {
				defaultHeaders.concat(config.headers)
			} else {
				defaultHeaders.concat(new AxiosHeaders(config.headers))
			}
		}

		// 3. 动态处理 Content-Type 和数据格式
		if (config.data) {
			// 处理 x-www-form-urlencoded
			if (
				defaultHeaders.get('Content-Type') ===
				'application/x-www-form-urlencoded' &&
				typeof config.data === 'object' &&
				!(config.data instanceof URLSearchParams) &&
				!(config.data instanceof FormData)
			) {
				const params = new URLSearchParams()
				Object.entries(config.data).forEach(([key, value]) => {
					params.append(key, String(value))
				})
				config.data = params.toString()
			}

			// 自动推断 Content-Type
			if (!defaultHeaders.get('Content-Type')) {
				if (config.data instanceof FormData) {
					defaultHeaders.set('Content-Type', 'multipart/form-data')
				} else if (config.data instanceof URLSearchParams) {
					defaultHeaders.set(
						'Content-Type',
						'application/x-www-form-urlencoded'
					)
				} else if (typeof config.data === 'object') {
					defaultHeaders.set('Content-Type', 'application/json')
				}
			}
		}
		// 4. 更新最终的 headers
		config.headers = defaultHeaders

		return config
	},
	error => {
		// 请求错误时做些什么
		return Promise.reject(error)
	}
)

// 响应拦截
axiosInstance.interceptors.response.use(
	(res: AxiosResponse<Result>) => {
		if (!res.data) throw new Error('接口请求失败')

		const { code, data, message, error } = res.data
		// 业务请求成功
		const hasSuccess =
			data && Reflect.has(res.data, 'code') && code === ResultEnum.SUCCESS
		if (hasSuccess) {
			return data
		}

		// 业务请求错误
		throw new Error(error || '接口请求失败')
	},
	(error: AxiosError<Result>) => {
		const { response, message } = error || {}

		const silent =
			(error as any)?.config?.silentError ||
			(error?.config as any)?.headers?.['X-Silent-Error'] === '1';
		if (!silent) {
			const errMsg = response?.data?.message || message || '网络错误，请稍后再试'
			toastHttpError.error(errMsg, {
				position: 'top-center',
			})
		}

		const status = response?.status
		if (status === 401) {
			userStore.getState().actions.clearUserInfoAndToken();
		}
		return Promise.reject(error)
	}
)

class APIClient {
	get<T = any>(config: AxiosRequestConfig): Promise<T> {
		return this.request({ ...config, method: 'GET' })
	}

	post<T = any>(config: AxiosRequestConfig): Promise<T> {
		return this.request({ ...config, method: 'POST' })
	}

	put<T = any>(config: AxiosRequestConfig): Promise<T> {
		return this.request({ ...config, method: 'PUT' })
	}

	delete<T = any>(config: AxiosRequestConfig): Promise<T> {
		return this.request({ ...config, method: 'DELETE' })
	}

	request<T = any>(config: AxiosRequestConfig): Promise<T> {
		return new Promise((resolve, reject) => {
			axiosInstance
				.request<any, AxiosResponse<Result>>(config)
				.then((res: AxiosResponse<Result>) => {
					resolve(res as unknown as Promise<T>)
				})
				.catch((e: Error | AxiosError) => {
					reject(e)
				})
		})
	}
}
export default new APIClient()
