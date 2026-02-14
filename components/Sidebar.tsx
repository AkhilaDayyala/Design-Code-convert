
import React from 'react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: AppView.CHAT, icon: 'fa-comment-dots', label: 'AI Chat' },
    { id: AppView.IMAGES, icon: 'fa-wand-magic-sparkles', label: 'Image Studio' },
    { id: AppView.LIVE, icon: 'fa-microphone', label: 'Live Session' },
    { id: AppView.ANALYTICS, icon: 'fa-chart-pie', label: 'Analytics' },
  ];

  return (
    <aside className="w-20 md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col items-center md:items-stretch py-6 transition-all duration-300">
      <div className="px-6 mb-10 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <i className="fas fa-bolt text-white text-xl"></i>
        </div>
        <span className="hidden md:block text-xl font-bold tracking-tight text-slate-100">Lumina Studio</span>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === item.id
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <i className={`fas ${item.icon} text-lg w-6`}></i>
            <span className="hidden md:block font-medium">{item.label}</span>
            {currentView === item.id && (
              <div className="ml-auto hidden md:block w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-glow"></div>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto px-4">
        <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700 hidden md:block">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">Usage Plan</p>
          <div className="flex justify-between items-end mb-1">
            <span className="text-sm font-semibold text-slate-300">Pro Developer</span>
            <span className="text-xs text-indigo-400">85%</span>
          </div>
          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full w-[85%] rounded-full shadow-lg shadow-indigo-500/50"></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
