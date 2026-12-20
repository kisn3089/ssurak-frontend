"use client";

import { getHttpErrorMessage } from "@ssurak/api/core/axios/httpError";
import { toast } from "@ssurak/ui/components/sonner";
import {
  DeleteTableParams,
  Mutation,
  TableAction,
  TableActionsContext,
  ToggleTableActivateParams,
} from "./useTableActionsContext";
import { activatePrefix } from "./activate-badge.const";

export const tableActionToastId = {
  activate: (prefix: string, publicId: string) =>
    `${prefix}-activate-${publicId}`,
  delete: (prefix: string, publicId: string) => `${prefix}-delete-${publicId}`,
  restore: (prefix: string, publicId: string) =>
    `${prefix}-restore-${publicId}`,
};

const promiseToastTile = {
  loading: (name: string, prefix: string, isActive: boolean) =>
    `${name} ${prefix} ${activatePrefix(isActive)}활성화 중...`,
  success: (name: string, prefix: string, isActive: boolean) =>
    `${name} ${prefix} ${activatePrefix(isActive)}활성화되었습니다.`,
  error: (name: string, prefix: string, isActive: boolean) =>
    `${name} ${prefix} ${activatePrefix(isActive)}활성화에 실패했습니다.`,
};

type TableActionsProviderProps = {
  children: React.ReactNode;
  mutation: Mutation;
  toastPrefix: string;
};

export default function TableActionsProvider({
  children,
  mutation,
  toastPrefix,
}: TableActionsProviderProps) {
  const { updateActivate, deleteAction } = mutation;

  const toggleActivateOnBackground = async ({
    isActive,
    name,
    publicId,
  }: ToggleTableActivateParams) => {
    const updateTablePromise = updateActivate(publicId, !isActive);

    toast.promise(updateTablePromise, {
      id: tableActionToastId.activate(toastPrefix, publicId),
      loading: promiseToastTile.loading(name, toastPrefix, isActive),
      success: promiseToastTile.success(name, toastPrefix, isActive),
      // 실패 사유는 서버 메시지가 설명한다(예: "주문 내역이 남아 있는 테이블은 삭제할 수 없습니다.").
      error: (error: unknown) => ({
        message: promiseToastTile.error(name, toastPrefix, isActive),
        description: getHttpErrorMessage(error),
        duration: Infinity,
        closeButton: true,
        action: {
          label: "재시도",
          onClick: () =>
            toggleActivateOnBackground({ isActive, name, publicId }),
        },
      }),
      position: "top-center",
    });
  };

  const deleteTableOnBackground = async ({
    name,
    publicId,
  }: DeleteTableParams) => {
    const deleteTablePromise = deleteAction(publicId);

    toast.promise(deleteTablePromise, {
      id: tableActionToastId.delete(toastPrefix, publicId),
      loading: `${name} ${toastPrefix} 삭제 중...`,
      success: `${name} ${toastPrefix} 삭제되었습니다.`,
      error: (error: unknown) => ({
        message: `${name} ${toastPrefix} 삭제에 실패했습니다.`,
        description: getHttpErrorMessage(error),
        duration: Infinity,
        closeButton: true,
        action: {
          label: "재시도",
          onClick: () => deleteTableOnBackground({ name, publicId }),
        },
      }),
      position: "top-center",
    });
  };

  const tableActions: TableAction = {
    toggleActivateOnBackground,
    deleteTableOnBackground,
  };

  return (
    <TableActionsContext.Provider value={tableActions}>
      {children}
    </TableActionsContext.Provider>
  );
}
