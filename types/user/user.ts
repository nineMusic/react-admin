export type LoginParams = {
    username: string
    password: string
}

export type UserToken = {
    token: string
    expires: number
    loginDate: string
}

export type UserInfo = {
    id: number
    username: string
    nickname: string
    token: UserToken
    router: any[]
}
