// src/router/KeepAliveLeaf.tsx
import { KeepAlive } from 'react-activation'
import type { PropsWithChildren } from 'react'

export default function KeepAliveLeaf(
    { name, children }: PropsWithChildren<{ name: string }>
) {
    return <KeepAlive name={name}>{children}</KeepAlive>
}
