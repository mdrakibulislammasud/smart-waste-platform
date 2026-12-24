
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import { useParams } from "next/navigation";
import { getApiBearerToken } from "@/lib/api-token";
import { authClient } from "@/lib/auth-client";
import { downloadPaymentReceiptPdf } from "@/lib/payment-receipt-pdf";

const API = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/+$/, "");

type Payment = {
  _id: string;
  amount: number;
  currency: string;
  provider: string;
  transactionId?: string;
  providerSessionId?: string;
  status: string;
  createdAt: string;
  verifiedAt?: string | null;
  gatewayResponse?: unknown;
};

type RequestInfo = {
  requestNumber: string;
  status: string;
  paymentStatus: string;
  fees?: {
    finalCollectionFee: number;
    currency: string;
  };
};

type ReceiptData = {
  receiptNumber: string;
  paymentDate: string;
  customerName: string;
  customerEmail: string;
  requestNumber: string;
  transactionId: string;
  gateway: string;
  method: string;
  amount: number;
  currency: string;
  status: string;
};

const money = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency || "BDT"}`;
  }
};

const dateTime = (date: string) =>
  new Date(date).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function getGatewayValue(
  response: unknown,
  key: "cardType" | "cardBrand" | "bankTransactionId",
): string {
  if (!response || typeof response !== "object") return "";

  const value = (response as Record<string, unknown>)[key];

  return typeof value === "string" ? value : "";
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-semibold text-slate-900">
        {value || "Not available"}
      </dd>
    </div>
  );
}

export default function PaymentDetailsPage() {
  const params = useParams<{ id: string }>();
  const { data: session } = authClient.useSession();

  const [item, setItem] = useState<Payment | null>(null);
  const [request, setRequest] = useState<RequestInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");

      const token = await getApiBearerToken();

      const response = await fetch(`${API}/payments/${params.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not load payment.");
      }

      setItem(data.item);
      setRequest(data.request ?? null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load payment.",
      );
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const state = new URLSearchParams(window.location.search).get(
      "checkout",
    );

    if (state === "success") {
      setMessage(
        "SSLCommerz returned a successful result. The server-side validation determines whether this payment is PAID.",
      );
    } else if (state === "pending") {
      setMessage(
        "Payment received by the gateway and is awaiting verification. Refresh this page shortly.",
      );
    } else if (state === "cancelled") {
      setMessage(
        "You cancelled the checkout. If SSLCommerz confirms cancellation, you can retry the payment.",
      );
    } else if (state === "failed") {
      setMessage(
        "The payment attempt failed. You can retry while the request remains unpaid.",
      );
    } else if (state === "verification_failed") {
      setMessage(
        "We could not verify the gateway response. Contact support if money was deducted.",
      );
    }

    if (state) void load();
  }, [load]);

  async function cancel() {
    setBusy(true);
    setError("");

    try {
      const token = await getApiBearerToken();

      const response = await fetch(
        `${API}/payments/${params.id}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not cancel payment.");
      }

      setMessage(data.message);
      await load();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not cancel payment.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setBusy(true);
    setError("");

    try {
      const token = await getApiBearerToken();

      const response = await fetch(
        `${API}/payments/${params.id}/verify`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not verify payment.");
      }

      setItem(data.item);
      setRequest(data.request ?? null);
      setMessage(
        data.message ?? "Payment status refreshed from SSLCommerz.",
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not verify payment.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl p-10 text-center text-slate-500">
        <Loader2 className="mx-auto animate-spin" />
        <p className="mt-3">Loading payment...</p>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="mx-auto max-w-3xl p-10">
        <p className="text-red-700">
          {error || "Payment not found."}
        </p>

        <Link
          href="/dashboard/payments"
          className="mt-4 inline-flex text-emerald-700"
        >
          Back to payments
        </Link>
      </main>
    );
  }

  const paymentMethod =
    getGatewayValue(item.gatewayResponse, "cardType") ||
    getGatewayValue(item.gatewayResponse, "cardBrand") ||
    item.provider;

  const receiptData: ReceiptData = {
    receiptNumber: item._id,
    paymentDate: dateTime(item.verifiedAt ?? item.createdAt),
    customerName: session?.user?.name ?? "Customer",
    customerEmail: session?.user?.email ?? "",
    requestNumber: request?.requestNumber ?? "",
    transactionId: item.transactionId ?? "",
    gateway: item.provider,
    method: paymentMethod,
    amount: item.amount,
    currency: item.currency,
    status: item.status,
  };

  async function downloadReceipt() {
    await downloadPaymentReceiptPdf(receiptData);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/dashboard/payments"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
      >
        <ArrowLeft size={16} />
        Payment history
      </Link>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              PAYMENT DETAILS
            </p>

            <h1 className="mt-2 break-words text-xl font-black text-slate-900 sm:text-2xl">
              {request?.requestNumber ?? "Collection payment"}
            </h1>

            <p className="mt-1 break-all text-xs text-slate-500 sm:text-sm">
              Transaction record · {item._id}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
              item.status === "PAID"
                ? "bg-emerald-100 text-emerald-800"
                : item.status === "PENDING"
                  ? "bg-amber-100 text-amber-800"
                  : item.status === "FAILED"
                    ? "bg-red-100 text-red-700"
                    : "bg-slate-100 text-slate-600"
            }`}
          >
            {item.status}
          </span>
        </div>

        {/* MESSAGES */}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
            {message}
          </div>
        )}

        {/* AMOUNT */}
        <div className="mt-7 rounded-2xl bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Payment amount</p>

          <p className="mt-1 text-3xl font-black text-slate-900">
            {money(item.amount, item.currency)}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Payment method: {paymentMethod} · Created{" "}
            {dateTime(item.createdAt)}
          </p>
        </div>

        {/* PAYMENT INFORMATION */}
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          <DetailItem
            label="Transaction ID"
            value={
              item.transactionId ||
              "Awaiting SSLCommerz confirmation"
            }
          />

          <DetailItem
            label="Verified at"
            value={
              item.verifiedAt
                ? new Date(item.verifiedAt).toLocaleString("en-BD")
                : "Not verified"
            }
          />

          <DetailItem
            label="Request status"
            value={request?.status ?? "—"}
          />

          <DetailItem
            label="Payment status"
            value={request?.paymentStatus ?? item.status}
          />
        </dl>

        {/* PENDING ACTIONS */}
        {item.status === "PENDING" && (
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void verify()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={16} />
              {busy ? "Checking gateway..." : "Verify with SSLCommerz"}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void cancel()}
              className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
            >
              {busy ? "Cancelling..." : "Cancel this attempt"}
            </button>
          </div>
        )}

        {/* PAID CONFIRMATION + RECEIPT ACTIONS */}
        {item.status === "PAID" && (
          <>
            <p className="mt-7 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              <CheckCircle2 size={18} className="shrink-0" />
              SSLCommerz verified this payment. Your collection request
              is marked PAID.
            </p>

            <div className="mt-5">
              <p className="mb-3 text-sm font-bold text-slate-800">
                Payment receipt
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {/* VIEW RECEIPT */}
                <button
                  type="button"
                  onClick={() => setShowReceipt(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-white px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <Eye size={17} />
                  View Payment Receipt
                </button>

                {/* DOWNLOAD RECEIPT */}
                <button
                  type="button"
                  onClick={downloadReceipt}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  <Download size={17} />
                  Download Receipt (PDF)
                </button>
              </div>
            </div>
          </>
        )}

        {/* COLLECTION REQUESTS */}
        <div className="mt-7 border-t border-slate-100 pt-5">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:text-emerald-900"
          >
            View collection requests
            <CreditCard size={15} />
          </Link>
        </div>
      </div>

      {/* RECEIPT PREVIEW MODAL */}
      {showReceipt && item.status === "PAID" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          {/* BACKDROP */}
          <button
            type="button"
            aria-label="Close receipt preview"
            onClick={() => setShowReceipt(false)}
            className="absolute inset-0 cursor-default bg-slate-950/60 backdrop-blur-sm"
          />

          {/* MODAL */}
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-title"
            className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
          >
            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                  EcoCollect
                </p>
                <h2
                  id="receipt-title"
                  className="mt-1 text-lg font-black text-slate-900"
                >
                  Payment Receipt
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowReceipt(false)}
                aria-label="Close"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            {/* RECEIPT CONTENT */}
            <div className="p-5 sm:p-7">
              {/* SUCCESS STATUS */}
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 size={27} />
                </div>

                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Payment successful
                </p>

                <p className="mt-2 text-3xl font-black text-slate-900">
                  {money(receiptData.amount, receiptData.currency)}
                </p>

                <span className="mt-3 inline-flex rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white">
                  PAID
                </span>
              </div>

              {/* RECEIPT NUMBER */}
              <div className="mt-6 rounded-xl border border-slate-200 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Receipt number
                </p>
                <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                  {receiptData.receiptNumber}
                </p>

                <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Payment date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {receiptData.paymentDate}
                  </p>
                </div>
              </div>

              {/* CUSTOMER INFORMATION */}
              <div className="mt-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-emerald-700">
                  Customer information
                </h3>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    label="Customer name"
                    value={receiptData.customerName}
                  />
                  <DetailItem
                    label="Email address"
                    value={receiptData.customerEmail}
                  />
                  <DetailItem
                    label="Request number"
                    value={receiptData.requestNumber}
                  />
                </dl>
              </div>

              {/* TRANSACTION DETAILS */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-xs font-black uppercase tracking-widest text-emerald-700">
                  Transaction details
                </h3>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    label="Transaction ID"
                    value={receiptData.transactionId}
                  />
                  <DetailItem
                    label="Payment gateway"
                    value={receiptData.gateway}
                  />
                  <DetailItem
                    label="Payment method"
                    value={receiptData.method}
                  />
                  <DetailItem
                    label="Payment status"
                    value={receiptData.status}
                  />

                  {getGatewayValue(
                    item.gatewayResponse,
                    "bankTransactionId",
                  ) && (
                    <DetailItem
                      label="Bank transaction ID"
                      value={getGatewayValue(
                        item.gatewayResponse,
                        "bankTransactionId",
                      )}
                    />
                  )}
                </dl>
              </div>

              {/* VERIFICATION NOTE */}
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-800">
                  Payment verification
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  This receipt confirms a payment marked as PAID after
                  server-side gateway verification.
                </p>
              </div>

              <p className="mt-5 text-center text-xs text-slate-400">
                Thank you for supporting responsible waste collection
                and recycling.
              </p>
            </div>

            {/* MODAL FOOTER ACTIONS */}
            <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-100 bg-white p-5 sm:flex-row sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={() => setShowReceipt(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={downloadReceipt}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                <Download size={17} />
                Download PDF
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
