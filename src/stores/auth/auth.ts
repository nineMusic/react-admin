import { create } from 'zustand'
import { createJSONStorage, persist } from "zustand/middleware";
import { toast } from "sonner";
import { LoginParams, UserInfo, UserToken } from '#/user/user';
const { VITE_APP_HOMEPAGE: HOMEPAGE } = import.meta.env;
import { StorageEnum } from "#/enum";
import dayjs, { Dayjs } from 'dayjs';
import { useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

type UserStore = {
	userInfo: Partial<UserInfo>;
	userToken: Partial<UserToken>;
	// 使用 actions 命名空间来存放所有的 action
	actions: {
		setUserInfo: (userInfo: UserInfo) => void;
		setUserToken: (token: UserToken) => void;
		clearUserInfoAndToken: () => void;
	};
};

const expiresIn = 2 * 60 * 60 * 1000; // 2 小时

const useUserStore = create<UserStore>()(
	persist(
		(set) => ({
			userInfo: {},
			userToken: {},
			actions: {
				setUserInfo: (userInfo) => {
					set({ userInfo });
				},
				setUserToken: (userToken) => {
					set({ userToken });
				},
				clearUserInfoAndToken() {
					set({ userInfo: {}, userToken: {} });
				},
			},
		}),
		{
			name: "back_userStore", // name of the item in the storage (must be unique)
			storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
			partialize: (state) => ({
				[StorageEnum.UserInfo]: state.userInfo,
				[StorageEnum.UserToken]: state.userToken,
			}),
		},
	),
);

export const useUserActions = () => useUserStore((state) => state.actions);
export const useUserToken = () => useUserStore((state) => state.userToken);
export const useUserInfo = () => useUserStore((state) => state.userInfo);
export const useUsername = () => useUserStore((state) => state.userInfo.username);

export const useLogin = () => {
    const { setUserInfo, setUserToken } = useUserActions();
    	const navigatge = useNavigate()
  const mutation = useMutation({
    mutationFn: async ({ username, password }: LoginParams) => {
      // TODO: 这里调用你的后端登录接口
      // const res = await api.login({ username, password })
      // return res
      return {
        token: "fake-jwt-token",
      };
    },
    onSuccess: (res, { username }) => {
      const token = {
        token: res.token,
        expires: Date.now() + expiresIn,
        loginDate: dayjs().format("YYYY-MM-DD"),
      };
      setUserToken(token);
      setUserInfo({
        id: 1,
        username,
        nickname: "测试用户",
        token,
        router: [],
      });
      toast.success("登录成功");
      navigatge('/', { replace: true })
    },
    onError: (err: any) => {
      toast.error(err?.message || "登录失败");
    },
  });

  return {
    login: (p: LoginParams) => mutation.mutateAsync(p),
    isLoading: mutation.isPending,
  };
}

export const useIsLoggedIn = () => {
  const token = useUserToken().token
  
  return !!token
}

export default useUserStore;