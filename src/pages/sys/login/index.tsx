import { Button, Form, Input, message } from 'antd'
import { useLogin } from '~/stores/auth/auth'
import { useLocation, useNavigate } from 'react-router-dom'
// import { api } from '~/utils/api' // 有后端时再启用

export default function Login() {
    const nav = useNavigate()
    const { login } = useLogin();
    const loc = useLocation()
    const from = (loc.state as any)?.from?.pathname || '/'

    const onFinish = async (vals: any) => {
        // const res = await api.post('/auth/login', vals)
        // 假登录：直接写入用户
        login({ username: vals.username, password: vals.password })
        // message.success('登录成功')
        // nav(from, { replace: true })
    }

    return (
        <Form onFinish={onFinish} style={{ maxWidth: 320 }}>
            <Form.Item name="username" rules={[{ required: true }]}><Input placeholder="用户名" /></Form.Item>
            <Form.Item name="password" rules={[{ required: true }]}><Input.Password placeholder="密码" /></Form.Item>
            <Button type="primary" htmlType="submit" block>登录</Button>
        </Form>
    )
}
