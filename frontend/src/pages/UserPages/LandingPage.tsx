import Navbar from "../../components/UserComponents/NavBar";
import Hero from "../../components/UserComponents/Hero";
import HistoryTimeline from "../../components/UserComponents/HistoryTimeline";
import DualMarquee from "../../components/UserComponents/DoubleMarquee";
import AboutMajor from "../../components/UserComponents/AboutMajor";
import UserManual from "../../components/UserComponents/UserManual";
import Events from "../../components/UserComponents/Events";
import Footer from "../../components/UserComponents/Footer";
import ReactLenis from "lenis/react";
import type { MouseEvent } from "react";
import { useNavigate } from "react-router";
import SpiderLilyField from "../../components/UserComponents/PixelFlower";

// Redesign NavBar -> (1) Replace light/dark toggle with something else
//                    (2) Change Menu items to appropriate ones
//                    (3) Rotating Text animation when hover over menu items
// Redesign Footer -> Flowers that sway with mouse or on hover and game characters
// Redesign HistoryTimeline -> mobile view sucks and is a laggy in mobile view
// Add floating game items all over the page
// Redesign AboutMajor(Optional)
// Add a Top button which on clicked route user back to top

function LandingPage() {
  const navigate = useNavigate();

  function toVotingPage(event: MouseEvent<HTMLElement>) {
    event.preventDefault();
    navigate("/voting");
  }

  function toGamePage(event: MouseEvent<HTMLElement>) {
    event.preventDefault();
    console.log("Navigate to Game Page");
  }

  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      <div className="min-h-screen bg-[#F4F1EA] dark:bg-gray-950 text-black dark:text-white transition-colors duration-300">
        <Navbar isLogin={true} />

        <main>
          <Hero toVotingPage={toVotingPage} toGamePage={toGamePage} />
          <HistoryTimeline />
          <DualMarquee />
          <AboutMajor />
          <UserManual />
          <Events />
        </main>

        <SpiderLilyField />
        <Footer toVotingPage={toVotingPage} toGamePage={toGamePage}/>
      </div>
    </ReactLenis>
  );
}

export default LandingPage;
