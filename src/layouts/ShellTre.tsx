import { Layout, Menu, Button, Space, Grid, Drawer } from 'antd'
import type { MenuProps } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import UserMenu from '~/layouts/components/UserMenu' // 按你选择的路径调整
import Logo from '~/assets/images/logo/logo-inst.png'
import { Iconify, SvgIcon } from '~/components/icon'
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { MODULES, getModuleFromPathname } from '~/config/modules'
import type { ModuleKey } from '~/config/modules'
import { useSyncMenuCounters } from '~/stores/menu/menuCounters'
import { useIsLoggedIn } from '~/stores/auth/auth'

const { Sider, Header, Content, Footer } = Layout

export default function Shell() {
    const authed = useIsLoggedIn()
    const nav = useNavigate()
    const { pathname } = useLocation()
    const currentModule = getModuleFromPathname(pathname)
    const { menus } = MODULES[currentModule]
    const selectedKey = menus?.find(i => typeof i?.key === 'string' && pathname.startsWith(String(i.key)))?.key

    // A. 全量轮询（测试最简单）
    useSyncMenuCounters({ enabled: authed, refetchInterval: 10000 })

    // 受控的折叠状态
    const [collapsed, setCollapsed] = useState(false)

    // 断点自动折叠（可选）
    const screens = Grid.useBreakpoint()
    useEffect(() => {
        // 小于 lg 自动折叠；>=lg 自动展开
        setCollapsed(!screens.lg)
    }, [screens.lg])


    // 递归找“最匹配”的 key（子项优先）
    function findActiveKey(items: MenuProps['items'] = []): string | undefined {
        for (const it of items ?? []) {
            if (!it) continue
            const key = String((it as any).key ?? '')
            const children = (it as any).children as MenuProps['items'] | undefined
            if (children?.length) {
                const hit = findActiveKey(children)
                if (hit) return hit
                if (pathname.startsWith(key)) return key
            } else if (key && pathname.startsWith(key)) {
                return key
            }
        }
    }

    // 找到需要展开的父项
    function findOpenKeys(items: MenuProps['items'] = [], parents: string[] = []): string[] {
        for (const it of items ?? []) {
            if (!it) continue
            const key = String((it as any).key ?? '')
            const children = (it as any).children as MenuProps['items'] | undefined
            if (children?.length) {
                if (pathname.startsWith(key)) {
                    return [key, ...findOpenKeys(children, parents.concat(key))]
                }
            }
        }
        return parents
    }


    const activeKey = findActiveKey(menus)
    const openKeys = findOpenKeys(menus)

    const computedOpenKeys = useMemo(() => findOpenKeys(menus), [menus, pathname])
    const [openKeysState, setOpenKeysState] = useState<string[]>(computedOpenKeys)

    useEffect(() => {
        // 路由变化时更新（仅在未折叠时维护）
        if (!collapsed) setOpenKeysState(computedOpenKeys)
    }, [computedOpenKeys, collapsed])

    const isMobile = !screens.lg  // < md 视为移动端

    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        // 桌面：>= lg 自动展开；移动端：不管 collapsed，改用 Drawer
        setCollapsed(!screens.lg)
    }, [screens.lg])

    // 把菜单渲染做成一个函数（给 Sider/Drawer 复用）
    const renderMenu = (
        <Menu
            mode="inline"
            theme="dark"
            items={menus}
            openKeys={isMobile ? undefined : (collapsed ? undefined : openKeysState)}
            onOpenChange={(keys) => setOpenKeysState(keys as string[])}
            selectedKeys={activeKey ? [activeKey] : []}
            onClick={({ key }) => {
                nav(String(key))
                if (isMobile) setMobileOpen(false)   // 手机点完关闭抽屉
            }}
        />
    )


    return (
        <Layout hasSider style={{ height: '100vh', display: 'flex', overflow: 'hidden', }}>
            {!isMobile && (
                <Sider
                    width={260}
                    collapsedWidth={56}
                    collapsible
                    collapsed={collapsed}
                    trigger={null}
                    style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                >
                    <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600 }}>
                        <img src={Logo} alt="logo" style={{ height: 32 }} />
                    </div>
                    <div style={{ flex: 1, overflow: 'auto' }}>
                        {renderMenu}
                    </div>
                </Sider>
            )}


            {/* 手机：抽屉菜单 */}
            {isMobile && (
                <Drawer
                    placement="left"
                    width={260}
                    open={mobileOpen}
                    onClose={() => setMobileOpen(false)}
                    title={
                        null
                    }
                    closable={false}
                    styles={{
                        header: { background: '#001529', borderBottom: 'none', padding: '12px 16px' },
                        body: { padding: 0, background: '#001529' },
                        content: { background: '#001529' },
                    }}
                    maskClosable
                >
                    <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', fontWeight: 600 }}>
                        <img src={Logo} alt="logo" style={{ height: 32, marginRight: 8 }} />
                    </div>
                    {renderMenu}
                </Drawer>
            )}

            <Layout
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: '1 1 auto',
                    minHeight: 0,
                    minWidth: 0,
                    overflow: 'hidden',
                }}
            >
                <Header
                    style={{
                        background: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingInline: 16,
                        paddingLeft: 0,
                        gap: 12,
                        lineHeight: 'normal',
                        overflow: 'hidden',
                    }}
                >
                    {/* 左：折叠/抽屉按钮（固定宽度） */}
                    <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center' }}>
                        {isMobile ? (
                            <Button type="text" onMouseDown={(e) => e.preventDefault()} onClick={() => setMobileOpen(true)}>
                                <MenuUnfoldOutlined />
                            </Button>
                        ) : (
                            <Button
                                type="text"
                                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => setCollapsed((c) => !c)}
                            />
                        )}
                    </div>

                    {/* 中：模块按钮区（可横向滚动、可收缩） */}
                    <div
                        style={{
                            flex: '1 1 auto',          // 中间这块占满剩余空间
                            minWidth: 0,               // 允许被收缩（关键！）
                            overflowX: 'auto',         // 横向滚动
                            flexWrap: 'nowrap',        // 不换行
                            display: 'flex',
                            gap: 8,
                            WebkitOverflowScrolling: 'touch',
                        }}
                    >
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button
                                key={k}
                                type={k === currentModule ? 'primary' : 'default'}
                                size="small"
                                style={{ flex: '0 0 auto' }} // 避免被压缩
                                onClick={() => nav(`/${k}`)}
                            >
                                {MODULES[k].label}
                            </Button>
                        ))}
                    </div>

                    {/* 右：用户信息（固定宽度，不被挤） */}
                    <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center' }}>
                        <UserMenu />
                    </div>
                    {/* <Space>
                        
                        {isMobile ? (
                            <Button type="text" onMouseDown={(e) => e.preventDefault()} onClick={() => setMobileOpen(true)}>
                                <MenuUnfoldOutlined />
                            </Button>
                        ) : (
                            <Button
                                type="text"
                                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => setCollapsed((c) => !c)}
                            />
                        )}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                        {(Object.keys(MODULES) as ModuleKey[]).map((k) => (
                            <Button key={k} type={k === currentModule ? 'primary' : 'default'} onClick={() => nav(`/${k}`)}>
                                {MODULES[k].label}
                            </Button>
                        ))}
                    </Space>
    
                    <div style={{ flex: '0 0 auto', marginLeft: 8 }}>
                        <UserMenu />
                    </div> */}
                </Header>
                {/* <Content style={{ flex: 1, minHeight: 0, padding: 24, background: '#fff', color: '#000', overflow: 'auto' }}>
                    <Outlet />
                </Content> */}
                <Content style={{ flex: '1 1 0%', minHeight: 0, overflow: 'hidden', padding: 0, background: '#fff' }}>
                    <div id="content-scroll" style={{ height: '100%', minHeight: 0, overflow: 'auto', padding: 24, boxSizing: 'border-box' }}>
                        <Outlet />
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center' }}>
                    © {new Date().getFullYear()} CXD
                </Footer>
            </Layout>
        </Layout>
    )
}
