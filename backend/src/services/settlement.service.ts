import type {
  Transaction,
  SettlementSummary,
} from "../types/payment.types.js";

const MAX_FEE_PAISE = 50000;

export function summarizeSettlement(
  transactions: Transaction[]
): SettlementSummary {
  let totalGrossPaise = 0;
  let totalFeePaise = 0;

  const failedTransactionIds: string[] = [];

  for (const transaction of transactions) {
    if (transaction.status === "SUCCESS") {
      totalGrossPaise += transaction.amountInPaise;

      totalFeePaise += Math.min(
        transaction.feeInPaise,
        MAX_FEE_PAISE
      );

      if (
        !Number.isSafeInteger(totalGrossPaise) ||
        !Number.isSafeInteger(totalFeePaise)
      ) {
        throw new Error("Settlement exceeds safe integer range");
      }
    }

    if (transaction.status === "FAILED") {
      failedTransactionIds.push(transaction.id);
    }
  }

  return {
    totalGrossPaise,
    totalFeePaise,
    netSettlementPaise: totalGrossPaise - totalFeePaise,
    failedTransactionIds,
  };
}