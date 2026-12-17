// בס"ד
import { partition } from "@repo/array-functions";
import { useMemo, type FC } from "react";
import { FaRegClock } from "react-icons/fa";
import { LuUsers } from "react-icons/lu";
import { LuHash } from "react-icons/lu";
import { FRC_TEAMS } from "@repo/frc";

interface TeamSelectProps {
  teamNumber?: number;
  recency?: number;
  setTeamNumber: (team: number | null) => void;
  setRecency: (recency: number | null) => void;
  scoutedTeams: number[];
}

const EMPTY_INPUT = 0;

export const TeamSelect: FC<TeamSelectProps> = ({
  teamNumber,
  recency,
  setTeamNumber,
  setRecency,
  scoutedTeams,
}) => {
  const { true: actualScoutedTeams, false: otherTeams } = useMemo(
    () =>
      partition(FRC_TEAMS, (team) => scoutedTeams.includes(team.team_number)),
    [scoutedTeams],
  );
  return (
    <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto p-4 bg-slate-900/40 backdrop-blur-sm rounded-2xl border border-white/10 shadow-2xl">
      <div className="relative flex-1">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500/50">
          <LuHash size={16} />
        </div>
        <input
          onChange={(event) => {
            setTeamNumber(
              event.currentTarget.value
                ? Number(event.currentTarget.value)
                : null,
            );
          }}
          value={teamNumber === EMPTY_INPUT ? undefined : teamNumber}
          type="number"
          placeholder="Team #"
          className="w-full pl-8 py-3 bg-slate-950/50 border border-white/5 rounded-xl text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/50 transition-all font-mono"
        />
      </div>

      <div className="relative flex-2">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500/50 pointer-events-none">
          <LuUsers size={16} />
        </div>

        <select
          className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-white/5 rounded-xl text-slate-200 appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/50 transition-all cursor-pointer font-bold text-sm"
          onChange={(event) => {
            setTeamNumber(Number(event.currentTarget.value));
          }}
          value={teamNumber ?? "none"}
        >
          <option disabled value="none" className="bg-slate-900 text-slate-500">
            Select Team
          </option>

          <optgroup label="Teams with data">
            {actualScoutedTeams.map((team) => (
              <option
                key={team.team_number}
                value={team.team_number}
                className="bg-slate-500 text-slate-200"
              >
                {team.team_number} | {team.nickname}
              </option>
            ))}
          </optgroup>

          <optgroup label="Teams without data">
            {otherTeams.map((team) => (
              <option
                key={team.team_number}
                value={team.team_number}
                className="bg-red-900 text-slate-200"
              >
                {team.team_number} | {team.nickname}
              </option>
            ))}
          </optgroup>
        </select>

        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 1L5 5L9 1" />
          </svg>
        </div>
      </div>
      <RecencyInput recency={recency} setRecency={setRecency} />
    </div>
  );
};

interface RecencyInputProps {
  recency: number | undefined;
  setRecency: (recency: number | null) => void;
}

export const RecencyInput: FC<RecencyInputProps> = ({
  recency,
  setRecency,
}) => (
  <div className="relative">
    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500/50">
      <FaRegClock size={16} />
    </div>
    <input
      onChange={(event) => {
        setRecency(
          event.currentTarget.value ? Number(event.currentTarget.value) : null,
        );
      }}
      value={recency === EMPTY_INPUT ? undefined : recency}
      type="number"
      className="w-20 pl-10 pr-2 py-3 bg-slate-950/50 border border-white/5 rounded-xl text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/50 transition-all font-mono"
    />
  </div>
);
