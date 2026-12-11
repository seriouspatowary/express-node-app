import { randomUUID } from "node:crypto";
import { PaymentFactory } from "../gateways/PaymentFactory.js";
import { summarizeSettlement } from "./settlement.service.js";

import type {
  Transaction,
  CreatePaymentInput,
  PaymentStatus,
  WebhookInput,
} from "../types/payment.types.js";

const transactions = new Map<string, Transaction>();

const idempotencyStore = new Map<string, string>();

export function createPayment(input: CreatePaymentInput) {
  const existingOrderId = idempotencyStore.get(
    input.idempotencyKey
  );

  if (existingOrderId) {
    const existingOrder = transactions.get(existingOrderId);

    if (existingOrder) {
      return {
        isExisting: true,
        transaction: existingOrder,
      };
    }
  }

  const gateway = PaymentFactory.getGateway(input.provider);

  const feeInPaise = gateway.calculateFee(
    input.amountInPaise
  );

  const now = new Date().toISOString();

  const transaction: Transaction = {
    id: randomUUID(),
    amountInPaise: input.amountInPaise,
    provider: input.provider,
    idempotencyKey: input.idempotencyKey,
    feeInPaise,
    status: "PENDING",
    createdAt: now,
    updatedAt: now,
  };

  transactions.set(transaction.id, transaction);

  idempotencyStore.set(
    input.idempotencyKey,
    transaction.id
  );

  return {
    isExisting: false,
    transaction,
  };
}

export function updatePaymentStatus(input: WebhookInput) {
  const transaction = transactions.get(input.orderId);

  if (!transaction) {
    return {
      statusCode: 404,
      message: "Transaction not found",
    };
  }

  if (transaction.status !== "PENDING") {
    return {
      statusCode: 409,
      message: "Transaction is already finalized",
    };
  }

  transaction.status = input.status;
  transaction.updatedAt = new Date().toISOString();

  transactions.set(transaction.id, transaction);

  return {
    statusCode: 200,
    message: "Transaction updated successfully",
    transaction,
  };
}

export function getPayments(status?: PaymentStatus) {
  let result = Array.from(transactions.values());

  if (status) {
    result = result.filter(
      (transaction) => transaction.status === status
    );
  }

  return {
    transactions: result,
    settlement: summarizeSettlement(result),
  };
}