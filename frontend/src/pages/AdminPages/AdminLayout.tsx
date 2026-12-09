import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { CandidateProvider } from "../../store/CandidateStore";
import Sidebar from "../../components/AdminComponents/Sidebar";
import Topbar from "../../components/AdminComponents/Topbar";
import ConfirmDialog from "../../components/AdminComponents/ConfirmDialog";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const closeModal = () => {
    setIsModalVisible(false);
  };

  useEffect(() => {
    if (!isModalVisible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalVisible]);

  const handlePauseVoting = () => {

    // Replace with your actual pause voting action / API call
    console.log("Voting session paused");
    closeModal();
  };

  return (
    <CandidateProvider>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
          <Topbar
            onMenu={() => setSidebarOpen(true)}
            toggleVotingStatus={() => setIsModalVisible(true)}
          />
          <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>

        {isModalVisible &&
          <ConfirmDialog 
            title="Pause Voting Session"
            message="This action will temporarily pause voting session."
            confirmPharse="PAUSE"
            confirmLabel="Pause Voting"
            handleAction={handlePauseVoting}
            closeModal={() => setIsModalVisible(false)}
          />
        }
      </div>
    </CandidateProvider>
  );
}
