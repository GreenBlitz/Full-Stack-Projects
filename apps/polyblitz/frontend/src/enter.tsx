import { useState, useEffect } from "react";
import type { Bet } from "@repo/polyblitz-types";
import axios from "axios";

axios.post("http://localhost:4590/api/Bet/bets", {
  title: "Will it gtnh the best mincraft?",
  description: "Another sample bet for testing the API.",
  closesAt: Date.now() + 24 * 60 * 60 * 1000,
  optionOne: {
    title: "Yes",
    wagers: [{ userID: 2, amountWagered: 60 }],
  },
  optionTwo: {
    title: "No",
    wagers: [
      { userID: 1, amountWagered: 10 },
      { userID: 3, amountWagered: 5 },
    ],
  },
  isPending: true,
});

export function Enter() {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, string>
  >({});
  const [bets, setBets] = useState<Bet[]>([]);

  async function postBets() {
    try {
      const response = await axios.post("", selectedOptions);
      console.log(response);
    } catch (error) {
      console.error("Failed to get bets:", error);
    }
  }

  async function getBets() {
    try {
      const response = await axios.get<Bet[]>("http://localhost:4590/api/bets");

      setBets(response.data);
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
            onClick={() =>
              setSelectedOptions({
                ...selectedOptions,
                [bet.id]: "optionOne",
              })
            }
          >
            {bet.optionOne.title}
          </button>

          <button
            onClick={() =>
              setSelectedOptions({
                ...selectedOptions,
                [bet.id]: "optionTwo",
              })
            }
          >
            {bet.optionTwo.title}
          </button>
        </div>
      ))}
    </div>
  );
}
