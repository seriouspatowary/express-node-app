export type PaymentProvider = "razorpay" | "stripe";

export type PaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED";

export interface Transaction {
  id: string;
  provider: PaymentProvider;
  amountInPaise: number;
  feeInPaise: number;
  status: PaymentStatus;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentInput {
  amountInPaise: number;
  provider: PaymentProvider;
  idempotencyKey: string;
}

export interface WebhookInput {
  orderId: string;
  status: "SUCCESS" | "FAILED";
}

export interface SettlementSummary {
  totalGrossPaise: number;
  totalFeePaise: number;
  netSettlementPaise: number;
  failedTransactionIds: string[];
}