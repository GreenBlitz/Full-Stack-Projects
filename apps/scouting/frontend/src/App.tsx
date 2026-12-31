// בס"ד
import type { FC } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Leaderboard } from "./scouter/pages/Leaderboard";
import { RobotBrokePage } from "./scouter/pages/RobotBrokePage";
import { ScoutedMatches } from "./scouter/pages/ScoutedMatches";
import { ScoutingPass } from "./scouter/pages/scouting-pass/ScoutingPass";
import { ScoutMatch } from "./scouter/pages/ScoutMatch";
import SettingsPage from "./scouter/pages/settings/SettingsPage";
import { PitManageTab } from "./scouter/pit-scout/PitManageTab";
import { PitScoutTab } from "./scouter/pit-scout/PitScoutTab";
import { SuperScoutTab } from "./scouter/pages/super-scout/SuperScoutTab";
import { StrategyNavigationBar } from "./strategy/navbar/StrategyNavBar";
import { CompareTwo } from "./strategy/tabs/compare/CompareTwo";
import { MatchForecast } from "./strategy/tabs/forecast/MatchForecast";
import { GeneralDataTable } from "./strategy/tabs/general-table/GeneralDataTable";
import { Picklist } from "./strategy/tabs/picklist/Picklist";
import { TeamTab } from "./strategy/tabs/team/TeamTab";
import { Tinder } from "./strategy/tabs/tinder/Tinder";

export const API_URL = import.meta.env.VITE_API_URL;

const App: FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/strategy" replace />} />

      <Route path="/pit" element={<PitScoutTab />} />
      <Route path="/broke" element={<RobotBrokePage />} />
      <Route path="/pit/manage" element={<PitManageTab />} />
      <Route path="/scout" element={<ScoutMatch />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/scouting-pass" element={<ScoutingPass />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/strategy" element={<StrategyNavigationBar />}>
        <Route path="team" element={<TeamTab />} />
        <Route path="general" element={<GeneralDataTable filters={{}} />} />
        <Route path="forecast" element={<MatchForecast />} />
        <Route path="compare" element={<CompareTwo />} />
        <Route path="super" element={<SuperScoutTab />} />
        <Route path="tinder" element={<Tinder />} />
        <Route path="picklist" element={<Picklist />} />
      </Route>
      <Route path="*" element={<ScoutedMatches />} />
    </Routes>
  );
};
export default App;
