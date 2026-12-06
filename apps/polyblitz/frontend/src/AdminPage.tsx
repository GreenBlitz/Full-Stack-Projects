import { useState, useEffect } from "react";
import type { Bet, BetOption } from "@repo/polyblitz-types";
import { BackendURL } from "./App";
import axios from "axios";

export function AdminPage() {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, string>
  >({});

  const [bets, setBets] = useState<Bet[]>([]);

  async function postPickedOption(id: number, option: BetOption) {
    try {
      const response = await axios.post(
        `${BackendURL}/admin/bets/${id}/resolve`,
        option,
      );

      console.log(response.data);
    } catch (error) {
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
      <h1>Pending Bets</h1>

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

              postPickedOption(bet.id, "optionOne");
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

              postPickedOption(bet.id, bet.optionTwo);
            }}
          >
            {bet.optionTwo.title}
          </button>
        </div>
      ))}
    </div>
  );
}
