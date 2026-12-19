import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal, SearchModal, ToastStack } from './components/Overlays';
import { GlassBackground3D } from './components/GlassBackground3D';
import { BankQrModal } from './components/BankQrModal';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SkillsMapPage } from './pages/SkillsMapPage';
import { VideoStudioPage } from './pages/VideoStudioPage';
import { HowItWorksPage, PricingPage, ShowcasePage } from './pages/SecondaryPages';
import { StudioPage } from './pages/StudioPage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const { view } = useApp();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#0C0C0C] text-[#D7E2EA]">
      <GlassBackground3D />
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          {view === 'home' ? <HomePage /> : null}
          {view === 'explore' ? <ExplorePage /> : null}
          {view === 'product' ? <ProductDetailPage /> : null}
          {view === 'map' ? <SkillsMapPage /> : null}
          {view === 'videostudio' ? <VideoStudioPage /> : null}
          {view === 'showcase' ? <ShowcasePage /> : null}
          {view === 'how' ? <HowItWorksPage /> : null}
          {view === 'pricing' ? <PricingPage /> : null}
          {view === 'studio' ? <StudioPage /> : null}
          {view === 'admin' ? <AdminPage /> : null}
        </main>
        <Footer />
      </div>
      <SearchModal />
      <AuthModal />
      <BankQrModal />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
