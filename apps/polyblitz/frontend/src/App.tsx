// בס"ד
import { BrowserRouter as Router, Route, Link, Routes } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";

const App: any = () => {
  const [user, setUser] = useState<PublicUser | null>(null);
  return (
    <>
      <AddUser onSignUp={setUser}></AddUser>
      <Login onLogin={setUser}></Login>
      {user && <p>welcome to polyblitz: {user.name}</p>}
      <Router>
        <Navbar/>
        <Routes>
          <Route path="/bets" element={<div>Main Bet Page</div>}/> {/*Replace div with page*/}
          <Route path="/create" element={<div>Create Bet</div>}/> {/*Replace div with page*/}
          <Route path="/admin" element={<div>Admin Page</div>}/> {/*Replace div with page, make admin only accesible for admins*/}
        </Routes>
      </Router>
    </>
  );
};
export default App;
