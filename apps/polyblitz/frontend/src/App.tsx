// בס"ד
import { useEffect, useState, type FC } from "react";
import { AddUser } from "./pages/SignUp";
import { Login } from "./pages/LogIn";
import type { PublicUser, Bet } from "@repo/polyblitz-types";
import { BetsPage } from "./pages/components/Bets";
import axios from "axios";
import { AddBet } from "./pages/AddBetPage";
import { AdminPage } from "./AdminPage";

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
<<<<<<< HEAD
    <div className="min-h-screen text-zinc-100">
      <main className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <section id="bets" className="scroll-mt-24">
          <BetsPage user={user} bets={bets} />
        </section>

        <section
          id="account"
          className="scroll-mt-24 border-t border-white/10 py-14"
        >
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
              Join the action
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Your account
            </h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <AddUser onSignUp={setUser} />
            <Login onLogin={setUser} />
          </div>
        </section>

        <section
          id="create"
          className="scroll-mt-24 border-t border-white/10 py-14"
        >
          <AddBet />
        </section>

        <section
          id="admin"
          className="scroll-mt-24 border-t border-white/10 py-14"
        >
          <AdminPage />
        </section>
      </main>
      <footer className="border-t border-white/10 px-5 py-6 text-center text-xs text-zinc-600">
        POLYBLITZ <span className="px-1 text-emerald-500">/</span> Call it
        confidently.
      </footer>
    </div>
=======
    <>
      <BetsPage user={user} bets={bets} />
      <AddUser onSignUp={setUser} />
      <Login onLogin={setUser} />
      <AdminPage bets={bets} user={user} />
      <AddBet />
      {user && <p>welcome to polyblitz: {user.name}</p>}
    </>
>>>>>>> origin/master
  );
};

export default App;
