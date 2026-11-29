// בס"ד
import { useState, type FC } from "react";
import { AddUser } from "./pages/SignUp";
import { Login } from "./pages/LogIn";
import type { PublicUser } from "@repo/polyblitz-types";
import { BrowserRouter as Router, Route, Routes, Link } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";

export const FrontEndURL = "http://localhost:4590";

const App: FC = () => {
  const [user, setUser] = useState<PublicUser | null>(null);
  return (
    <>
      {!user ? (
        <>
          <AddUser onSignUp={setUser}></AddUser>
          <Login onLogin={setUser}></Login>
        </>
      ) : (
        <Router>
          <Navbar />
          <Routes>
            <Route path="/" element={<div>Main Bet Page</div>} />{" "}
            {/*Replace div with page*/}
            <Route path="/bets" element={<div>Main Bet Page</div>} />{" "}
            {/*Replace div with page*/}
            <Route path="/create" element={<div>Create Bet</div>} />{" "}
            {/*Replace div with page*/}
            <Route path="/admin" element={<div>Admin Page</div>} />{" "}
            {/*Replace div with page, make admin only accesible for admins*/}
          </Routes>
        </Router>
      )}
    </>
  );
};
export default App;
