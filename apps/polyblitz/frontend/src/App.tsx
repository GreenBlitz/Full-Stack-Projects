// בס"ד
import { useEffect, useState, type FC } from "react";
import { AddUser } from "./pages/SignUp";
import { Login } from "./pages/LogIn";
import { BrowserRouter as Router, Route, Routes, Link } from "react-router-dom";
import Navbar from "./pages/components/Navbar";
export const FrontEndURL = "http://localhost:4590";
import type { PublicUser, Bet } from "@repo/polyblitz-types";
import { BetsPage } from "./pages/Bets";
import axios from "axios";
import { AddBet } from "./pages/AddBetPage";
import { AdminPage } from "./pages/AdminPage";

export const BackendURL = import.meta.env.VITE_API_URL;

const App: FC = () => {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);

  useEffect(() => {
    axios
      .get<Bet[]>(`${BackendURL}/Bet/bets`)
      .then(({ data }) => setBets(data))
      .catch((error: unknown) => {
        console.error("Could not load bets:", error);
      });
  }, []);

  return (
    <>
      {!user ? (
        <>
          <AddUser onSignUp={setUser}></AddUser>
          <Login onLogin={setUser}></Login>
        </>
      ) : (
        <Router>
          <Navbar />
          <Routes>
            <Route path="/*" element={<BetsPage user={user} bets={bets} />} />
            <Route
              path="/bets"
              element={<BetsPage user={user} bets={bets} />}
            />
            <Route path="/create" element={<AddBet />} />
            {/* <Route path="/leaderboard" element={< />} /> */}
            <Route
              path="/admin"
              element={user.isAdmin && <AdminPage user={user} bets={bets} />}
            />
          </Routes>
        </Router>
      )}
      {user && <p>welcome to polyblitz: {user.name}</p>}
    </>
  );
};
export default App;
