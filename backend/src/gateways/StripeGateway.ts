import { BasePaymentGateway } from "./BasePaymentGateway.js";

export class StripeGateway extends BasePaymentGateway {
  calculateFee(amountInPaise: number): number {
    return Number(
      (BigInt(amountInPaise) * 29n + 500n) / 1000n
      + 300n
    );
  }
}