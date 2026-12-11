import { BasePaymentGateway } from "./BasePaymentGateway.js";

export class RazorpayGateway extends BasePaymentGateway {
  calculateFee(amountInPaise: number): number {
    return Number(
      (BigInt(amountInPaise) * 2n + 50n) / 100n
    );
  }
}