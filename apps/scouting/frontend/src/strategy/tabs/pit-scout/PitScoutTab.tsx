//בס"ד

import { useState, type FC } from "react";
import type {
  PitScout,
  PitScoutBooleanKey,
  PitScoutBooleanMetric,
} from "@repo/scouting_types";
import { BooleanStats } from "./BooleanStats";
import { FRC_TEAMS } from "@repo/frc";
import { StatusCodes } from "http-status-codes";
import { API_URL } from "../../../App";

export const PIT_SCOUT_URL = "/api/v1/pit/";

export const BOOLEAN_FIELDS: { statKey: PitScoutBooleanKey; label: string }[] =
  [
    { statKey: "hasTurret", label: "Has turret?" },
    { statKey: "canPassTrench", label: "Can pass trench?" },
  ];

const initialState: PitScout = {
  teamNumber: 0,
  booleanMetrics: {
    hasTurret: undefined,
    canPassTrench: undefined,
  },
  extraInfo: undefined,
};

export const PitScoutTab: FC = () => {
  const [form, setForm] = useState<PitScout>(initialState);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const isValidTeamNumber = (teamNumber: number = form.teamNumber) =>
    teamNumber !== 0 &&
    FRC_TEAMS.some((team) => team.team_number === teamNumber);

  const handleChangeTeamNumber = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.currentTarget.value);
    if (!isValidTeamNumber(value)) {
      setErrorMsg("Invalid team number.");
      setStatus("error");
    } else {
      setErrorMsg("");
      setStatus("idle");
    }
    setForm((form) => ({
      ...form,
      teamNumber: value,
    }));
  };

  const setBoolForm = (key: PitScoutBooleanKey, value: PitScoutBooleanMetric) =>
    setForm((form) => ({
      ...form,
      booleanMetrics: {
        ...form.booleanMetrics,
        [key]: form.booleanMetrics[key] === value ? undefined : value,
      },
    }));

  const setExtraForm = (value: string) =>
    setForm((form) => ({ ...form, extraInfo: value || undefined }));

  const handleSubmit = async () => {
    if (!form.teamNumber) {
      setStatus("error");
      setErrorMsg("Team number is required.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch(`${API_URL}${PIT_SCOUT_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setStatus("success");
        setForm(initialState);
      } else {
        const text = await res.text();
        setStatus("error");
        setErrorMsg(
          res.status === StatusCodes.CONFLICT
            ? "A pit scout form already exists for this team."
            : text || "Submission failed.",
        );
      }
    } catch (error) {
      setStatus("error");
      setErrorMsg(error instanceof Error ? error.message : "Network error.");
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto pb-12 text-slate-200">
      <div className="w-full bg-slate-800/40 border border-white/5 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-4">
          Team Identification
        </h2>
        <div className="flex flex-col gap-2">
          <label className="text-[10px] font-bold uppercase text-slate-500 ml-1">
            Team Number
          </label>
          <input
            type="number"
            className="bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-xl font-mono focus:border-amber-500/50 outline-none transition-all placeholder:text-slate-700"
            value={form.teamNumber || ""}
            onChange={handleChangeTeamNumber}
            placeholder="0000"
          />
        </div>
      </div>

      <div className="w-full bg-slate-800/40 border border-white/5 p-6 rounded-2xl">
        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-6">
          Mechanical Capabilities
        </h2>
        <div className="grid gap-4">
          {BOOLEAN_FIELDS.map(({ statKey: key, label }) => (
            <BooleanStats
              statKey={key}
              label={label}
              form={form}
              setBoolForm={setBoolForm}
            />
          ))}
        </div>
      </div>

      <div className="w-full bg-slate-800/40 border border-white/5 p-6 rounded-2xl">
        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-4">
          extra information
        </h2>
        <textarea
          className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-4 min-h-30 outline-none focus:border-amber-500/50 transition-all text-sm resize-none placeholder:text-slate-700"
          value={form.extraInfo ?? ""}
          onChange={(event) => setExtraForm(event.target.value)}
          placeholder="Enter extra observations..."
        />
      </div>

      <div className="w-full flex flex-col items-center gap-4 mt-4">
        <button
          onClick={handleSubmit}
          disabled={status === "loading" || !isValidTeamNumber()}
          className="w-full max-w-xs py-4 bg-emerald-500 text-slate-950 text-xs font-black uppercase tracking-widest rounded-xl
            disabled:opacity-40 hover:bg-emerald-400 transition-all active:scale-95
            shadow-lg shadow-emerald-900/20"
        >
          {status === "loading" ? "Transmitting..." : "Submit"}
        </button>

        {status === "success" && (
          <div className="flex items-center gap-2 text-emerald-400 animate-pulse">
            <span className="text-[10px] font-black tracking-widest uppercase">
              ✓ Data Synced Successfully
            </span>
          </div>
        )}
        {status === "error" && (
          <div className="text-rose-400 text-[10px] font-black tracking-widest uppercase bg-rose-500/10 border border-rose-500/20 px-4 py-2 rounded-lg">
            ⚠ ERROR: {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
};
