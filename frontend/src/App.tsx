/* ============================================================
   src/App.jsx
   ============================================================ */
import { ThemeProvider } from './theme';
import Navbar from './components/NavBar';
import Hero from './components/Hero';
import Highlights from './components/Highlights';
import Schedule from './components/Schedule';
import FAQ from './components/FAQ';
import Footer from './components/Footer';

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-bg text-ink font-body">
        <Navbar />
        <main>
          <Hero />
          <Highlights />
          <Schedule />
          <FAQ />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}