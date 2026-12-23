
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");

type Waste = {
  _id: string;
  categorySnapshotName: string;
  estimatedWeight: number;
  unitPrice: number;
  actualWeight?: number | null;
};

type Detail = {
  _id: string;
  requestNumber: string;
  status: string;
  pickupAddress: string;
  additionalInstructions: string;
  fees?: {
    finalCollectionFee?: number | null;
    estimatedCollectionFee?: number;
  };
  items: Waste[];
  schedule: {
    preferredDate: string;
    preferredTimeSlot: string;
    confirmedDate?: string | null;
    confirmedTimeSlot?: string;
  };
  area?: {
    name: string;
    cityOrDistrict: string;
  } | null;
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
  } | null;
  collectionNotes?: string;
  collectionProofImage?: string;
};

export default function OperatorRequestDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [item, setItem] = useState<Detail | null>(null);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [proof, setProof] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const currentStatus = item?.status;

  const load = useCallback(async () => {
    try {
      const token = await getApiBearerToken();

      const response = await fetch(`${API}/operator/requests/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not load request");
      }

      setItem(data.item);
      setNotes(data.item.collectionNotes ?? "");

      setDate(
        data.item.schedule.confirmedDate
          ? new Date(data.item.schedule.confirmedDate).toISOString().slice(0, 10)
          : data.item.schedule.preferredDate.slice(0, 10)
      );

      setSlot(
        data.item.schedule.confirmedTimeSlot ||
          data.item.schedule.preferredTimeSlot
      );

      setWeights(
        Object.fromEntries(
          data.item.items.map((waste: Waste) => [
            waste._id,
            waste.actualWeight == null ? "" : String(waste.actualWeight),
          ])
        )
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not load request"
      );
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (currentStatus && window.location.hash) {
      window.requestAnimationFrame(() => {
        document
          .getElementById(window.location.hash.slice(1))
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      });
    }
  }, [currentStatus]);

  async function authFetch(url: string, init: RequestInit) {
    const token = await getApiBearerToken();

    return fetch(`${API}${url}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...init.headers,
      },
    });
  }

  async function schedule() {
    setBusy(true);
    setError("");

    try {
      const response = await authFetch(`/operator/requests/${id}/schedule`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          confirmedDate: new Date(`${date}T12:00:00`).toISOString(),
          confirmedTimeSlot: slot,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not confirm schedule");
      }

      setItem(data.item);
      setMessage(data.message);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not confirm schedule"
      );
    } finally {
      setBusy(false);
    }
  }

  async function uploadProof() {
    if (!file) return proof;

    const form = new FormData();
    form.append("image", file);

    const response = await authFetch(
      `/operator/requests/${id}/proof-image`,
      {
        method: "POST",
        body: form,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message ?? "Proof upload failed");
    }

    setProof(data.image);
    return data.image;
  }

  async function collect() {
    if (!item) return;

    setBusy(true);
    setError("");

    try {
      const missingWeight = item.items.find(
        (waste) => (weights[waste._id] ?? "").trim() === ""
      );

      if (missingWeight) {
        throw new Error(
          `Enter the actual collected weight for ${missingWeight.categorySnapshotName}. Do not leave the field empty.`
        );
      }

      const payloadWeights = item.items.map((waste) => ({
        itemId: waste._id,
        actualWeight: Number(weights[waste._id]),
      }));

      if (
        payloadWeights.some(
          (weight) =>
            !Number.isFinite(weight.actualWeight) ||
            weight.actualWeight < 0
        )
      ) {
        throw new Error(
          "Enter a valid actual weight (0 or more) for every category."
        );
      }

      if (
        payloadWeights.reduce(
          (sum, weight) => sum + weight.actualWeight,
          0
        ) <= 0
      ) {
        throw new Error(
          "Total actual collected weight must be greater than 0 kg. Enter the real collected weight before submitting."
        );
      }

      const proofImage = await uploadProof();

      const payload = {
        weights: payloadWeights,
        collectionNotes: notes,
        proofImage,
      };

      const response = await authFetch(`/operator/requests/${id}/collect`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Could not record collection");
      }

      setItem(data.item);
      setMessage(data.message);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not record collection"
      );
    } finally {
      setBusy(false);
    }
  }

  if (!item) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link
          href="/operator/dashboard"
          className="text-sm font-bold text-emerald-700"
        >
          ← Assigned pickups
        </Link>

        <p className="mt-6">{error || "Loading request…"}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/operator/dashboard"
        className="text-sm font-bold text-emerald-700"
      >
        ← Assigned pickups
      </Link>

      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-emerald-700">
            PICKUP TASK
          </p>
          <h1 className="mt-2 font-mono text-2xl font-bold">
            {item.requestNumber}
          </h1>
        </div>

        <span className="h-fit rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800">
          {item.status.replaceAll("_", " ")}
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {message && (
        <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          {message}
        </p>
      )}

      <section className="mt-6 rounded-2xl border bg-white p-5">
        <h2 className="font-bold">Pickup information</h2>

        <p className="mt-3 text-sm font-semibold">
          {item.area?.name ?? "Area"} {item.area?.cityOrDistrict ?? ""}
        </p>

        <p className="mt-1 text-sm text-slate-600">
          {item.pickupAddress}
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Preferred:{" "}
          {new Date(item.schedule.preferredDate).toLocaleDateString("en-BD")}{" "}
          · {item.schedule.preferredTimeSlot}
        </p>

        {item.customer && (
          <p className="mt-3 text-sm text-slate-600">
            Customer: {item.customer.name} ·{" "}
            {item.customer.phone ?? item.customer.email}
          </p>
        )}

        {item.additionalInstructions && (
          <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
            Instructions: {item.additionalInstructions}
          </p>
        )}
      </section>

      <section className="mt-5 rounded-2xl border bg-white p-5">
        <h2 className="font-bold">Waste categories & actual weights</h2>

        <div className="mt-3 divide-y">
          {item.items.map((waste) => (
            <div
              key={waste._id}
              className="grid gap-3 py-4 sm:grid-cols-[1fr_160px] sm:items-center"
            >
              <div>
                <p className="font-semibold">
                  {waste.categorySnapshotName}
                </p>

                <p className="text-sm text-slate-500">
                  Estimated {waste.estimatedWeight} kg · saved rate BDT{" "}
                  {waste.unitPrice}/kg
                </p>

                {waste.actualWeight != null && (
                  <p className="text-sm text-emerald-700">
                    Recorded: {waste.actualWeight} kg
                  </p>
                )}
              </div>

              {(item.status === "SCHEDULED" ||
                (item.status === "AWAITING_PAYMENT" &&
                  Number(item.fees?.finalCollectionFee ?? 0) === 0)) && (
                <label className="text-sm">
                  Actual weight (kg)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={weights[waste._id] ?? ""}
                    onChange={(event) =>
                      setWeights((current) => ({
                        ...current,
                        [waste._id]: event.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border px-3 py-2"
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      </section>

      {item.status === "APPROVED" && (
        <section
          id="pickup-action"
          className="mt-5 scroll-mt-24 rounded-2xl border border-violet-200 bg-violet-50/50 p-5"
        >
          <h2 className="font-bold">Confirm pickup schedule</h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Confirmed date
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mt-1 w-full rounded-lg border bg-white px-3 py-2"
              />
            </label>

            <label className="text-sm">
              Time slot
              <input
                value={slot}
                onChange={(event) => setSlot(event.target.value)}
                placeholder="e.g. 9:00 AM – 12:00 PM"
                className="mt-1 w-full rounded-lg border bg-white px-3 py-2"
              />
            </label>
          </div>

          <button
            disabled={busy || !date || !slot}
            onClick={() => void schedule()}
            className="mt-4 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Confirm schedule → SCHEDULED"}
          </button>
        </section>
      )}

      {(item.status === "SCHEDULED" ||
        (item.status === "AWAITING_PAYMENT" &&
          Number(item.fees?.finalCollectionFee ?? 0) === 0)) && (
        <section className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
          <h2 className="font-bold">
            {item.status === "SCHEDULED"
              ? "Record completed collection"
              : "Correct zero-fee collection record"}
          </h2>

          {item.status === "AWAITING_PAYMENT" && (
            <p className="mt-2 text-sm text-amber-800">
              This request was submitted with a BDT 0.00 fee. Enter the actual
              collected weight(s) below to correct the record and recalculate
              the customer’s fee.
            </p>
          )}

          <label className="mt-4 block text-sm">
            Collection notes (optional)
            <textarea
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-1 w-full rounded-lg border bg-white px-3 py-2"
            />
          </label>

          <label className="mt-4 block text-sm">
            Proof image (optional, JPG/PNG/WebP up to 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setFile(event.target.files?.[0] ?? null)
              }
              className="mt-2 block w-full text-sm"
            />
          </label>

          <button
            disabled={busy}
            onClick={() => void collect()}
            className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {busy
              ? "Submitting…"
              : item.status === "SCHEDULED"
                ? "Record collection & calculate final fee"
                : "Correct weights & recalculate fee"}
          </button>

          <p className="mt-3 text-xs text-slate-500">
            Enter an actual weight for every category. Empty fields are not
            treated as zero, and a collection with 0 kg total cannot be
            submitted. The server calculates the final fee from actual weight
            × saved unit price, then moves the request through COLLECTED to
            AWAITING PAYMENT.
          </p>
        </section>
      )}

      {item.status === "AWAITING_PAYMENT" && (
        <section className="mt-5 rounded-2xl border bg-white p-5">
          <h2 className="font-bold">Collection recorded</h2>

          <p className="mt-2 text-sm text-slate-600">
            Final fee:{" "}
            <strong>
              BDT{" "}
              {Number(
                item.fees?.finalCollectionFee ??
                  item.items.reduce(
                    (sum, waste) =>
                      sum + (waste.actualWeight ?? 0) * waste.unitPrice,
                    0
                  )
              ).toFixed(2)}
            </strong>
            . The customer has been notified that payment is available.
          </p>

          {item.collectionProofImage && (
            <a
              className="mt-3 inline-block text-sm font-bold text-emerald-700"
              href={item.collectionProofImage}
              target="_blank"
              rel="noreferrer"
            >
              View proof image ↗
            </a>
          )}
        </section>
      )}
    </main>
  );
}
