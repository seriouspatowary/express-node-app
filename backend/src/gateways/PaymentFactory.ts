import { BasePaymentGateway } from "./BasePaymentGateway.js";
import { RazorpayGateway } from "./RazorpayGateway.js";
import { StripeGateway } from "./StripeGateway.js";
import type { PaymentProvider } from "../types/payment.types.js";

export class PaymentFactory {
  static getGateway(
    provider: PaymentProvider
  ): BasePaymentGateway {
    switch (provider) {
      case "razorpay":
        return new RazorpayGateway();

      case "stripe":
        return new StripeGateway();

      default:
        throw new Error("Unsupported payment provider");
    }
  }
}