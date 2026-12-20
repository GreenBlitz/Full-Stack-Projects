// בס"ד
import { type FC } from "react";
import { LogAdder } from "./log_adder/LogAdder.tsx";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DataViewer } from "./data_viewer/DataViewer.tsx";
import { Navbar } from "@repo/common";
import type { PageProps } from "@repo/common";

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:4590/api/v1";

const pages: PageProps[] = [
  { name: "View", url: "/view", component: <DataViewer /> },
  { name: "Add", url: "/add", component: <LogAdder /> },
];
const App: FC = () => {
  return (
    <BrowserRouter>
      <Navbar pages={pages} />
      <Routes>
        <Route path="/*" element={<Navigate to={pages[0].url || "/"} />} />
        {pages.map((page) => (
          <Route path={page.url} element={page.component} />
        ))}
      </Routes>
    </BrowserRouter>
  );
};

export default App;
