import { useEffect, useState } from "react";
import axios from "axios";
import type { User } from "@repo/polyblitz-types";
import { BackendURL } from "../App";

export function Leaderboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get(`${BackendURL}/Leaderboard/leaderboard`)
      .then((res) => setUsers(res.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <ol>
      {users.map((user) => (
        <li key={user.id}>
          {user.name}: ${user.money}
        </li>
      ))}
    </ol>
  );
}
