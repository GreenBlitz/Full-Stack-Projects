import type { Bet, PublicUser } from "@repo/polyblitz-types";
import { BetCard } from "./components/BetCard";
import axios from "axios";
import { BackendURL } from "../App";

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
  const optionOnePrice = 30;
  const optionTwoPrice = 30;
  return (
    <div>
      {bets
        .filter((bet) => bet.closesAt > Date.now())
        .map((bet) => (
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
