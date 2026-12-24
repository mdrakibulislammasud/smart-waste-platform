
"use client";

import { useScrollToHash } from "@/hooks/use-scroll-to-hash";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  UserRound,
  XCircle,
  CreditCard,
} from "lucide-react";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");

type Timeline = {
  status: string;
  note?: string;
  changedAt: string;
  changedBy?: {
    name?: string;
    role?: string;
  };
};

type Detail = {
  _id: string;
  requestNumber: string;
  status: string;
  paymentStatus: string;
  items: Array<{
    categorySnapshotName: string;
    estimatedWeight: number;
    actualWeight?: number | null;
    recyclableWeight?: number;
    nonRecyclableWeight?: number;
    processingStatus?: string;
    processingNotes?: string;
    recyclingCenter?: {
      name?: string;
      address?: string;
    } | string | null;
    unitPrice: number;
    wasteImage?: string;
    description?: string;
  }>;
  area?: {
    name: string;
    cityOrDistrict: string;
  };
  pickupAddress: string;
  additionalInstructions?: string;
  schedule: {
    preferredDate: string;
    preferredTimeSlot: string;
    confirmedDate?: string | null;
    confirmedTimeSlot?: string;
    collectedAt?: string | null;
  };
  fees: {
    estimatedCollectionFee: number;
    finalCollectionFee?: number | null;
    currency: string;
  };
  operator?: {
    name?: string;
    email?: string;
    phone?: string;
  } | null;
  timeline: Timeline[];
  collectionNotes?: string;
  rejectionReason?: string;
};

const cancellable = ["REQUESTED", "APPROVED", "SCHEDULED"];

const money = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(value);

const label = (value: string) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const statusClass: Record<string, string> = {
  REQUESTED: "bg-blue-50 text-blue-700",
  APPROVED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
  SCHEDULED: "bg-violet-50 text-violet-700",
  COLLECTED: "bg-cyan-50 text-cyan-700",
  AWAITING_PAYMENT: "bg-amber-50 text-amber-800",

  PAID: "bg-green-100 text-green-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-slate-100 text-slate-600",
};

export function RequestDetails({ requestId }: { requestId: string }) {
  const [item, setItem] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  useScrollToHash(!loading && !!item);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const currentStatus = item?.status;

  const load = useCallback(async () => {
    try {
      const token = await getApiBearerToken();

      const response = await fetch(`${API}/requests/${requestId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not load this request.");
      }

      setItem(data.item);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not load request details."
      );
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    void load();
  }, [load]);

  // Keep an open request detail synchronized with the Operator dashboard.
  // Poll only while the request is in progress.
  useEffect(() => {
    if (
      !currentStatus ||
      [
        "AWAITING_PAYMENT",
        "PAID",
        "COMPLETED",
        "REJECTED",
        "CANCELLED",
      ].includes(currentStatus)
    ) {
      return;
    }

    const timer = window.setInterval(async () => {
      try {
        const token = await getApiBearerToken();

        const response = await fetch(`${API}/requests/${requestId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok && data.item) {
          setItem(data.item);
        }
      } catch {
        // Keep the last confirmed request state; the next poll can recover.
      }
    }, 7000);

    return () => window.clearInterval(timer);
  }, [currentStatus, requestId]);

  async function startPayment() {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const token = await getApiBearerToken();

      const response = await fetch(
        `${API}/payments/checkout/${requestId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not start checkout.");
      }

      if (!data.checkoutUrl) {
        throw new Error("Checkout URL was not returned.");
      }

      window.location.assign(data.checkoutUrl);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not start payment."
      );
      setBusy(false);
    }
  }

  async function cancelRequest() {
    if (
      !window.confirm(
        "Cancel this pickup request? This action cannot be undone."
      )
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const token = await getApiBearerToken();

      const response = await fetch(
        `${API}/requests/${requestId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not cancel request.");
      }

      setItem(data.item);
      setMessage(data.message);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not cancel request."
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">
        <Loader2 className="mx-auto mb-2 animate-spin" />
        Loading request…
      </div>
    );
  }

  if (!item) {
    return (
      <div className="rounded-2xl border bg-white p-8">
        <p className="text-red-700">{error || "Request not found."}</p>

        <Link
          href="/dashboard/requests"
          className="mt-4 inline-flex text-sm font-semibold text-emerald-700"
        >
          Back to requests
        </Link>
      </div>
    );
  }

  const timeline = [...(item.timeline ?? [])].sort(
    (a, b) =>
      new Date(a.changedAt).getTime() - new Date(b.changedAt).getTime()
  );

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft size={16} />
        All requests
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            REQUEST DETAILS
          </p>

          <h1 className="mt-2 font-mono text-2xl font-bold text-slate-900 sm:text-3xl">
            {item.requestNumber}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Submitted{" "}
            {new Date(
              timeline[0]?.changedAt ?? Date.now()
            ).toLocaleString("en-BD", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-sm font-bold ${
            statusClass[item.status] ?? "bg-slate-100 text-slate-700"
          }`}
        >
          {label(item.status)}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="mt-7 grid gap-5 lg:grid-cols-[1.35fr_.85fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Waste summary</h2>

            <div className="mt-4 divide-y">
              {item.items.map((waste, index) => (
                <div
                  key={`${waste.categorySnapshotName}-${index}`}
                  className="flex flex-wrap justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {waste.categorySnapshotName}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Estimated: {waste.estimatedWeight} kg · Unit price:{" "}
                      {money(waste.unitPrice)} / kg
                    </p>

                    {waste.actualWeight != null && (
                      <p className="mt-1 text-sm text-slate-600">
                        Actual collected: {waste.actualWeight} kg
                      </p>
                    )}

                    {item.paymentStatus === "PAID" &&
                      waste.processingStatus && (
                        <div className="mt-2 rounded-lg bg-emerald-50/70 p-3 text-xs text-slate-700">
                          <p className="font-semibold text-emerald-800">
                            Recycling · {waste.processingStatus}
                          </p>

                          <p className="mt-1">
                            Recyclable: {waste.recyclableWeight ?? 0} kg ·
                            Non-recyclable: {waste.nonRecyclableWeight ?? 0} kg
                          </p>

                          {waste.recyclingCenter &&
                            typeof waste.recyclingCenter === "object" && (
                              <p className="mt-1">
                                Center: {waste.recyclingCenter.name}
                                {waste.recyclingCenter.address
                                  ? ` · ${waste.recyclingCenter.address}`
                                  : ""}
                              </p>
                            )}

                          {waste.processingNotes && (
                            <p className="mt-1">
                              Notes: {waste.processingNotes}
                            </p>
                          )}
                        </div>
                      )}

                    {waste.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {waste.description}
                      </p>
                    )}

                    {waste.wasteImage && (
                      <a
                        href={waste.wasteImage}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-xs font-semibold text-emerald-700"
                      >
                        View uploaded photo ↗
                      </a>
                    )}
                  </div>

                  <p className="font-bold text-slate-900">
                    {money(waste.unitPrice * waste.estimatedWeight)}
                  </p>
                </div>
              ))}
            </div>

            {item.items.some((w) => w.actualWeight != null) && (
              <div className="mt-4 flex justify-between border-t pt-4">
                <span className="font-semibold text-slate-700">
                  Actual collected weight
                </span>
                <span className="font-bold text-slate-900">
                  {item.items.reduce((sum, w) => sum + Number(w.actualWeight ?? 0), 0).toFixed(2)} kg
                </span>
              </div>
            )}

            <div className="mt-3 flex justify-between border-t pt-4">
              <span className="font-semibold text-slate-700">
                Estimated collection fee
              </span>

              <span className="text-lg font-bold text-emerald-800">
                {money(item.fees.estimatedCollectionFee)}
              </span>
            </div>

            {item.fees.finalCollectionFee != null && (
              <div className="mt-2 flex justify-between">
                <span className="text-sm text-slate-600">
                  Final collection fee
                </span>

                <span className="font-bold text-slate-900">
                  {money(item.fees.finalCollectionFee)}
                </span>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <MapPin size={18} className="text-emerald-700" />
              Pickup information
            </h2>

            <p className="mt-4 font-semibold text-slate-900">
              {item.area?.name ?? "Service area"}
              {item.area?.cityOrDistrict
                ? `, ${item.area.cityOrDistrict}`
                : ""}
            </p>

            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
              {item.pickupAddress}
            </p>

            <p className="mt-3 text-sm text-slate-600">
              Preferred:{" "}
              {new Date(item.schedule.preferredDate).toLocaleDateString(
                "en-BD",
                { dateStyle: "long" }
              )}{" "}
              · {item.schedule.preferredTimeSlot}
            </p>

            {item.schedule.confirmedDate && (
              <p className="mt-2 text-sm font-medium text-emerald-800">
                Confirmed:{" "}
                {new Date(item.schedule.confirmedDate).toLocaleDateString(
                  "en-BD",
                  { dateStyle: "long" }
                )}{" "}
                · {item.schedule.confirmedTimeSlot}
              </p>
            )}

            {item.additionalInstructions && (
              <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                {item.additionalInstructions}
              </p>
            )}
          </section>

          {item.operator && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <UserRound size={18} className="text-emerald-700" />
                Assigned operator
              </h2>

              <p className="mt-3 font-semibold text-slate-900">
                {item.operator.name ?? "Operator"}
              </p>

              {item.operator.email && (
                <p className="mt-1 text-sm text-slate-600">
                  {item.operator.email}
                </p>
              )}

              {item.operator.phone && (
                <p className="mt-1 text-sm text-slate-600">
                  {item.operator.phone}
                </p>
              )}
            </section>
          )}

          {item.items.some((w) => w.processingStatus === "PROCESSED") && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
              <h2 className="font-bold text-slate-900">Recycling summary</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-white p-3">
                  <p className="text-xs text-slate-500">Recyclable</p>
                  <p className="font-bold text-emerald-800">
                    {item.items.filter((w) => w.processingStatus === "PROCESSED").reduce((t, w) => t + Number(w.recyclableWeight ?? 0), 0).toFixed(2)} kg
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3">
                  <p className="text-xs text-slate-500">Non-recyclable</p>
                  <p className="font-bold text-slate-800">
                    {item.items.filter((w) => w.processingStatus === "PROCESSED").reduce((t, w) => t + Number(w.nonRecyclableWeight ?? 0), 0).toFixed(2)} kg
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {item.items.filter((w) => w.processingStatus === "PROCESSED").length} of {item.items.length} categories processed.
              </p>
            </section>
          )}

          {(item.collectionNotes || item.rejectionReason) && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-bold text-slate-900">Collection notes</h2>

              {item.rejectionReason && (
                <p className="mt-2 text-sm text-red-700">
                  Reason: {item.rejectionReason}
                </p>
              )}

              {item.collectionNotes && (
                <p className="mt-2 text-sm text-slate-600">
                  {item.collectionNotes}
                </p>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Request timeline</h2>

            <div className="mt-5 space-y-5">
              {timeline.map((entry, index) => (
                <div
                  key={`${entry.status}-${entry.changedAt}-${index}`}
                  className="relative flex gap-3"
                >
                  <div className="relative flex w-5 shrink-0 justify-center">
                    <span
                      className={`z-10 flex h-5 w-5 items-center justify-center rounded-full ${
                        index === timeline.length - 1
                          ? "bg-emerald-600 text-white"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {entry.status === "CANCELLED" ? (
                        <XCircle size={13} />
                      ) : (
                        <CheckCircle2 size={13} />
                      )}
                    </span>

                    {index < timeline.length - 1 && (
                      <span className="absolute top-5 h-[calc(100%+1.25rem)] w-px bg-slate-200" />
                    )}
                  </div>

                  <div className="min-w-0 pb-1">
                    <p className="text-sm font-bold text-slate-900">
                      {label(entry.status)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(entry.changedAt).toLocaleString("en-BD", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>

                    {entry.note && (
                      <p className="mt-1 text-sm text-slate-600">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            id="payment-action"
            className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="font-bold text-slate-900">Payment</h2>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">Collection status</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                {label(item.status)}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-slate-500">Payment status</span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  item.paymentStatus === "PAID"
                    ? "bg-emerald-100 text-emerald-800"
                    : item.paymentStatus === "FAILED"
                      ? "bg-red-50 text-red-700"
                      : item.paymentStatus === "PENDING"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-slate-100 text-slate-700"
                }`}
              >
                {label(item.paymentStatus)}
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Request status and payment status are separate. Payment becomes
              available automatically after the Operator records actual weights
              and the backend calculates your final fee. This page checks for
              updates automatically while collection is in progress.
            </p>

            {item.status === "AWAITING_PAYMENT" &&
              item.fees.finalCollectionFee != null && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    Final collection fee
                  </p>

                  <p className="mt-1 text-2xl font-black text-emerald-950">
                    {money(item.fees.finalCollectionFee)}
                  </p>
                </div>
              )}

            {item.status === "AWAITING_PAYMENT" &&
              item.paymentStatus === "UNPAID" &&
              Number(item.fees.finalCollectionFee ?? 0) >= 10 &&
              Number(item.fees.finalCollectionFee ?? 0) <= 500000 && (
                <button
                  type="button"
                  onClick={startPayment}
                  disabled={busy}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  <CreditCard size={17} />
                  {busy ? "Preparing secure checkout…" : "Pay now"}
                </button>
              )}

            {item.status === "AWAITING_PAYMENT" &&
              item.paymentStatus === "FAILED" &&
              Number(item.fees.finalCollectionFee ?? 0) >= 10 &&
              Number(item.fees.finalCollectionFee ?? 0) <= 500000 && (
                <button
                  type="button"
                  onClick={startPayment}
                  disabled={busy}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  <CreditCard size={17} />
                  {busy ? "Preparing secure checkout…" : "Retry payment"}
                </button>
              )}

            {item.status === "AWAITING_PAYMENT" &&
              ["UNPAID", "FAILED"].includes(item.paymentStatus) &&
              Number(item.fees.finalCollectionFee ?? 0) < 10 && (
                <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                  This final fee is below SSLCommerz minimum payment of BDT
                  10.00. The system will not increase your calculated fee.
                  Please contact the service administrator for an approved
                  alternative payment arrangement.
                </p>
              )}

            {item.status === "AWAITING_PAYMENT" &&
              Number(item.fees.finalCollectionFee ?? 0) > 500000 && (
                <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                  This final fee exceeds SSLCommerz maximum payment of BDT
                  500,000.00. Please contact the service administrator.
                </p>
              )}

            {item.status === "AWAITING_PAYMENT" &&
              item.paymentStatus === "PENDING" && (
                <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                  Your payment attempt is being processed. Check Payment History
                  and verify the gateway result before starting another attempt.
                </p>
              )}

            {item.status === "REQUESTED" && (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                Your request is waiting for Admin approval. No payment is due
                yet.
              </p>
            )}

            {item.status === "APPROVED" && (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                Your request is approved and waiting for the Operator to
                schedule pickup. Payment will be available after collection and
                final fee calculation.
              </p>
            )}

            {item.status === "SCHEDULED" && (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                Your pickup is scheduled. Payment will be available after the
                Operator records the actual collected weights.
              </p>
            )}

            {item.status === "COLLECTED" && (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                Waste collection is recorded. The system is preparing your final
                collection fee.
              </p>
            )}

            {item.paymentStatus === "PAID" && (
              <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                Payment verified successfully. Thank you!
              </p>
            )}

            {["REJECTED", "CANCELLED"].includes(item.status) && (
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                No payment is due for this {item.status.toLowerCase()} request.
              </p>
            )}

            <Link
              href="/dashboard/payments"
              className="mt-3 inline-flex text-sm font-semibold text-emerald-700"
            >
              View payment history →
            </Link>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="flex items-center gap-2 font-bold text-amber-950">
              <Clock3 size={18} />
              Cancellation policy
            </h2>

            <p className="mt-2 text-sm leading-6 text-amber-900">
              You can cancel while your request is{" "}
              <strong>Requested, Approved, or Scheduled</strong>. Once
              collection has started, direct cancellation is no longer
              available.
            </p>

            {cancellable.includes(item.status) ? (
              <button
                type="button"
                disabled={busy}
                onClick={cancelRequest}
                className="mt-4 w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                {busy ? "Cancelling…" : "Cancel this request"}
              </button>
            ) : (
              <p className="mt-3 text-xs font-semibold text-amber-800">
                Cancellation is not available for this status.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
