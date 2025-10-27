import { Helmet } from 'react-helmet-async'
import Logo from '~/assets/images/logo.png'
import { MotionLazy } from '~/components/animate/motion-lazy'
import Toast from '~/components/toast'
import Router from '~/router'
import { Watermark } from 'antd'
import MenuCountersSyncer from './layouts/components/MenuCountersSyncer'
import FloatingSnippets from '~/components/tools/snippets/FloatingSnippets';

export default function App() {
  const account = 'cxd-admin'
  return (
    <MotionLazy>
      <Helmet>
        <title>cxd</title>
        <link rel="icon" href={Logo} />
      </Helmet>
      <MenuCountersSyncer />
      <Toast />
      <Router />
      <FloatingSnippets />
      {/* <Watermark content={account} font={{
        color: 'rgba(0, 0, 0, 0.05)',
      }}
        style={{ height: '100%' }}  // 关键
      >
        <Router />
      </Watermark> */}
    </MotionLazy>
  )
}
