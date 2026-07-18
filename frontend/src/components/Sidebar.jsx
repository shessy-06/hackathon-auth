import React from 'react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'projects', label: 'Projects & Requirements', icon: '📁' },
    { id: 'bugs', label: 'Bug Tracking', icon: '🐛' },
  ];

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col min-h-screen">
      <div className="mb-10">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
          DevWorkspace
        </h1>
        <p className="text-xs text-slate-500 mt-1">Unified Engineering Portal</p>
      </div>

      <nav className="flex-1 space-y-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === tab.id 
                ? 'bg-indigo-500/10 text-indigo-400 shadow-[inset_4px_0_0_0_rgba(99,102,241,1)]' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="font-medium text-sm">{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="pt-6 border-t border-slate-800">
        <button 
          onClick={() => {
            localStorage.removeItem('access_token');
            window.location.href = '/login';
          }}
          className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-rose-400 transition-colors"
        >
          <span className="text-xl">🚪</span>
          <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
