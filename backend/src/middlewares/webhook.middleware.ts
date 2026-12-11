import { createHmac, timingSafeEqual } from "node:crypto";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

export function verifyWebhook(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const secret = process.env.WEBHOOK_SECRET;

  if (!secret) {
    res.status(500).json({
      success: false,
      message: "Webhook secret is not configured",
    });
    return;
  }

  const signature = req.header("x-webhook-signature");

  if (
    !signature ||
    !/^[a-fA-F0-9]{64}$/.test(signature) ||
    !Buffer.isBuffer(req.body)
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid webhook signature",
    });
    return;
  }

  const expectedSignature = createHmac("sha256", secret)
    .update(req.body)
    .digest();

  const receivedSignature = Buffer.from(signature, "hex");

  if (
    expectedSignature.length !== receivedSignature.length ||
    !timingSafeEqual(
      expectedSignature,
      receivedSignature
    )
  ) {
    res.status(401).json({
      success: false,
      message: "Invalid webhook signature",
    });
    return;
  }

  try {
    req.body = JSON.parse(req.body.toString("utf8"));
  } catch {
    res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
    return;
  }

  next();
}