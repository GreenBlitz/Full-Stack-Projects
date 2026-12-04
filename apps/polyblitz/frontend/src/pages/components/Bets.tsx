import type { Bet, PublicUser } from "@repo/polyblitz-types";
import { BetCard } from "./BetCard";
import axios from "axios";
import { BackendURL } from "../../App";
import { useState } from "react";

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
  const [optionOnePrice, setOptionOnePrice] = useState<number>(30);
  const [optionTwoPrice, setOptionTwoPrice] = useState<number>(30);

  async function updatePrices() {
    console.log("Task executed at:", new Date().toLocaleTimeString());
  }

  const intervalId: ReturnType<typeof setInterval> = setInterval(
    updatePrices,
    60000,
  );
  return (
    <div>
      {bets.map((bet) => (
        <div key={bet.id}>
          <BetCard {...bet} />

          {bet.isPending && (
            <>
              <button
                onClick={() =>
                  BetOnAnOption(user, bet.id, optionOnePrice, "optionOne")
                }
              >
                bet on {bet.optionOne.title} ${optionOnePrice}
              </button>
              <button
                onClick={() =>
                  BetOnAnOption(user, bet.id, optionTwoPrice, "optionTwo")
                }
              >
                bet on {bet.optionTwo.title} ${optionTwoPrice}
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
