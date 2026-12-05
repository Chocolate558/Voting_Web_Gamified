import { Routes, Route } from "react-router";
import LandingPage from "./pages/UserPages/LandingPage";
import LoginPage from "./pages/SharedPages/Login";
import VotingPage from "./pages/UserPages/VotingPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />}/>
      <Route path="/voting" element={<VotingPage />}/>
    </Routes>
  );
}

export default App;
