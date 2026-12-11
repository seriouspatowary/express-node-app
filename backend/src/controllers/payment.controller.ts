import type { Request, Response } from "express";

import {
  createPayment,
  updatePaymentStatus,
  getPayments,
} from "../services/payment.service.js";

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function createPaymentController(
  req: Request,
  res: Response
): void {
  const body: unknown = req.body;

  if (!isObject(body)) {
    res.status(400).json({
      success: false,
      message: "Invalid request body",
    });
    return;
  }

  const {
    amountInPaise,
    provider,
    idempotencyKey,
  } = body;

  if (
    typeof amountInPaise !== "number" ||
    !Number.isSafeInteger(amountInPaise) ||
    amountInPaise <= 0
  ) {
    res.status(400).json({
      success: false,
      message: "Amount must be a positive integer in paise",
    });
    return;
  }

  if (provider !== "razorpay" && provider !== "stripe") {
    res.status(400).json({
      success: false,
      message: "Invalid payment provider",
    });
    return;
  }

  if (
    typeof idempotencyKey !== "string" ||
    !idempotencyKey.trim()
  ) {
    res.status(400).json({
      success: false,
      message: "Idempotency key is required",
    });
    return;
  }

  const result = createPayment({
    amountInPaise,
    provider,
    idempotencyKey: idempotencyKey.trim(),
  });

  res.status(result.isExisting ? 200 : 201).json({
    success: true,
    message: result.isExisting
      ? "Existing payment returned"
      : "Payment created successfully",
    data: result.transaction,
  });
}

export function webhookController(
  req: Request,
  res: Response
): void {
  const body: unknown = req.body;

  if (!isObject(body)) {
    res.status(400).json({
      success: false,
      message: "Invalid request body",
    });
    return;
  }

  const { orderId, status } = body;

  if (
    typeof orderId !== "string" ||
    !orderId.trim() ||
    (status !== "SUCCESS" && status !== "FAILED")
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid orderId or status",
    });
    return;
  }

  const result = updatePaymentStatus({
    orderId,
    status,
  });

  res.status(result.statusCode).json({
    success: result.statusCode === 200,
    message: result.message,
    data: result.transaction,
  });
}

export function getPaymentsController(
  req: Request,
  res: Response
): void {
  const { status } = req.query;

  if (
    status !== undefined &&
    status !== "PENDING" &&
    status !== "SUCCESS" &&
    status !== "FAILED"
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid payment status",
    });
    return;
  }

  const result = getPayments(status);

  res.status(200).json({
    success: true,
    data: result.transactions,
    settlement: result.settlement,
  });
}