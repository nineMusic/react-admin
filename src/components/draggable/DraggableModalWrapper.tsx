// components/DraggableModalWrapper.tsx
import React, { useRef, useState } from 'react';
import Draggable, { DraggableEventHandler } from 'react-draggable';

type Bounds = { left: number; right: number; top: number; bottom: number };

export interface DraggableModalWrapperProps {
    children: React.ReactNode;
    /** 拖拽把手选择器，默认使用 antd 头部 */
    handle?: string; // 比如 '.ant-modal-header' / '.drag-handle'
    /** 移动端禁用拖拽（推荐） */
    disabledOnMobile?: boolean;
}

export const DraggableModalWrapper: React.FC<DraggableModalWrapperProps> = ({
    children,
    handle = '.ant-modal-header',
    disabledOnMobile = true,
}) => {
    const nodeRef = useRef<HTMLDivElement>(null);
    const [bounds, setBounds] = useState<Bounds>({ left: 0, right: 0, top: 0, bottom: 0 });

    const onStart: DraggableEventHandler = (_e, ui) => {
        // 视口尺寸
        const { clientWidth, clientHeight } = document.documentElement;
        const rect = nodeRef.current?.getBoundingClientRect();
        if (!rect) return;

        // 计算四向可拖动边界，确保不出视口
        setBounds({
            left: -rect.left + ui.x,
            right: clientWidth - (rect.right - ui.x),
            top: -rect.top + ui.y,
            bottom: clientHeight - (rect.bottom - ui.y),
        });
    };

    const isMobile =
        disabledOnMobile &&
        (window.matchMedia?.('(pointer: coarse)').matches || document.documentElement.clientWidth < 768);

    return (
        <Draggable
            disabled={isMobile}
            nodeRef={nodeRef}
            handle={handle}
            bounds={bounds}
            onStart={onStart}
        >
            <div ref={nodeRef}>{children}</div>
        </Draggable>
    );
};
