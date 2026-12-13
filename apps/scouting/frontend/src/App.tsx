// בס"ד
import type { FC } from "react";
import { ScoutMatch } from "./scouter/pages/ScoutMatch";
import { Navigate, Route, Routes } from "react-router-dom";
import { ScoutedMatches } from "./scouter/pages/ScoutedMatches";
import { TeamTab } from "./strategy/tabs/team/TeamTab";
import { MatchForecast } from "./strategy/tabs/forecast/MatchForecast";
import { GeneralDataTable } from "./strategy/tabs/GeneralDataTable";
import { CompareTwo } from "./strategy/tabs/CompareTwo";
import { Leaderboard } from "./scouter/pages/Leaderboard";
import SettingsPage from "./scouter/pages/SettingsPage";
import { StrategyNavigationBar } from "./strategy/components/StrategyNavBar";
import { SuperScoutTab } from "./strategy/tabs/super-scout/SuperScoutTab";
import { Tinder } from "./strategy/tabs/Tinder";
import { PitScoutTab } from "./strategy/tabs/pit-scout/PitScoutTab";
import { Picklist } from "./strategy/tabs/picklist/Picklist";
import { PitManageTab } from "./strategy/tabs/pit-scout/PitManageTab";
import { RobotBrokePage } from "./scouter/pages/RobotBrokePage";
import { ScoutingPass } from "./scouter/pages/ScoutingPass";

export const API_URL = import.meta.env.VITE_API_URL;

//blablabla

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
