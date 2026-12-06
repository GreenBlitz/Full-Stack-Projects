// בס"ד
import { useEffect, useState, type FC } from "react";
import { AddUser } from "./pages/SignUp";
import { Login } from "./pages/LogIn";
import type { PublicUser, Bet } from "@repo/polyblitz-types";
import { BetsPage } from "./pages/components/Bets";
import axios from "axios";
import { AddBet } from "./pages/AddBetPage";
import { AdminPage } from "./AdminPage";
import { Leaderboard } from "./pages/LeaderBoard";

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
      <BetsPage user={user} bets={bets} />
      <AddUser onSignUp={setUser} />
      <Login onLogin={setUser} />
      <AdminPage bets={bets} user={user} />
      <AddBet />
      <Leaderboard />
      {user && <p>welcome to polyblitz: {user.name}</p>}
    </>
  );
};

export default App;
