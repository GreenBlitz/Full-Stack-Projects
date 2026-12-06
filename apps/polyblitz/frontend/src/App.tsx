// בס"ד
import { useEffect, useState, type FC } from "react";
import { AddUser } from "./pages/SignUp";
import { Login } from "./pages/LogIn";
import type { PublicUser, Bet } from "@repo/polyblitz-types";
import { BetsPage } from "./pages/Bets";
import axios from "axios";
import { AddBet } from "./pages/AddBetPage";
import { AdminPage } from "./AdminPage";
import { Leaderboard } from "./pages/LeaderBoard";

export const BackendURL = import.meta.env.VITE_API_URL;

const App: FC = () => {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const waitForBackend = async () => {
      while (active) {
        try {
          await axios.get(`${BackendURL}/api/health`);
          return true;
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      return false;
    };

    const fetchBets = async () => {
      try {
        const { data } = await axios.get<Bet[]>(`${BackendURL}/Bet/bets`);
        if (active) setBets(data);
      } catch (error: unknown) {
        console.error("Could not load bets:", error);
        alert("Something went wrong. Try again later.");
      } finally {
        if (active) setLoading(false);
      }
    };

    const initialize = async () => {
      if (await waitForBackend()) {
        await fetchBets();
      }
    };

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p>Starting backend please wait a minute</p>;

  return (
    <>
      <BetsPage user={user} bets={bets} />
      <AddUser onSignUp={setUser} />
      <Login onLogin={setUser} />
      <AdminPage bets={bets} user={user} />
      <AddBet />
      <Leaderboard />
      <BetsPage bets={bets} user={user} />
      {user && <p>welcome to polyblitz: {user.name}</p>}
    </>
  );
};

export default App;
