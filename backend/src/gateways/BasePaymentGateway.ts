export abstract class BasePaymentGateway {
  abstract calculateFee(amountInPaise: number): number;
}