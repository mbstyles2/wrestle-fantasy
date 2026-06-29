import { useLeagueStore } from './hooks/useLeagueStore';
import { BackgroundAtmosphere } from './components/BackgroundAtmosphere';
import { Header } from './components/Header';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { NewsTicker } from './components/NewsTicker';
import { StableView } from './components/StableView';
import { MarketView } from './components/MarketView';
import { SimulationView } from './components/SimulationView';
import { StandingsView } from './components/StandingsView';
import { CareerSimView } from './components/CareerSimView';
import { LoginRegisterView } from './components/LoginRegisterView';

export default function App() {
  const store = useLeagueStore();

  if (!store.isLoggedIn) {
    return (
      <LoginRegisterView 
        onLogin={store.login} 
        onRegister={store.register} 
      />
    );
  }

  return (
    <div className="w-full h-screen bg-[#020204] text-white font-sans overflow-hidden flex flex-col relative">
      {/* Background Atmospheric Blur */}
      <BackgroundAtmosphere />

      {/* Toast Notification Bar */}
      {store.notification && (
        <div className="absolute top-18 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-red-600 via-orange-600 to-red-600 text-white px-6 py-2.5 rounded-xl shadow-2xl border border-white/20 flex items-center gap-3 text-xs font-bold uppercase tracking-wider animate-bounce">
          <span>🔔 {store.notification}</span>
          <button
            onClick={store.clearNotification}
            className="ml-2 w-5 h-5 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center text-[10px]"
          >
            &times;
          </button>
        </div>
      )}

      {/* Top Navigation Header */}
      <Header
        currentTab={store.currentTab}
        onSelectTab={store.setCurrentTab}
        budget={store.stable.budget}
        managerName={store.stable.managerName}
        onResetData={store.resetAllData}
        onLogout={store.logout}
      />

      {/* Main Three-Column Application Layout */}
      <main className="flex-1 flex overflow-hidden z-10 w-full relative">
        {/* Left Sidebar: Active Stable Roster & Wildcard */}
        <LeftSidebar
          stable={store.stable}
          wrestlers={store.wrestlers}
          onSelectTab={store.setCurrentTab}
          onToggleWildcard={store.toggleWildcard}
        />

        {/* Middle Column: Active Tab Content */}
        {store.currentTab === 'stable' && (
          <StableView
            stable={store.stable}
            wrestlers={store.wrestlers}
            onSetCaptain={store.setCaptain}
            onSellWrestler={store.sellWrestler}
            onSelectTab={store.setCurrentTab}
          />
        )}

        {store.currentTab === 'market' && (
          <MarketView
            wrestlers={store.wrestlers}
            stable={store.stable}
            onBuyWrestler={store.buyWrestler}
            onSellWrestler={store.sellWrestler}
          />
        )}

        {store.currentTab === 'simulation' && (
          <SimulationView
            lastMatch={store.lastSimulatedMatch}
            onSimulate={store.simulateMatchWeek}
            stable={store.stable}
            matchTypes={store.matchTypes}
            currentWeek={store.currentWeek}
          />
        )}

        {store.currentTab === 'standings' && (
          <StandingsView
            leaderboard={store.leaderboard}
            stable={store.stable}
          />
        )}

        {store.currentTab === 'career' && (
          <CareerSimView
            careerSim={store.careerSim}
            wrestlers={store.wrestlers}
            onStartCareer={store.startCareerSim}
            onAdvanceWeek={store.advanceCareerWeek}
            onToggleAuto={store.toggleAutoCareer}
          />
        )}

        {/* Right Sidebar: Market Surges & Career Sim Status Widget */}
        <RightSidebar
          wrestlers={store.wrestlers}
          careerSim={store.careerSim}
          onSelectTab={store.setCurrentTab}
        />
      </main>

      {/* Bottom Breaking News Ticker */}
      <NewsTicker news={store.news} />
    </div>
  );
}
