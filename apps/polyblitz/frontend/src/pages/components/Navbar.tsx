import { BrowserRouter as Router, Route, Link, Routes } from "react-router-dom";
import type { User } from "@repo/polyblitz-types";

const Navbar = (setUser: (user: User | null) => any) => {
  return (
    <ul>
      <li>
        <Link to="/bets">Bets</Link>
      </li>
      <li>
        <Link to="/create">Create Bet</Link>
      </li>
      <li>
        <Link to="/admin">Admin</Link>
      </li>
      <li>
        <button onClick={setUser(null)}>Disconnnect</button>
      </li>
    </ul>
  );
};

export default Navbar;
