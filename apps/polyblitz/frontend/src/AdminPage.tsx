<<<<<<< HEAD
import { useState, useEffect } from "react";
import type { Bet, BetOption } from "@repo/polyblitz-types";
import { BackendURL } from "./App";
import axios from "axios";

export function AdminPage() {
=======
import { useState } from "react";
import type { Bet, BetOption, PublicUser } from "@repo/polyblitz-types";
import { BackendURL } from "./App";
import axios from "axios";

interface BetProps {
  bets: Bet[];
  user: PublicUser | null;
}
export function AdminPage({ bets, user }: BetProps) {
>>>>>>> origin/master
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, string>
  >({});

<<<<<<< HEAD
  const [bets, setBets] = useState<Bet[]>([]);

  async function postPickedOption(id: number, option: BetOption) {
    try {
=======
  async function postPickedOption(
    id: number,
    option: BetOption,
    user: PublicUser | null,
  ) {
    if (user === null) {
      alert("Please log in before resolving.");
      return;
    }

    try {
      const { data: requestedUser } = await axios.get<PublicUser>(
        `${BackendURL}/Users/User/${user.id}`,
      );
      if (!requestedUser.isAdmin) {
        alert("Only admins can resolve bets.");
        return;
      }

>>>>>>> origin/master
      const response = await axios.post(
        `${BackendURL}/admin/bets/${id}/resolve`,
        option,
      );

      console.log(response.data);
    } catch (error) {
<<<<<<< HEAD
      console.error("Failed to place wager:", error);
    }
  }

  async function getBets() {
    try {
      const response = await axios.get<Bet[]>(`${BackendURL}/Bet/bets`);
      setBets(response.data);
      console.log(response.data);
    } catch (error) {
      console.error("Failed to get bets:", error);
    }
  }

  useEffect(() => {
    getBets();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-400">
          Admin
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Resolve bets
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          Choose the outcome that won for each pending bet.
        </p>
      </div>

      {bets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center text-sm text-zinc-500">
          No bets are waiting to be resolved.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {bets.map((bet) => (
            <article
              key={bet.id}
              className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl shadow-black/20"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <h3 className="text-xl font-bold text-white">{bet.title}</h3>
                <span className="shrink-0 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-200">
                  Pending
                </span>
              </div>
              <p className="mb-6 text-sm leading-6 text-zinc-400">
                {bet.description}
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={selectedOptions[bet.id] === "optionOne"}
                  onClick={() => {
                    setSelectedOptions({
                      ...selectedOptions,
                      [bet.id]: "optionOne",
                    });

                    postPickedOption(bet.id, bet.optionOne);
                  }}
                  className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-left font-semibold text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-400/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 aria-pressed:border-emerald-300 aria-pressed:bg-emerald-400/20"
                >
                  {bet.optionOne.title}
                </button>

                <button
                  type="button"
                  aria-pressed={selectedOptions[bet.id] === "optionTwo"}
                  onClick={() => {
                    setSelectedOptions({
                      ...selectedOptions,
                      [bet.id]: "optionTwo",
                    });

                    postPickedOption(bet.id, bet.optionTwo);
                  }}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left font-semibold text-zinc-200 transition hover:border-emerald-400/40 hover:bg-emerald-400/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 aria-pressed:border-emerald-300 aria-pressed:bg-emerald-400/20"
                >
                  {bet.optionTwo.title}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
=======
      console.error("Failed to resolve bet:", error);
    }
  }

  return (
    <>
      <h1>Pending Bets</h1>

      {bets.map((bet) => (
        <>
          {" "}
          key={bet.id}
          <h2>{bet.title}</h2>
          <p>{bet.description}</p>
          <button
            onClick={() => {
              setSelectedOptions({
                ...selectedOptions,
                [bet.id]: "optionOne",
              });

              postPickedOption(bet.id, bet.optionOne, user);
            }}
          >
            {bet.optionOne.title}
          </button>
          <button
            onClick={() => {
              setSelectedOptions({
                ...selectedOptions,
                [bet.id]: "optionTwo",
              });

              postPickedOption(bet.id, bet.optionTwo, user);
            }}
          >
            {bet.optionTwo.title}
          </button>
        </>
      ))}
    </>
>>>>>>> origin/master
  );
}
