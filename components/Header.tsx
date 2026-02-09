
import React from 'react';
import { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-orange-100 px-4 py-3 sm:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            F
          </div>
          <span className="font-serif text-2xl font-bold text-orange-950 hidden sm:block">FlavorAI</span>
        </div>
        
        <nav className="flex items-center space-x-1 sm:space-x-6">
          {[
            { id: AppTab.DISCOVER, label: 'Discover', icon: '🔍' },
            { id: AppTab.SCAN, label: 'Scan', icon: '📷' },
            { id: AppTab.PLANNER, label: 'Planner', icon: '📅' },
            { id: AppTab.COOK, label: 'Chef', icon: '👨‍🍳' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'bg-orange-100 text-orange-600'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden xs:inline">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
