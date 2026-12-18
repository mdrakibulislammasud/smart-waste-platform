
"use client";

import { useEffect, useMemo, useState } from "react";
import bd from "bd-geojson";

type GeoItem = {
  id: string | number;
  name: string;
};

type LocationValue = {
  divisionId: string;
  districtId: string;
  upazilaId: string;
  divisionName: string;
  districtName: string;
  upazilaName: string;
};

type Props = {
  onChange: (value: LocationValue) => void;
};

type Option = {
  id: string;
  label: string;
};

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

    if (!search) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(search)
    );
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
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150);
        }}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      />

      {open && !disabled && (
        <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {filtered.length > 0 ? (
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
                className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-emerald-50 ${
                  value === option.id
                    ? "bg-emerald-50 font-semibold text-emerald-800"
                    : "text-slate-700"
                }`}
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

export function BangladeshLocationFields({ onChange }: Props) {
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");

  const divisions = useMemo(
    () => bd.getDivisions() as GeoItem[],
    []
  );

  const districts = useMemo(
    () =>
      divisionId
        ? (bd.getDistrictsByDivision(divisionId) as GeoItem[])
        : [],
    [divisionId]
  );

  const upazilas = useMemo(
    () =>
      districtId
        ? (bd.getUpazilasByDistrict(districtId) as GeoItem[])
        : [],
    [districtId]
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
    (item) => String(item.id) === divisionId
  );

  const selectedDistrict = districts.find(
    (item) => String(item.id) === districtId
  );

  const selectedUpazila = upazilas.find(
    (item) => String(item.id) === upazilaId
  );

  function emitLocation(
    nextDivisionId: string,
    nextDistrictId: string,
    nextUpazilaId: string
  ) {
    const division = divisions.find(
      (item) => String(item.id) === nextDivisionId
    );

    const district = (bd.getDistricts() as GeoItem[]).find(
      (item) => String(item.id) === nextDistrictId
    );

    const upazila = (bd.getUpazilas() as GeoItem[]).find(
      (item) => String(item.id) === nextUpazilaId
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

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div>
        <h3 className="font-bold text-slate-900">
          Pickup location
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Select your division, district and thana/upazila.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SearchableSelect
          label="Division"
          placeholder="Search division..."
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

        <SearchableSelect
          key={`district-${divisionId}`}
          label="District"
          placeholder={
            divisionId ? "Search district..." : "Select division first"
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

        <div className="sm:col-span-2">
          <SearchableSelect
            key={`upazila-${districtId}`}
            label="Thana / Upazila"
            placeholder={
              districtId
                ? "Search thana or upazila..."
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
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Choose a division first, then its district, and finally the thana/upazila.
      </p>
    </div>
  );
}
