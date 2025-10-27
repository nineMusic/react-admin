import { Layout, Menu, Button, Space, Grid, Drawer } from 'antd'
import type { MenuProps } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import UserMenu from '~/layouts/components/UserMenu' // 按你选择的路径调整
import Logo from '~/assets/images/logo/logo-inst.png'
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import type { ModuleKey } from '~/config/modules'
import { useIsLoggedIn } from '~/stores/auth/auth'
import { ALL_SIDE_MENUS } from '~/router/routers/orders.from-api';
import MenuIcon from '~/layouts/components/MenuIcon'
import NoticeBarTW from '~/components/tools/NoticeBar'

import MultiTabs from '~/components/tabs/MultiTabs'
import KeepAliveOutlet from '~/components/keepAliveOutlet'
import { useBootTabs } from '~/hooks/useBootTabs'
import { useTabsStore } from '~/stores/tabsStore'
import { buildMenuIndex, compileHiddenPatterns, makeTitleWithParent, matchMenuMeta } from '~/utils/path'
import { UseDropClosedTabsBridge } from '~/components/keepAliveOutlet/DropClosedTabsBridge'
import KeepAliveOutletRA, { KAInspector } from '~/components/keepAliveOutlet/keep'

const { Sider, Header, Content, Footer } = Layout

export default function Shell() {
    const authed = useIsLoggedIn()
    const nav = useNavigate()
    const { pathname } = useLocation()
    const menus = ALL_SIDE_MENUS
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

    const computedOpenKeys = useMemo(() => findOpenKeys(menus), [menus, pathname])
    const [openKeysState, setOpenKeysState] = useState<string[]>(computedOpenKeys)

    useEffect(() => {
        // 路由变化时更新（仅在未折叠时维护）
        if (!collapsed) setOpenKeysState(computedOpenKeys)
    }, [computedOpenKeys, collapsed])

    const isMobile = !screens.lg  // < md 视为移动端

    const [mobileOpen, setMobileOpen] = useState(false)

    const decoratedItems = useMemo(() => {
        const showCollapsedDots = !isMobile && collapsed
        const newMenus = (ALL_SIDE_MENUS || []).map((it: any) => {
            const icon = it?.key ? <MenuIcon keyPath={String(it.key)} collapsed={showCollapsedDots} icon={it?.icon} /> : undefined
            return { ...it, icon }
        })
        return newMenus
    }, [ALL_SIDE_MENUS, collapsed])

    // 把菜单渲染做成一个函数（给 Sider/Drawer 复用）
    const renderMenu = (
        <Menu
            mode="inline"
            theme="dark"
            items={decoratedItems}
            openKeys={isMobile ? undefined : (collapsed ? undefined : openKeysState)}
            onOpenChange={(keys) => setOpenKeysState(keys as string[])}
            selectedKeys={activeKey ? [activeKey] : []}
            onClick={({ key }) => {
                nav(String(key))
                if (isMobile) setMobileOpen(false)   // 手机点完关闭抽屉
            }}
        />
    )

    const menuIndex = useMemo(() => buildMenuIndex(ALL_SIDE_MENUS), [ALL_SIDE_MENUS])

    function inMenuExactly(pathname: string, menuIndex: Map<string, any>) {
        // 去掉 hash/query 只看路径部分
        const pathOnly = pathname.split('#')[0].split('?')[0]
        return Array.from(menuIndex.keys()).some(k => {
            const keyOnly = k.split('#')[0].split('?')[0]
            return keyOnly === pathOnly
        })
    }


    useBootTabs(
        (path) => makeTitleWithParent({
            pathname: path,
            menuIndex,
            parentPrefixLen: 2,              // 父级取前两字（不要就删掉）
            // childFallback: findModuleLabelFromApi(path, modulesFromApi) // 隐藏详情页兜底（可选）
        }),
        (path) => {
            const m = matchMenuMeta(path, menuIndex)     // 用于透传属性无妨
            return { closable: m?.closable, pinned: m?.pinned }
        },
        (path) => inMenuExactly(path, menuIndex) // ← 严格匹配菜单项，隐藏详情页不会加入
    )

    // 只有在“标签列表里的 key”才做 KeepAlive
    const includeKeys = useTabsStore(s => s.list.map(t => t.key))

    useEffect(() => {
        console.log('[Shell] MOUNT')
        return () => console.log('[Shell] UNMOUNT')
    }, [])


    return (
        <Layout hasSider style={{ height: '100vh', display: 'flex', overflow: 'hidden', }}>
            {!isMobile && (
                <Sider
                    width={210}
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
                    width={210}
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
                    {/* 右：用户信息（固定宽度，不被挤） */}
                    <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center' }}>
                        <UserMenu />
                    </div>
                </Header>

                <Content style={{ flex: '1 1 0%', minHeight: 0, overflow: 'hidden', padding: 0, background: '#fff' }}>
                    <NoticeBarTW />
                    <MultiTabs />
                    {/* <UseDropClosedTabsBridge /> */}
                    <div id="content-scroll" style={{ height: '100%', minHeight: 0, overflow: 'auto', padding: 24, boxSizing: 'border-box' }}>
                        <Outlet />
                        {/* <KeepAliveOutlet includeKeys={includeKeys} /> */}
                        {/* <KeepAliveOutletRA /> */}
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center' }}>
                    © {new Date().getFullYear()} CXD
                </Footer>
            </Layout>
        </Layout>
    )
}
