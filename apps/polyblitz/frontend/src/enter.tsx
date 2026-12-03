import { useState, useEffect } from "react";
import type { Bet } from "@repo/polyblitz-types";
import axios from "axios";

export function Enter() {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, string>
  >({});

  const [bets, setBets] = useState<Bet[]>([]);

  async function postBets(betId: number, option: string) {
    try {
      const response = await axios.post(
        `http://localhost:4590/api/bets/${betId}/wagers`,
        {
          userID: 2,
          amountWagered: 10,
          option: option,
        },
      );

      console.log(response.data);
    } catch (error) {
      console.error("Failed to place wager:", error);
    }
  }

  async function getBets() {
    try {
      const response = await axios.get<Bet[]>("http://localhost:4590/Bet/bets");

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
      <h1>Pending questions</h1>

      {bets.map((bet) => (
        <div key={bet.id}>
          <h2>{bet.title}</h2>
          <p>{bet.description}</p>

          <button
            onClick={() => {
              setSelectedOptions({
                ...selectedOptions,
                [bet.id]: "optionOne",
              });

              postBets(bet.id, "optionOne");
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

              postBets(bet.id, "optionTwo");
            }}
          >
            {bet.optionTwo.title}
          </button>
        </div>
      ))}
    </div>
  );
}
