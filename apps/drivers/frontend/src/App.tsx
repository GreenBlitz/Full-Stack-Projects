// בס"ד
import { type FC } from "react";
import { LogAdder } from "./log_adder/LogAdder.tsx";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DataViewer } from "./data_viewer/DataViewer.tsx";

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:4590/api/v1";

const App: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/view" />} />

        <Route path={"/view"} element={<DataViewer />} />
        <Route path={"/add"} element={<LogAdder />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
