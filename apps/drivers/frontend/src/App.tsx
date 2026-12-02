// בס"ד
import { type FC } from "react";
import { Adder } from "./adder/Adder.tsx";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Viewer } from "./viewer/Viewer.tsx";

export const SERVER_URL = "http://localhost:4590/api/v1";

const App: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/view" />} />

        <Route path={"/view"} element={<Viewer />} />
        <Route path={"/add"} element={<Adder />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
