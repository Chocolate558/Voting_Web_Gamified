import { Routes, Route } from "react-router";
import LandingPage from "./pages/UserPages/LandingPage";
import VotingPage from "./pages/UserPages/VotingPage";
import NotFound from "./NotFound";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import LoginPage from "./pages/SharedPages/Login";
import { RedirectedRoute } from "./components/auth/RedirectRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={
        <RedirectedRoute>
          <LoginPage />
        </RedirectedRoute>
      } />

      <Route path="/voting" element={
        <ProtectedRoute>
          <VotingPage />
        </ProtectedRoute>
      }/>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
