// Normalized view of the minimal customer-order slice — adapted once in
// lib/api/customer-orders.ts.

export interface CreateCustomerOrderFromOfferVM {
  orderId: string;
  orderNumber: string;
  status: string;
}

export interface PayCustomerOrderVM {
  orderId: string;
  orderNumber: string;
  clientSecret: string;
  publishableKey: string;
}

/** A cart order just created — payment (Stripe PaymentIntent or COD code) is a separate step. */
export interface CreatedCartOrderVM {
  orderId: string;
  orderNumber: string;
  paymentMethod: "stripe" | "cod";
  /** COD only: ISO date the emailed code stops working. */
  codExpiresAt: string | null;
}

/** Final checkout result handed to the UI — shape depends on the chosen payment method. */
export type CheckoutCartVM =
  | {
      orderId: string;
      orderNumber: string;
      paymentMethod: "stripe";
      clientSecret: string;
      publishableKey: string;
    }
  | {
      orderId: string;
      orderNumber: string;
      paymentMethod: "cod";
      /** ISO date — the emailed code stops working after this. */
      codExpiresAt: string | null;
    }
  | {
      /** The requested coupon no longer fits (400 COUPON_*): show the message and re-quote. */
      paymentMethod: null;
      couponErrorMessage: string;
    };

export interface CustomerOrderLineVM {
  variantId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface CustomerOrderVM {
  id: string;
  orderNumber: string;
  status: string;
  items: CustomerOrderLineVM[];
  totalAmount: number;
  paymentStatus: string | null;
  /** "stripe" | "cod" | null — drives whether the order page shows the code form. */
  paymentMethod: string | null;
  codExpiresAt: string | null;
  createdAt: string;
}
