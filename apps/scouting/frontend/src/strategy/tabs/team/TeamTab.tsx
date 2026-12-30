// בס"ד
import type { Match, TeamPageTeamBeeData } from "@repo/scouting_types";
import { useEffect, useState, type FC } from "react";
import { FRC_TEAM_NUMBERS } from "@repo/frc";
import { firstElement } from "@repo/array-functions";
import { TeamSelect } from "./TeamSelect";
import { useLocalStorage } from "@repo/local_storage_hook";
import { fetchTeamNumbers } from "../../api/fetches";
import { StatView } from "../../../../../../../packages/react-components/components/views/StatView";
import { NotesCell, PitScoutResultsTab } from "../pit-scout/TeamPitShow";
import { SuperBarChart } from "./SuperBarChart";
import { ThrowBarChart } from "./ThrowBarChart";
import { API_URL } from "../../../App";

const TEAM_DATA_URL = "/api/v1/teamPage/matches";
const NO_DATA_ON_TEAM_STATUS = 502;

export const allGamesRecency = 100;
export async function fetchTeamData(team: number, recency: number | null) {
  const response = await fetch(
    `${API_URL}${TEAM_DATA_URL}/${recency ?? allGamesRecency}?teamNumber=${team.toString()}`,
  );

  if (response.status === NO_DATA_ON_TEAM_STATUS) {
    alert(`No Data on ${team} yet`);
    return undefined;
  }

  const data: {
    teamPageData: Record<number, TeamPageTeamBeeData>;
  } = await response.json();
  return firstElement(Object.values(data.teamPageData));
}

export const TeamTab: FC = () => {
  const [teamData, setTeamData] = useState<TeamPageTeamBeeData>();
  const [recency, setRecency] = useLocalStorage<number | null>(
    "team/recency",
    null,
  );
  const [teamNumber, setTeamNumber] = useLocalStorage<number | null>(
    "team/teamNumber",
    null,
  );

  const [scoutedTeams, setScoutedTeams] = useState<number[]>();

  useEffect(() => {
    if (!teamNumber || !FRC_TEAM_NUMBERS.includes(teamNumber)) {
      return;
    }
    fetchTeamData(teamNumber, recency).then(setTeamData).catch(alert);
  }, [teamNumber, recency]);

  useEffect(() => {
    fetchTeamNumbers().then(setScoutedTeams).catch(console.error);
  }, []);

  return (
    <div className="flex flex-col text-slate-200 items-center justify-start min-h-screen bg-slate-950 px-4 py-6 w-full">
      <div className="w-full max-w-2xl bg-slate-900/40 backdrop-blur-md border border-white/5 p-4 rounded-2xl mb-4 flex justify-center items-center">
        <TeamSelect
          teamNumber={teamNumber ?? undefined}
          recency={recency ?? undefined}
          setTeamNumber={setTeamNumber}
          setRecency={setRecency}
          scoutedTeams={scoutedTeams ?? []}
        />
      </div>
      <div className="w-full max-w-2xl flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 w-full">
          <StatView
            statContent={teamData?.total.fuelAverage.scored.toFixed(2)}
            statName={"Total Points"}
          />
          <StatView
            statContent={teamData?.auto.fuelAverage.scored.toFixed(2)}
            statName={"Auto Points"}
          />
        </div>

        <PitScoutResultsTab teamNumber={teamNumber} />

        <div className="grid grid-cols-5 gap-4 w-full">
          <StatView
            statContent={teamData?.super.defense?.toFixed(2).toString()}
            statName={"Defense"}
          />
          <StatView
            statContent={teamData?.super.evasion?.toFixed(2).toString()}
            statName={"Evasion"}
          />
          <StatView
            statContent={teamData?.super.driving?.toFixed(2).toString()}
            statName={"Driving"}
          />
          <StatView
            statContent={teamData?.timesStole?.toFixed(2)}
            statName={"Times Stole"}
          />
          <StatView
            statContent={teamData?.qualsRobotBroke.length.toString()}
            statName={"Times Broke"}
          />
        </div>
      </div>
      {teamData && (
        <div className="w-full max-w-2xl my-5">
          <SuperBarChart superData={teamData.super} />
        </div>
      )}
      {teamData && (
        <div className="w-full max-w-2xl my-5">
          <ThrowBarChart
            periodData={teamData.total}
            max={400}
            title="Full Game"
            brokenMatches={teamData.qualsRobotBroke}
          />
        </div>
      )}
      {teamData && (
        <div className="w-full max-w-2xl my-5">
          <ThrowBarChart
            periodData={teamData.auto}
            max={70}
            title="Auto"
            brokenMatches={teamData.qualsRobotBroke}
          />
        </div>
      )}
      {teamData && (
        <div>
          <NotesCell notes={teamData.notes} />
        </div>
      )}
    </div>
  );
};
