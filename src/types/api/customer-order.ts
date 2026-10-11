// Minimal slice of the customer-order endpoints needed to complete an
// offer→order purchase (GUIA-INTEGRACAO-COMPRA.md §2 passo 3/4, "Variante:
// checkout a partir de oferta aceita"). NOT the full orders module (no
// history list, tracking, or cancellation here — see the plan's explicit
// out-of-scope note).

// POST /customers/orders/from-offer response, paymentMethod: "stripe" branch
// — order created WITHOUT payment yet (guide: "sem campo `payment`").
export interface CreateCustomerOrderFromOfferResponseApi {
  id: string;
  orderNumber: string;
  status: string;
}

export interface CustomerOrderPaymentApi {
  id: string;
  orderId: string;
  method: string;
  status: string;
  amount: number;
  currency: string;
  clientSecret: string;
  publishableKey: string;
}

// POST /customers/orders/:id/payment response
export interface PayCustomerOrderResponseApi {
  order: { id: string; orderNumber: string; status: string };
  payment: CustomerOrderPaymentApi;
  created: boolean;
}

// POST /customers/orders response (cart checkout). With paymentMethod "cod" the
// response carries `payment` (awaiting_confirmation + code expiry); with "stripe"
// it's omitted and the caller must create the PaymentIntent next.
export interface CreateCustomerCartOrderResponseApi {
  id: string;
  orderNumber: string;
  status: string;
  payment?: {
    id: string;
    status: string;
    method: string;
    confirmationCodeExpiresAt: string | null;
  };
}

// POST /customers/orders/:id/payment/resend-code response
export interface ResendCodResponseApi {
  success: boolean;
  expiresAt: string;
}

export interface CustomerOrderItemApi {
  variantId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

// GET /customers/orders/:id — money as decimal strings on the wire, same
// convention as order.ts.
export interface CustomerOrderApi {
  id: string;
  orderNumber: string;
  status: string;
  items: CustomerOrderItemApi[];
  /** Detail endpoint sends `total` (number); older shapes sent `totalAmount` (string). */
  totalAmount?: string;
  total?: number;
  payment: { status: string; method: string; confirmationCodeExpiresAt?: string | null } | null;
  createdAt: string;
}
