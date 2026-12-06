import { Routes, Route } from "react-router";
import LandingPage from "./pages/UserPages/LandingPage";
import LoginPage from "./pages/SharedPages/Login";
import VotingPage from "./pages/UserPages/VotingPage";
import NotFound from "./NotFound";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />}/>
      <Route path="/voting" element={<VotingPage />}/>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
