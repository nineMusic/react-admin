// components/makeDraggableModal.tsx
import React from 'react';
import { DraggableModalWrapper } from './DraggableModalWrapper';

export type MakeDraggableOptions = {
    /** 是否去掉 content 顶部内边距，避免最上沿点不到 header */
    removeContentPaddingTop?: boolean; // 默认 true
    /** 自定义把手选择器（默认 '.ant-modal-header'） */
    handle?: string;
};

export function makeDraggableModalProps(opts: MakeDraggableOptions = {}) {
    const { removeContentPaddingTop = true, handle } = opts;

    return {
        styles: removeContentPaddingTop
            ? {
                content: { paddingTop: 0 },
                header: { cursor: 'move', padding: '8px 16px' },
                body: { padding: 16 },
            }
            : {
                header: { cursor: 'move' },
            },
        modalRender: (modal: React.ReactNode) => (
            <DraggableModalWrapper handle={handle}>{modal}</DraggableModalWrapper>
        ),
    };
}
