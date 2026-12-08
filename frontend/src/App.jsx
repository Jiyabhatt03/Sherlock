import { useState } from "react";
import "./App.css";

import Sidebar from "./components/sidebar";
import BackgroundAnimation from "./components/BackgroundAnimation";
import Header from "./components/header";
import Hero from "./components/hero";
import AnalyzeEvidence from "./features/AnalyzeEvidence";
import ConsultSherlock from "./features/ConsultSherlock";
import SherlockScan from "./features/SherlockScan";
import Footer from "./components/footer";
import LandingPage from "./components/LandingPage";

const NAV_ITEMS = [
  { icon: "ti-file-search", label: "Analyze Evidence" },
  { icon: "ti-spy", label: "Consult Sherlock" },
  { icon: "ti-scan", label: "Sherlock Scan" },
];

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeNav, setActiveNav] = useState(0);
  const [guestMode, setGuestMode] = useState(false);
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);

  if (!guestMode && !user) {
    return (

      <LandingPage
        showLogin={showLogin}
        setShowLogin={setShowLogin}
        enterGuest={() => setGuestMode(true)}
        loginSuccess={(loggedUser) => setUser(loggedUser)}
      />
    );
  }



  return (

    <div className={`app ${isDark ? "dark" : "light"}`}>

      <BackgroundAnimation isDark={isDark} />

      <div className="layout">

        <Sidebar
          isDark={isDark}
          setIsDark={setIsDark}
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          NAV_ITEMS={NAV_ITEMS}
          guestMode={guestMode}
          user={user}
          logout={() => {
            setUser(null);
            setGuestMode(false);
            setActiveNav(0);
          }}
        />
        <main className="main">

          <Header
            activeNav={activeNav}
            NAV_ITEMS={NAV_ITEMS}
          />

          <Hero />

          {activeNav === 0 && (
            <AnalyzeEvidence />
          )}

          {activeNav === 1 && (
            <ConsultSherlock
              user={user}
              guestMode={guestMode}
            />
          )}

          {activeNav === 2 && (
            <SherlockScan
              user={user}
              guestMode={guestMode}
              goToLogin={() => {
                setGuestMode(false);
                setShowLogin(true);
              }}
            />
          )}

          <Footer />

        </main>

      </div>
    </div>
  );
}