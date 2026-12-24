"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import bd from "bd-geojson";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Package,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiBearerToken } from "@/lib/api-token";

const API = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/+$/, "");
type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedExamples: string[];
  pricePerKg: number;
};
type Area = {
  _id: string;
  name: string;
  cityOrDistrict: string;
  description?: string;
};
type ItemDraft = { quantity: string; description: string; file: File | null };
type GeoItem = { id: string | number; name: string; bn_name?: string };
type LocationValue = {
  divisionId: string;
  districtId: string;
  upazilaId: string;
  divisionName: string;
  districtName: string;
  upazilaName: string;
};
type Option = { id: string; label: string };
const steps = ["Categories", "Quantities", "Pickup info", "Review"];
const timeSlots = [
  "Morning (8:00 AM – 12:00 PM)",
  "Afternoon (12:00 PM – 4:00 PM)",
  "Evening (4:00 PM – 8:00 PM)",
];
const money = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(value);

function SearchableSelect({
  label,
  placeholder,
  options,
  value,
  selectedLabel,
  disabled = false,
  onChange,
}: {
  label: string;
  placeholder: string;
  options: Option[];
  value: string;
  selectedLabel: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const [query, setQuery] = useState(selectedLabel);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setQuery(selectedLabel);
  }, [selectedLabel]);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return search
      ? options.filter((option) => option.label.toLowerCase().includes(search))
      : options;
  }, [options, query]);
  return (
    <div className="relative">
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        type="text"
        value={query}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          if (value) onChange("");
        }}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      />
      {open && !disabled && (
        <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {filtered.length ? (
            filtered.map((option) => (
              <button
                key={option.id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setQuery(option.label);
                  setOpen(false);
                  onChange(option.id);
                }}
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-emerald-50 ${value === option.id ? "bg-emerald-50 font-semibold text-emerald-800" : "text-slate-700"}`}
              >
                {option.label}
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-sm text-slate-500">
              No matching location found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function BangladeshLocationFields({
  onChange,
}: {
  onChange: (value: LocationValue) => void;
}) {
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");
  const divisions = useMemo(() => bd.getDivisions() as GeoItem[], []);
  const districts = useMemo(
    () =>
      divisionId ? (bd.getDistrictsByDivision(divisionId) as GeoItem[]) : [],
    [divisionId],
  );
  const upazilas = useMemo(
    () =>
      districtId ? (bd.getUpazilasByDistrict(districtId) as GeoItem[]) : [],
    [districtId],
  );
  const divisionOptions = divisions.map((item) => ({
    id: String(item.id),
    label: item.name,
  }));
  const districtOptions = districts.map((item) => ({
    id: String(item.id),
    label: item.name,
  }));
  const upazilaOptions = upazilas.map((item) => ({
    id: String(item.id),
    label: item.name,
  }));
  const selectedDivision = divisions.find(
    (item) => String(item.id) === divisionId,
  );
  const selectedDistrict = districts.find(
    (item) => String(item.id) === districtId,
  );
  const selectedUpazila = upazilas.find(
    (item) => String(item.id) === upazilaId,
  );
  function emitLocation(
    nextDivisionId: string,
    nextDistrictId: string,
    nextUpazilaId: string,
  ) {
    const allDistricts = bd.getDistricts() as GeoItem[];
    const allUpazilas = bd.getUpazilas() as GeoItem[];
    const division = divisions.find(
      (item) => String(item.id) === nextDivisionId,
    );
    const district = allDistricts.find(
      (item) => String(item.id) === nextDistrictId,
    );
    const upazila = allUpazilas.find(
      (item) => String(item.id) === nextUpazilaId,
    );
    onChange({
      divisionId: nextDivisionId,
      districtId: nextDistrictId,
      upazilaId: nextUpazilaId,
      divisionName: division?.name ?? "",
      districtName: district?.name ?? "",
      upazilaName: upazila?.name ?? "",
    });
  }
  const completedCount = [divisionId, districtId, upazilaId].filter(
    Boolean,
  ).length;
  return (
    <div className="sm:col-span-2 overflow-visible rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="rounded-t-3xl bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <MapPin size={22} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Pickup location
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Choose where your waste should be collected.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800">
            {completedCount}/3 completed
          </span>
        </div>
        <div className="mt-5 flex items-center gap-2">
          {["Division", "District", "Upazila"].map((label, index) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${index < completedCount ? "bg-emerald-600 text-white" : "border border-slate-300 bg-white text-slate-500"}`}
              >
                {index < completedCount ? <Check size={14} /> : index + 1}
              </div>
              <span
                className={`hidden text-xs font-semibold sm:block ${index < completedCount ? "text-emerald-800" : "text-slate-500"}`}
              >
                {label}
              </span>
              {index < 2 && (
                <div
                  className={`h-1 flex-1 rounded-full ${index < completedCount - 1 ? "bg-emerald-500" : "bg-slate-200"}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div className="space-y-2">
          <SearchableSelect
            label="Division"
            placeholder="Search your division..."
            options={divisionOptions}
            value={divisionId}
            selectedLabel={selectedDivision?.name ?? ""}
            onChange={(id) => {
              setDivisionId(id);
              setDistrictId("");
              setUpazilaId("");
              emitLocation(id, "", "");
            }}
          />
          <p className="text-xs text-slate-500">
            Select your administrative division.
          </p>
        </div>
        <div className="space-y-2">
          <SearchableSelect
            key={`district-${divisionId}`}
            label="District"
            placeholder={
              divisionId ? "Search your district..." : "Select division first"
            }
            options={districtOptions}
            value={districtId}
            selectedLabel={selectedDistrict?.name ?? ""}
            disabled={!divisionId}
            onChange={(id) => {
              setDistrictId(id);
              setUpazilaId("");
              emitLocation(divisionId, id, "");
            }}
          />
          <p className="text-xs text-slate-500">
            {divisionId
              ? "Only districts in your division are shown."
              : "Choose a division to unlock this field."}
          </p>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <SearchableSelect
            key={`upazila-${districtId}`}
            label="Thana / Upazila"
            placeholder={
              districtId
                ? "Search your thana or upazila..."
                : "Select district first"
            }
            options={upazilaOptions}
            value={upazilaId}
            selectedLabel={selectedUpazila?.name ?? ""}
            disabled={!districtId}
            onChange={(id) => {
              setUpazilaId(id);
              emitLocation(divisionId, districtId, id);
            }}
          />
          <p className="text-xs text-slate-500">
            Only thanas and upazilas belonging to your selected district are
            shown.
          </p>
        </div>
      </div>
      {completedCount === 3 && (
        <div className="mx-5 mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:mx-6 sm:mb-6">
          <CheckCircle2
            size={19}
            className="mt-0.5 shrink-0 text-emerald-700"
          />
          <div>
            <p className="text-sm font-bold text-emerald-900">
              Location selected
            </p>
            <p className="mt-1 text-sm text-emerald-800">
              {selectedDivision?.name}, {selectedDistrict?.name},{" "}
              {selectedUpazila?.name}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function RequestForm() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, ItemDraft>>({});
  const [areaId, setAreaId] = useState("");
  const [location, setLocation] = useState<LocationValue>({
    divisionId: "",
    districtId: "",
    upazilaId: "",
    divisionName: "",
    districtName: "",
    upazilaName: "",
  });
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(timeSlots[0]);
  const [instructions, setInstructions] = useState("");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const previousStepRef = useRef(step);

  // Show the confirmation panel from the top after a successful submission.
  // The user may have submitted from the last step near the bottom of the page.
  useEffect(() => {
    if (!success) return;

    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [success]);

  useEffect(() => {
    if (previousStepRef.current === step) return;

    previousStepRef.current = step;

    const frame = window.requestAnimationFrame(() => {
      const stepContent = document.getElementById("request-form-step-content");

      stepContent?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API}/categories`, { cache: "no-store" }),
      (async () => {
        const token = await getApiBearerToken();
        return fetch(`${API}/requests/areas`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
      })(),
    ])
      .then(async ([categoryResponse, areaResponse]) => {
        if (!categoryResponse.ok || !areaResponse.ok)
          throw new Error("Could not load categories or service areas.");
        const [categoryData, areaData] = await Promise.all([
          categoryResponse.json(),
          areaResponse.json(),
        ]);
        if (active) {
          const availableCategories = (categoryData.items ?? []) as Category[];
          setCategories(availableCategories);
          setAreas(areaData.items ?? []);

          // When a customer starts a pickup from a category detail, carry that
          // category into the form and skip the redundant category-selection step.
          const requestedCategoryId = new URLSearchParams(
            window.location.search,
          ).get("categoryId");
          const requestedCategory = requestedCategoryId
            ? availableCategories.find(
                (category) => category._id === requestedCategoryId,
              )
            : undefined;

          if (requestedCategory) {
            setSelected([requestedCategory._id]);
            setStep(1);
          }
        }
      })
      .catch((e: unknown) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "Could not load form data.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!location.districtName) {
      setAreaId("");
      return;
    }
    // A district may contain multiple Admin-managed service areas. Never
    // silently choose the first one; require the customer to select the area.
    setAreaId("");
  }, [areas, location.districtName]);

  const selectedCategories = useMemo(
    () => categories.filter((category) => selected.includes(category._id)),
    [categories, selected],
  );
  const estimate = useMemo(
    () =>
      selectedCategories.reduce(
        (sum, category) =>
          sum +
          category.pricePerKg * Number(drafts[category._id]?.quantity || 0),
        0,
      ),
    [selectedCategories, drafts],
  );
  const updateDraft = (id: string, patch: Partial<ItemDraft>) =>
    setDrafts((current) => ({
      ...current,
      [id]: {
        ...(current[id] ?? { quantity: "", description: "", file: null }),
        ...patch,
      },
    }));
  const toggleCategory = (id: string) =>
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );

  function validateStep() {
    setError("");
    if (step === 0 && selected.length === 0)
      return "Choose at least one waste category.";
    if (
      step === 1 &&
      selectedCategories.some(
        (category) =>
          !Number.isFinite(Number(drafts[category._id]?.quantity)) ||
          Number(drafts[category._id]?.quantity) <= 0,
      )
    )
      return "Enter a valid estimated weight for every selected category.";
    if (step === 2) {
      if (!location.divisionId || !location.districtId || !location.upazilaId)
        return "Select your division, district and thana/upazila.";
      if (!areaId)
        return "Pickup service is not currently available in your selected district.";
      if (address.trim().length < 8)
        return "Enter a complete pickup address (at least 8 characters).";
      if (!date) return "Choose your preferred pickup date.";
      if (new Date(`${date}T00:00:00`) < new Date(new Date().toDateString()))
        return "Pickup date cannot be in the past.";
    }
    return "";
  }

  async function submitRequest() {
    setSubmitting(true);
    setError("");
    try {
      const token = await getApiBearerToken();
      const items = [];
      for (const category of selectedCategories) {
        const draft = drafts[category._id];
        let wasteImage = "";
        if (draft?.file) {
          const form = new FormData();
          form.append("image", draft.file);
          const uploadResponse = await fetch(`${API}/requests/images`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form,
          });
          const uploadData = await uploadResponse.json();
          if (!uploadResponse.ok)
            throw new Error(uploadData.message ?? "Image upload failed.");
          wasteImage = uploadData.image;
        }
        items.push({
          categoryId: category._id,
          estimatedWeight: Number(draft.quantity),
          description: draft.description,
          wasteImage,
        });
      }
      const response = await fetch(`${API}/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items,
          areaId,
          pickupDistrict: location.districtName,
          pickupAddress: address.trim(),
          preferredDate: new Date(`${date}T12:00:00`).toISOString(),
          preferredTimeSlot: timeSlot,
          additionalInstructions: instructions.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message ?? "Could not submit your request.");
      setSuccess(data.item.requestNumber);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success)
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 size={34} />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-widest text-emerald-700">
          Request submitted
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          You’re on your way to a cleaner space.
        </h1>
        <p className="mt-3 text-slate-600">Your request number is</p>
        <p className="mt-2 rounded-xl bg-slate-50 px-4 py-3 font-mono text-xl font-bold text-slate-900">
          {success}
        </p>
        <p className="mt-4 text-sm text-slate-500">
          We’ll review your request and update its status. Payment is currently
          unpaid.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href={`/dashboard/requests`}>View my requests</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-sm font-semibold text-emerald-700">
          CUSTOMER SERVICE
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Request a waste pickup
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Tell us what you’d like collected. We’ll calculate the estimate using
          the current category rates.
        </p>
      </div>
      <div className="mb-8 grid grid-cols-4 gap-2">
        {steps.map((label, index) => (
          <div key={label}>
            <div
              className={`h-1.5 rounded-full ${index <= step ? "bg-emerald-600" : "bg-slate-200"}`}
            />
            <p
              className={`mt-2 text-xs font-semibold sm:text-sm ${index === step ? "text-emerald-800" : "text-slate-500"}`}
            >
              {index + 1}. {label}
            </p>
          </div>
        ))}
      </div>
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}
      {loading ? (
        <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">
          <Loader2 className="mx-auto mb-3 animate-spin" />
          Loading request options…
        </div>
      ) : (
        <div
          id="request-form-step-content"
          style={{ scrollMarginTop: "7rem" }}
          className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          {step === 0 && (
            <section>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  What waste should we collect?
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select every category you want included in this pickup.
                </p>
              </div>
              {categories.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No active waste categories are available right now.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {categories.map((category) => {
                    const checked = selected.includes(category._id);
                    return (
                      <button
                        type="button"
                        key={category._id}
                        onClick={() => toggleCategory(category._id)}
                        className={`flex gap-4 rounded-2xl border p-3 text-left transition ${checked ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600" : "border-slate-200 hover:border-emerald-300"}`}
                      >
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {category.image && (
                            <Image
                              src={category.image}
                              alt={category.name}
                              fill
                              sizes="96px"
                              className="object-cover"
                              unoptimized
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-slate-900">
                              {category.name}
                            </h3>
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300"}`}
                            >
                              {checked && <Check size={13} />}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {category.description}
                          </p>
                          <p className="mt-2 text-sm font-bold text-emerald-800">
                            {money(category.pricePerKg)}{" "}
                            <span className="font-normal text-slate-500">
                              / kg
                            </span>
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}
          {step === 1 && (
            <section>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Estimate your quantities
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add the approximate weight for each category. Images are
                  optional.
                </p>
              </div>
              <div className="space-y-5">
                {selectedCategories.map((category) => (
                  <div
                    key={category._id}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900">
                        {category.name}
                      </h3>
                      <span className="text-sm font-semibold text-emerald-800">
                        {money(category.pricePerKg)} / kg
                      </span>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <label className="text-sm font-medium text-slate-700">
                        Estimated weight (kg)
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={drafts[category._id]?.quantity ?? ""}
                          onChange={(e) =>
                            updateDraft(category._id, {
                              quantity: e.target.value,
                            })
                          }
                          placeholder="e.g. 4.5"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        />
                      </label>
                      <label className="text-sm font-medium text-slate-700">
                        Description (optional)
                        <input
                          value={drafts[category._id]?.description ?? ""}
                          onChange={(e) =>
                            updateDraft(category._id, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Any useful details"
                          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                        />
                      </label>
                    </div>
                    <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-600 hover:border-emerald-500">
                      <ImagePlus size={19} className="text-emerald-700" />
                      <span className="min-w-0 flex-1">
                        {drafts[category._id]?.file
                          ? drafts[category._id].file!.name
                          : "Add an optional waste photo (JPG, PNG, WebP · max 5 MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          if (file && file.size > 5 * 1024 * 1024) {
                            setError("Image must be 5 MB or smaller.");
                            return;
                          }
                          updateDraft(category._id, { file });
                        }}
                      />
                      {drafts[category._id]?.file && (
                        <button
                          type="button"
                          aria-label="Remove image"
                          onClick={(e) => {
                            e.preventDefault();
                            updateDraft(category._id, { file: null });
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </label>
                  </div>
                ))}
              </div>
            </section>
          )}
          {step === 2 && (
            <section>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Where should we pick it up?
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose an active service area and share a preferred date and
                  time.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <BangladeshLocationFields onChange={setLocation} />
                <label className="sm:col-span-2 text-sm font-semibold text-slate-700">
                  Active service area
                  <select
                    value={areaId}
                    onChange={(event) => setAreaId(event.target.value)}
                    disabled={!location.districtName}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600 disabled:bg-slate-100"
                  >
                    <option value="">Choose an active service area</option>
                    {areas
                      .filter(
                        (area) =>
                          area.cityOrDistrict
                            .trim()
                            .toLowerCase()
                            .replace(/\s+/g, " ") ===
                          location.districtName
                            .trim()
                            .toLowerCase()
                            .replace(/\s+/g, " "),
                      )
                      .map((area) => (
                        <option key={area._id} value={area._id}>
                          {area.name} — {area.cityOrDistrict}
                        </option>
                      ))}
                  </select>
                  <span className="mt-1 block text-xs font-normal text-slate-500">
                    Only active areas managed by the Admin for your selected
                    district are listed.
                  </span>
                </label>
                <div
                  className={`sm:col-span-2 rounded-2xl border p-4 ${areaId ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}
                >
                  <div className="flex items-start gap-3">
                    {areaId ? (
                      <CheckCircle2
                        size={20}
                        className="mt-0.5 text-emerald-700"
                      />
                    ) : (
                      <MapPin size={20} className="mt-0.5 text-amber-700" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-bold ${areaId ? "text-emerald-900" : "text-amber-900"}`}
                      >
                        {areaId
                          ? "Pickup service available"
                          : location.districtName
                            ? "Service availability not confirmed"
                            : "Select your district to check availability"}
                      </p>
                      <p
                        className={`mt-1 text-sm ${areaId ? "text-emerald-800" : "text-amber-800"}`}
                      >
                        {areaId
                          ? `Your selected district (${location.districtName}) matches an active service area: ${areas.find((area) => area._id === areaId)?.name}.`
                          : location.districtName
                            ? `There is no active service area matching ${location.districtName}. You cannot submit a pickup request for this district yet.`
                            : "Choose an active service area from the list above. If none are listed, collection is not currently available in this district."}
                      </p>
                    </div>
                  </div>
                </div>
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Full pickup address
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    placeholder="House, road, block, landmark…"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Preferred pickup date
                  <input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Preferred time slot
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 font-normal outline-none focus:border-emerald-600"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Additional instructions (optional)
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Gate code, access instructions, or other helpful notes…"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-3 font-normal outline-none focus:border-emerald-600"
                  />
                </label>
              </div>
            </section>
          )}
          {step === 3 && (
            <section>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Review your pickup request
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Check the details before submitting. The server will
                  recalculate the final estimate using current rates.
                </p>
              </div>
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="bg-slate-50 px-4 py-3 font-semibold text-slate-800">
                    Waste categories
                  </div>
                  {selectedCategories.map((category) => (
                    <div
                      key={category._id}
                      className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {category.name}
                        </p>
                        <p className="text-slate-500">
                          {drafts[category._id]?.quantity} kg ×{" "}
                          {money(category.pricePerKg)} / kg
                        </p>
                      </div>
                      <p className="font-bold text-slate-900">
                        {money(
                          Number(drafts[category._id]?.quantity) *
                            category.pricePerKg,
                        )}
                      </p>
                    </div>
                  ))}
                  <div className="flex justify-between border-t bg-emerald-50 px-4 py-4">
                    <span className="font-bold text-emerald-900">
                      Estimated collection fee
                    </span>
                    <span className="text-lg font-bold text-emerald-900">
                      {money(estimate)}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <MapPin size={17} className="text-emerald-700" /> Pickup
                    details
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-800">
                    {areas.find((area) => area._id === areaId)?.name} —{" "}
                    {areas.find((area) => area._id === areaId)?.cityOrDistrict}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {location.divisionName}, {location.districtName},{" "}
                    {location.upazilaName}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                    {address}
                  </p>
                  <p className="mt-3 text-sm text-slate-600">
                    {new Date(`${date}T12:00:00`).toLocaleDateString("en-BD", {
                      dateStyle: "long",
                    })}{" "}
                    · {timeSlot}
                  </p>
                  {instructions && (
                    <p className="mt-2 text-sm text-slate-500">
                      Note: {instructions}
                    </p>
                  )}
                </div>
                <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                  This is an estimate based on the selected quantities. Actual
                  collected weight and any final fee may be confirmed after
                  collection. Your payment status will be UNPAID when submitted.
                </p>
              </div>
            </section>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setError("");
                  setStep((current) => current - 1);
                }}
              >
                <ArrowLeft size={16} /> Back
              </Button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <Button
                type="button"
                disabled={loading || (step === 0 && selected.length === 0)}
                onClick={() => {
                  const message = validateStep();
                  if (message) setError(message);
                  else setStep((current) => current + 1);
                }}
              >
                Continue <ArrowRight size={16} />
              </Button>
            ) : (
              <Button
                type="button"
                disabled={submitting}
                onClick={submitRequest}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    <Package size={16} /> Submit pickup request
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
