import { useState } from "react";
import type { Bet, BetOption, PublicUser } from "@repo/polyblitz-types";
import { BackendURL } from "./../App";
import axios from "axios";

interface BetProps {
  bets: Bet[];
  user: PublicUser | null;
}
export function AdminPage({ bets, user }: BetProps) {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, string>
  >({});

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

      const response = await axios.post(
        `${BackendURL}/admin/bets/${id}/resolve`,
        option,
      );

      console.log(response.data);
    } catch (error) {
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
  );
}
