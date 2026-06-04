import React, { createContext, useContext, useState, useCallback } from "react";
import type { CartLine, Product } from "@superapp/types";

// سياق السلة — حالة مشتركة عبر شاشات تطبيق العميل
interface CartCtx {
  lines: CartLine[];
  merchantId?: string;
  add: (product: Product) => void;
  remove: (productId: string) => void;
  clear: () => void;
  subtotal: number;
  count: number;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [merchantId, setMerchantId] = useState<string | undefined>();

  const add = useCallback(
    (product: Product) => {
      setLines((prev) => {
        // سلة واحدة لكل مزود — تُفرّغ عند التبديل
        const reset = merchantId && merchantId !== product.merchantId;
        const base = reset ? [] : prev;
        setMerchantId(product.merchantId);
        const existing = base.find((l) => l.productId === product.id);
        if (existing) {
          return base.map((l) =>
            l.productId === product.id ? { ...l, quantity: l.quantity + 1 } : l,
          );
        }
        return [
          ...base,
          { productId: product.id, title: product.title, price: product.price, quantity: 1 },
        ];
      });
    },
    [merchantId],
  );

  const remove = useCallback((productId: string) => {
    setLines((prev) =>
      prev
        .map((l) => (l.productId === productId ? { ...l, quantity: l.quantity - 1 } : l))
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setMerchantId(undefined);
  }, []);

  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const count = lines.reduce((s, l) => s + l.quantity, 0);

  return (
    <Ctx.Provider value={{ lines, merchantId, add, remove, clear, subtotal, count }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}
