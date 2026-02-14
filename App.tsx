
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import ImageGenerator from './components/ImageGenerator';
import LiveSession from './components/LiveSession';
import UsageAnalytics from './components/UsageAnalytics';
import { AppView } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.CHAT);

  const renderView = () => {
    switch (currentView) {
      case AppView.CHAT:
        return <ChatInterface />;
      case AppView.IMAGES:
        return <ImageGenerator />;
      case AppView.LIVE:
        return <LiveSession />;
      case AppView.ANALYTICS:
        return <UsageAnalytics />;
      default:
        return <ChatInterface />;
    }
  };

  const getViewTitle = () => {
    switch (currentView) {
      case AppView.CHAT: return "Multimodal Chat Studio";
      case AppView.IMAGES: return "Creative Image Synthesis";
      case AppView.LIVE: return "Real-time Voice Interface";
      case AppView.ANALYTICS: return "Usage & Performance";
      default: return "AI Studio";
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-200 overflow-hidden">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full pointer-events-none -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-600/5 blur-[100px] rounded-full pointer-events-none -ml-32 -mb-32"></div>

        <header className="px-8 py-6 flex items-center justify-between relative z-10 border-b border-slate-900 bg-slate-950/50 backdrop-blur-md">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">{getViewTitle()}</h1>
            <p className="text-sm text-slate-400 mt-0.5">Powered by Gemini 3 & 2.5 Series Models</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-full">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow shadow-emerald-500/50"></div>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Gemini API Online</span>
            </div>
            
            <button className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 transition-colors">
              <i className="fas fa-bell"></i>
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-700 bg-slate-800">
              <img src="https://picsum.photos/seed/user/100/100" alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        <section className="flex-1 p-8 overflow-hidden relative z-10">
          <div className="h-full max-w-7xl mx-auto">
            {renderView()}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
