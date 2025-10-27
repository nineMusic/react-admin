import { useState } from 'react';
import type { SearchTableOperateItem } from '#/utils';

export function useOperateModal<T>() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentOperate, setCurrentOperate] = useState<SearchTableOperateItem | null>(null);
  const [currentRecord, setCurrentRecord] = useState<T | null>(null);

  const open = (operate: SearchTableOperateItem, record?: T) => {
    setCurrentOperate(operate);
    setCurrentRecord(record || null);
    setVisible(true);
  };

  const close = () => {
    setVisible(false);
  };

  const onOkSubmit = async (values: any, onSuccess?: () => void) => {
    if (!currentOperate?.onOk) return;
    try {
      setLoading(true);
      // 提交：行内操作带上 record，全局操作直接传 values
      const payload = currentRecord ? {
        data:currentRecord,
        form:values
       } : {
        form:values
      };
      const a = await currentOperate.onOk(payload);
      setVisible(false);
      onSuccess?.(); // ✅ 提交成功回调，例如刷新表格
    } finally {
      setLoading(false);
    }
  };

  return {
    visible,
    loading,
    currentOperate,
    currentRecord,
    open,
    close,
    onOkSubmit,
  };
}
