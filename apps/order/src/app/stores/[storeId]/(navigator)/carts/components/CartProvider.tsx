"use client";

import { createContext, useContext } from "react";
import useSuspenseWithSession from "@ssurak/api/hooks/useSuspenseWithSession";
import { useCartMutations } from "@ssurak/api/core/cart/useCart.mutate";
import { CreateOrderRequest } from "@ssurak/api/core/order/order/httpOrder";
import type { Cart, CartItem } from "@ssurak/api/types/cart/cart.interface";
import useOrderByCustomer from "@ssurak/api/core/order/order/useOrderByCustomer.mutate";
import { OrderWithItemsResponse } from "@ssurak/api/types/order/order.interface";
import { UseMutationResult } from "@tanstack/react-query";
import { toast, toastByLevel } from "@ssurak/ui/components/sonner";
import { useParams, useRouter } from "next/navigation";
import {
  getHttpErrorMessage,
  hasHttpErrorCode,
} from "@ssurak/api/core/axios/httpError";

type CartState = {
  menus: CartItem[];
  createOrderMutate: UseMutationResult<
    OrderWithItemsResponse,
    Error,
    CreateOrderRequest,
    unknown
  >;
};

type CartActions = {
  changeQuantity: (cartItemId: string, newQuantity: number) => Promise<void>;
  removeMenu: (menuId: string) => Promise<void>;
  createOrderRequest: () => Promise<void>;
};

type CartMeta = {
  totalPrice: number;
};

type CartContextValue = {
  state: CartState;
  actions: CartActions;
  meta: CartMeta;
};

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

export default function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { storeId } = useParams<{ storeId: string }>();
  const router = useRouter();
  const { data: cart } = useSuspenseWithSession<Cart>(
    "/carts/v1/sessions/carts"
  );

  const cartMutate = useCartMutations();
  const createOrderMutate = useOrderByCustomer().createOrderByCustomer;

  const changeQuantity = async (cartItemId: string, newQuantity: number) => {
    try {
      const { notice } = await cartMutate.update.mutateAsync({
        cartItemId,
        payload: { quantity: newQuantity },
      });
      if (notice) {
        toastByLevel(notice.level, notice.message.customer);
      }
    } catch (error: unknown) {
      toast.error(getHttpErrorMessage(error, "수량 변경에 실패했습니다."));
    }
  };

  const createOrderRequest = async () => {
    try {
      await createOrderMutate.mutateAsync({});
      toast.success("주문이 완료되었습니다 🎉");
      router.push(`/stores/${storeId}`);
    } catch (error: unknown) {
      if (hasHttpErrorCode(error, "CART_IS_EMPTY")) {
        // silent fail: 주문이 이미 완료된 경우 websocket notice를 통해 사용자에게 알려진다. 성공으로 간주
        router.push(`/stores/${storeId}`);
        return;
      }
      // 영업시간 외 주문(STORE_CLOSED), 품절 옵션 등 거절 사유를 서버 문장으로 알려준다.
      toast.error(getHttpErrorMessage(error, "주문 생성에 실패했습니다."));
      throw error;
    }
  };

  const totalPrice = cart.menus.reduce((acc, menu) => {
    const quantity = menu.quantity;
    return acc + menu.unitPrice * quantity;
  }, 0);

  const removeMenu = async (menuId: string) => {
    try {
      await cartMutate.remove.mutateAsync(menuId);
    } catch (error: unknown) {
      toast.error(getHttpErrorMessage(error, "메뉴 삭제에 실패했습니다."));
    }
  };

  return (
    <CartContext.Provider
      value={{
        state: {
          menus: cart.menus,
          createOrderMutate,
        },
        actions: {
          changeQuantity,
          removeMenu,
          createOrderRequest,
        },
        meta: { totalPrice },
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
