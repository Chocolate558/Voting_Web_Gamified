import { Routes, Route, Navigate } from "react-router";
import LandingPage from "./pages/UserPages/LandingPage";
import VotingPage from "./pages/UserPages/VotingPage";
import NotFound from "./NotFound";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { RedirectedRoute } from "./components/auth/RedirectRoute";
import LoginPage from "./pages/SharedPages/Login";

import AdminLayout from "./pages/AdminPages/AdminLayout";
import Dashboard from "./pages/AdminPages/Dashboard";
import Candidates from "./pages/AdminPages/Candidates";
import Voters from "./pages/AdminPages/Voters";
import Results from "./pages/AdminPages/Results";
import NotAuthorized from "./NotAuthorized";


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
        <ProtectedRoute to="votingPage">
          <VotingPage />
        </ProtectedRoute>
      } />

      {/* Admin: layout route + children */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute to="adminPage">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="voters" element={<Voters />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="results" element={<Results />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
      
      <Route path="notauthorized" element={<NotAuthorized />}/>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;