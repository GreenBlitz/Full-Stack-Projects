// בס"ד
import { type FC } from "react";
import { LogAdder } from "./log_adder/LogAdder.tsx";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DataViewer } from "./data_viewer/DataViewer.tsx";
import { Navbar, type NavbarProps } from "./Navbar/Navbar.tsx";

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:4590/api/v1";

const pages: { pageName: string; pageURL: string }[] = [
  { pageName: "View", pageURL: "/view" },
  { pageName: "Add", pageURL: "/add" },
];
const App: FC = () => {
  return (
    <BrowserRouter>
      <Navbar pages={pages} />
      <Routes>
        <Route path="/*" element={<Navigate to="/view" />} />
        <Route path={"/view"} element={<DataViewer />} />
        <Route path={"/add"} element={<LogAdder />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
