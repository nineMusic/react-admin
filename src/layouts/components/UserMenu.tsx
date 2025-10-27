import { Dropdown, Avatar, Typography, Space, Modal, message } from 'antd'
import type { MenuProps } from 'antd'
import { UserOutlined, LogoutOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useUserInfo, useUserActions } from '~/stores/auth/auth'

export default function UserMenu() {
    const nav = useNavigate()
    const user = useUserInfo()
    const { clearUserInfoAndToken } = useUserActions()

    const onClick: MenuProps['onClick'] = ({ key }) => {
        if (key === 'logout') {
            Modal.confirm({
                title: '确认退出登录？',
                okText: '退出',
                cancelText: '取消',
                onOk: () => {
                    clearUserInfoAndToken()
                    message.success('已退出')
                    nav('/login', { replace: true })
                },
            })
        }
    }

    const items: MenuProps['items'] = [
        { key: 'logout', icon: <LogoutOutlined />, danger: true, label: '退出登录' },
    ]

    return (
        <Dropdown trigger={['click']} placement="bottomRight" menu={{ items, onClick }}>
            <Space style={{ cursor: 'pointer', userSelect: 'none' }}>
                <Avatar size={32} src={(user as any)?.avatar} icon={<UserOutlined />} />
                <Typography.Text ellipsis style={{ maxWidth: 160 }}>
                    {user?.nickname || user?.username || '未登录'}
                </Typography.Text>
            </Space>
        </Dropdown>
    )
}
