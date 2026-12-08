import "server-only";

type OrderLike = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: unknown;
  couponCode: string | null;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  totalPaise: number;
  createdAt: Date;
  items?: {
    productName: string;
    variantTitle: string;
    sku: string;
    quantity: number;
    unitPaise: number;
    discountPaise: number;
    taxPaise: number;
    lineTotalPaise: number;
  }[];
};

/** Order fields safe to return to the buyer or to staff. Internal identifiers and provider data are left out. */
export function orderView(o: OrderLike) {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    couponCode: o.couponCode,
    subtotalPaise: o.subtotalPaise,
    discountPaise: o.discountPaise,
    taxPaise: o.taxPaise,
    shippingPaise: o.shippingPaise,
    totalPaise: o.totalPaise,
    createdAt: o.createdAt,
    shippingAddress: o.shippingAddress,
    items: o.items?.map((i) => ({
      productName: i.productName,
      variantTitle: i.variantTitle,
      sku: i.sku,
      quantity: i.quantity,
      unitPaise: i.unitPaise,
      discountPaise: i.discountPaise,
      taxPaise: i.taxPaise,
      lineTotalPaise: i.lineTotalPaise,
    })),
  };
}
