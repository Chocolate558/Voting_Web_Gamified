import Hero from "./components/Hero";
import DualMarquee from "./components/DoubleMarquee";
import HistoryTimeline from "./components/HistoryTimeline";
import AboutMajor from "./components/AboutMajor";
import UserManual from "./components/UserManual";
import Events from "./components/Events";
import Navbar from "./components/NavBar";
import ReactLenis from "lenis/react";
import Footer from "./components/Footer";

function App() {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-black dark:text-white transition-colors duration-300">
        <Navbar />

        <main>
          <Hero />
          <HistoryTimeline />
          <DualMarquee />
          <AboutMajor />
          <UserManual />
          <Events />
        </main>

        <Footer />
      </div>
    </ReactLenis>
  );
}

export default App;
