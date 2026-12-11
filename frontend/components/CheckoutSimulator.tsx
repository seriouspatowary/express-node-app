"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Provider = "razorpay" | "stripe";

type PaymentStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED";

interface Transaction {
  id: string;
  provider: Provider;
  amountInPaise: number;
  feeInPaise: number;
  status: PaymentStatus;
}

interface Settlement {
  totalGrossPaise: number;
  totalFeePaise: number;
  netSettlementPaise: number;
  failedTransactionIds: string[];
}

interface PaymentsResponse {
  success: boolean;
  data: Transaction[];
  settlement: Settlement;
  message?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

const initialSettlement: Settlement = {
  totalGrossPaise: 0,
  totalFeePaise: 0,
  netSettlementPaise: 0,
  failedTransactionIds: [],
};

function formatCurrency(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

function rupeesToPaise(value: string): number {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new Error(
      "Enter a valid amount with up to two decimal places"
    );
  }

  const [rupees, fraction = ""] = value.split(".");

  const paise =
    BigInt(rupees) * 100n +
    BigInt(fraction.padEnd(2, "0"));

  if (
    paise <= 0n ||
    paise > BigInt(Number.MAX_SAFE_INTEGER)
  ) {
    throw new Error("Invalid payment amount");
  }

  return Number(paise);
}

export default function CheckoutSimulator() {
  const [amount, setAmount] = useState("");
  const [provider, setProvider] =
    useState<Provider>("razorpay");

  const [idempotencyKey, setIdempotencyKey] =
    useState("");

  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [settlement, setSettlement] =
    useState<Settlement>(initialSettlement);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<"ALL" | PaymentStatus>("ALL");

  async function fetchPayments() {
    try {
      setFetching(true);

      const response = await fetch(
        `${API_URL}/api/payments`,
        { cache: "no-store" }
      );

      const result: PaymentsResponse =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch payments"
        );
      }

      setTransactions(result.data);
      setSettlement(result.settlement);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setFetching(false);
    }
  }

  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
    void fetchPayments();
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const amountInPaise = rupeesToPaise(amount);

      const response = await fetch(
        `${API_URL}/api/payments/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amountInPaise,
            provider,
            idempotencyKey,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Payment creation failed"
        );
      }

      setSuccess(result.message);
      setAmount("");

      // Generate a new key only after a successful request.
      setIdempotencyKey(crypto.randomUUID());

      await fetchPayments();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Payment creation failed"
      );
    } finally {
      setLoading(false);
    }
  }

  async function simulateSuccess(orderId: string) {
    setUpdatingId(orderId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "/api/simulate-success",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ orderId }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Payment update failed"
        );
      }

      setSuccess("Payment completed successfully");

      await fetchPayments();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredTransactions =
    statusFilter === "ALL"
      ? transactions
      : transactions.filter(
          (item) => item.status === statusFilter
        );

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">

        <header>
          <h1 className="text-3xl font-bold">
            Payment Dashboard
          </h1>

          <p className="mt-1 text-slate-500">
            Fintech Payment & Settlement Simulator
          </p>
        </header>

        {/* Settlement Cards */}

        <div className="grid gap-4 md:grid-cols-3">

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Gross
            </p>
            <h2 className="mt-2 text-2xl font-bold">
              {formatCurrency(settlement.totalGrossPaise)}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Fees
            </p>
            <h2 className="mt-2 text-2xl font-bold text-orange-600">
              {formatCurrency(settlement.totalFeePaise)}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Net Settlement
            </p>
            <h2 className="mt-2 text-2xl font-bold text-green-600">
              {formatCurrency(settlement.netSettlementPaise)}
            </h2>
          </div>

        </div>

        {/* Checkout Form */}

        <section className="rounded-xl bg-white p-6 shadow-sm">

          <h2 className="mb-5 text-xl font-semibold">
            Create Payment
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-2"
          >
            <div>
              <label className="mb-2 block text-sm font-medium">
                Amount (₹)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) =>
                  setAmount(event.target.value)
                }
                placeholder="Enter amount"
                disabled={loading}
                required
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Payment Provider
              </label>

              <select
                value={provider}
                disabled={loading}
                onChange={(event) =>
                  setProvider(
                    event.target.value === "stripe"
                      ? "stripe"
                      : "razorpay"
                  )
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="razorpay">
                  Razorpay
                </option>

                <option value="stripe">
                  Stripe
                </option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium">
                Idempotency Key
              </label>

              <input
                value={idempotencyKey}
                readOnly
                className="w-full rounded-lg bg-slate-100 p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !idempotencyKey}
              className="rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 md:col-span-2"
            >
              {loading
                ? "Creating Payment..."
                : "Create Payment"}
            </button>

          </form>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-red-600"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="mt-4 rounded-lg bg-green-50 p-3 text-green-600"
            >
              {success}
            </p>
          )}

        </section>

        {/* Transactions Table */}

        <section className="rounded-xl bg-white p-6 shadow-sm">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-xl font-semibold">
              Transactions
            </h2>

            <select
              value={statusFilter}
              onChange={(event) => {
                const value = event.target.value;

                if (
                  value === "ALL" ||
                  value === "PENDING" ||
                  value === "SUCCESS" ||
                  value === "FAILED"
                ) {
                  setStatusFilter(value);
                }
              }}
              className="rounded-lg border p-2"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="SUCCESS">Success</option>
              <option value="FAILED">Failed</option>
            </select>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full whitespace-nowrap text-left text-sm">

              <thead className="bg-slate-100">

                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Provider</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Fee</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>

              </thead>

              <tbody>

                {fetching ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center"
                    >
                      Loading transactions...
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-slate-500"
                    >
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100"
                    >

                      <td className="p-3" title={item.id}>
                        {item.id.slice(0, 8)}...
                      </td>

                      <td className="p-3 capitalize">
                        {item.provider}
                      </td>

                      <td className="p-3">
                        {formatCurrency(item.amountInPaise)}
                      </td>

                      <td className="p-3">
                        {formatCurrency(item.feeInPaise)}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.status === "SUCCESS"
                              ? "bg-green-100 text-green-700"
                              : item.status === "FAILED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="p-3">
                        {item.status === "PENDING" ? (
                          <button
                            onClick={() =>
                              simulateSuccess(item.id)
                            }
                            disabled={updatingId !== null}
                            className="rounded-lg bg-green-600 px-3 py-2 text-white disabled:opacity-50"
                          >
                            {updatingId === item.id
                              ? "Updating..."
                              : "Simulate Success"}
                          </button>
                        ) : (
                          <span className="text-slate-400">
                            Finalized
                          </span>
                        )}
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>

        </section>

      </div>
    </main>
  );
}