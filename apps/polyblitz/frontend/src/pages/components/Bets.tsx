import type { Bet, PublicUser } from "@repo/polyblitz-types";
import { BetCard } from "./BetCard";
import axios from "axios";
import { BackendURL } from "../../App";

interface BetProps {
  bets: Bet[];
  user: PublicUser | null;
}

type Options = "optionOne" | "optionTwo";

async function BetOnAnOption(
  user: PublicUser | null,
  betId: number,
  amountWagered: number,
  option: Options,
) {
  if (user === null) {
    alert("Please log in before placing a wager.");
    return;
  }
  try {
    const response = await axios.post(
      `${BackendURL}/Bet/bets/${betId}/wagers`,
      {
        userID: user.id,
        amountWagered: amountWagered,
        option: option,
      },
    );
    console.log(response.data);
    alert("bet placed");
  } catch (error) {
    console.error("Could not place wager:", error);
    alert(
      axios.isAxiosError(error) && error.response?.status === 409
        ? "You already wagered on this bet."
        : "Could not place wager. Please try again.",
    );
  }
}

export function BetsPage({ bets, user }: BetProps) {
<<<<<<< HEAD
  const optionOnePrice = 30;
  const optionTwoPrice = 30;
=======
  const [optionOnePrice] = useState<number>(30);
  const [optionTwoPrice] = useState<number>(30);
>>>>>>> origin/master
  return (
    <div className="pb-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Open bets
          </h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-400">
          {bets.filter((bet) => bet.isPending).length} open
        </span>
      </div>

      {bets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
          <p className="text-lg font-semibold text-zinc-200">
            No open bets just yet
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            Check back soon for new bets.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {bets.map((bet) => (
            <div
              key={bet.id}
              className="rounded-2xl border border-white/10 bg-zinc-900/40 p-3 transition hover:border-emerald-400/20"
            >
              <BetCard {...bet} />

              {bet.isPending && (
                <div className="grid gap-3 px-3 pb-3 pt-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      BetOnAnOption(user, bet.id, optionOnePrice, "optionOne")
                    }
                    className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-left transition hover:border-emerald-300/60 hover:bg-emerald-400/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        Back
                      </span>
                      <span className="block truncate font-semibold text-white">
                        {bet.optionOne.title}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-bold text-zinc-950">
                      ${optionOnePrice}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      BetOnAnOption(user, bet.id, optionTwoPrice, "optionTwo")
                    }
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition hover:border-emerald-400/40 hover:bg-emerald-400/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Back
                      </span>
                      <span className="block truncate font-semibold text-white">
                        {bet.optionTwo.title}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-lg border border-white/10 px-3 py-1.5 text-sm font-bold text-zinc-200">
                      ${optionTwoPrice}
                    </span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
