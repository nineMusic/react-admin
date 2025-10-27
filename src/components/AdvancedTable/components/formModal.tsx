// components/OperateModal.tsx
import { Modal } from 'antd';
import React from 'react';
import type { SearchTableOperateItem } from '#/utils';
import { makeDraggableModalProps } from '~/components/draggable/makeDraggableModal';

interface OperateModalProps<T = any> {
    visible: boolean;
    onCancel: () => void;
    currentOperate: SearchTableOperateItem | null;
    currentRecord?: T;
    onOkSubmit: (data: any) => Promise<any>;
    loading?: boolean;
}

const OperateModal: React.FC<OperateModalProps> = ({ visible, onCancel, currentOperate, onOkSubmit, loading, currentRecord }) => {
    if (!currentOperate?.component) return null;

    const Component = currentOperate.component;
    const modalTitle = currentOperate.modalProps?.title || currentOperate.name;

    return (
        <Modal
            open={visible}
            onCancel={onCancel}
            footer={null}
            // ✅ 新写法
            destroyOnHidden={currentOperate.modalProps?.destroyOnClose
                ?? true}
            width={currentOperate.modalProps?.width || 800}
            maskClosable={false}
            {
            ...makeDraggableModalProps({
                removeContentPaddingTop: true,
                handle: '.my-custom-handle'
            })
            }
            title={
                <div className="text-xl my-custom-handle">{modalTitle}</div>
            }
        >
            <div className="rounded max-h-[70vh] overflow-y-auto -mr-3 flex flex-col items-center gap-y-2">
                <Component
                    onSubmit={onOkSubmit}
                    onCancel={onCancel}
                    loading={loading}
                    initialValues={currentRecord}
                    info={currentOperate}
                />
            </div>
        </Modal>
    );
};

export default OperateModal;
