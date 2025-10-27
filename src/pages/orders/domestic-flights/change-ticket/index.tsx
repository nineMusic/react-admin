import { useEffect } from "react"

export default function ChangeTicket() {
    useEffect(() => {
        console.log('[ChangeTicket] MOUNT')
        return () => console.log('[ChangeTicket] UNMOUNT')
    }, [])

    return <div>国内机票改签订单页面</div>
}