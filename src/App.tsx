import React, { useState } from 'react';
import { Calendar, MessageSquare, ListTodo, Settings } from 'lucide-react';
import CalendarView from './components/CalendarView';
import ChatAssistant from './components/ChatAssistant';
import ReminderList from './components/ReminderList';
import SettingsModal from './components/SettingsModal';
import { useSettings } from './context/SettingsContext';
import clsx from 'clsx';

import PermissionGate from './components/PermissionGate';
import DeveloperModal from './components/DeveloperModal';

function App() {
  const [activeTab, setActiveTab] = useState<'calendar' | 'chat' | 'list'>('calendar');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);
  const { t } = useSettings();

  return (
    <PermissionGate>
      <div className="flex flex-col h-screen bg-dark-bg text-white overflow-hidden max-w-md mx-auto shadow-2xl relative">
        {/* Top Bar */}
        <div className="flex justify-between items-center p-4 pt-[calc(1rem+env(safe-area-inset-top))] bg-dark-surface/50 backdrop-blur-md sticky top-0 z-10 transition-all">
          <button onClick={() => setIsDevModalOpen(true)} className="text-left">
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
              {t('app.title')}
            </h1>
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <Settings className="w-5 h-5 text-gray-300" />
          </button>
        </div>

        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        <DeveloperModal isOpen={isDevModalOpen} onClose={() => setIsDevModalOpen(false)} />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto relative hidden-scrollbar">
          {activeTab === 'calendar' && <CalendarView />}
          {activeTab === 'chat' && <ChatAssistant />}
          {activeTab === 'list' && <ReminderList />}
        </main>

        {/* Bottom Navigation */}
        <nav className="bg-dark-surface border-t border-dark-border flex justify-around items-center px-2 pb-[env(safe-area-inset-bottom)] h-[calc(4rem+env(safe-area-inset-bottom))] box-content">
          <NavButton
            active={activeTab === 'calendar'}
            onClick={() => setActiveTab('calendar')}
            icon={<Calendar className="w-6 h-6" />}
            label={t('nav.calendar')}
          />
          <NavButton
            active={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            icon={<MessageSquare className="w-6 h-6" />}
            label={t('nav.assistant')}
          />
          <NavButton
            active={activeTab === 'list'}
            onClick={() => setActiveTab('list')}
            icon={<ListTodo className="w-6 h-6" />}
            label={t('nav.lists')}
          />
        </nav>
      </div>
    </PermissionGate>
  );
}

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button
    onClick={onClick}
    className={clsx(
      "flex flex-col items-center justify-center w-full h-full transition-all duration-300",
      active ? "text-primary-400 scale-105" : "text-gray-500 hover:text-gray-300"
    )}
  >
    <div className={clsx("p-1.5 rounded-full mb-1 transition-all", active && "bg-primary-500/10")}>
      {icon}
    </div>
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export default App;
