import React from 'react';
import {
  Home,
  Megaphone,
  FileText,
  PlaySquare,
  Users,
  Store,
  BookOpen,
  TrendingUp,
  MessageSquare,
  LogOut,
  PanelLeft,
  Phone,
  Bell,
  ChevronDown,
} from 'lucide-react';

interface AppShellProps {
  workflowId: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  phoneConnected: boolean;
  onTogglePhone: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { id: 'home', icon: Home, label: 'Home' },
  { id: 'campaigns', icon: Megaphone, label: 'Campaigns' },
  { id: 'workflows', icon: FileText, label: 'Workflows', active: true },
  { id: 'media', icon: PlaySquare, label: 'Media' },
  { id: 'team', icon: Users, label: 'Team' },
  { id: 'store', icon: Store, label: 'Store' },
  { id: 'docs', icon: BookOpen, label: 'Docs' },
  { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
  { id: 'messages', icon: MessageSquare, label: 'Messages' },
];

export const AppShell: React.FC<AppShellProps> = ({
  workflowId,
  sidebarOpen,
  onToggleSidebar,
  phoneConnected,
  onTogglePhone,
  children,
}) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F3F4F6]">
      {/* Far-left icon rail */}
      <aside className="flex w-[54px] shrink-0 flex-col items-center justify-between border-r border-[#E5E7EB] bg-white py-3 z-30">
        <div className="flex flex-col items-center gap-4 w-full">
          {/* PrimeAgile-style Elephant Logo */}
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
            title="PrimeAgile"
          >
            <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none">
              <path
                d="M17.5 6C11.5 6 7 10.4 7 16.2c0 3.3 1.4 6.2 3.8 8.1v4.7c0 .8.6 1.5 1.5 1.5h2.2c.8 0 1.5-.7 1.5-1.5v-2.1c.7.2 1.4.3 2.2.3.8 0 1.5-.1 2.2-.3v2.1c0 .8.7 1.5 1.5 1.5h2.2c.8 0 1.5-.7 1.5-1.5v-5.8c1.4-1.6 2.2-3.6 2.4-5.9.9.2 1.8.8 2 2.1.2 1.1-.1 2.2-.8 2.9-.5.5-.5 1.3 0 1.8.5.5 1.3.5 1.8 0 1.4-1.4 2-3.4 1.6-5.4-.6-2.8-2.6-4.4-4.7-4.7C27.2 9.4 22.8 6 17.5 6Z"
                fill="#0284C7"
              />
              <path
                d="M11.2 13.5c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5-2 4.5-4.5 4.5-4.5-2-4.5-4.5Z"
                fill="#38BDF8"
                opacity="0.35"
              />
              <circle cx="22.8" cy="14" r="1.3" fill="#FFFFFF" />
            </svg>
          </div>

          <nav className="flex flex-col items-center gap-1.5 w-full px-1.5 mt-2">
            {NAV_ITEMS.map(({ id, icon: Icon, label, active }) => (
              <button
                key={id}
                type="button"
                title={label}
                className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                  active
                    ? 'bg-[#DBEAFE] text-[#0284C7]'
                    : 'text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.1 : 1.9} />
              </button>
            ))}
          </nav>
        </div>

        <button
          type="button"
          title="Sign out"
          className="flex h-9 w-9 items-center justify-center rounded-md text-[#374151] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors mb-1"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-[54px] shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleSidebar}
              title={sidebarOpen ? 'Hide step palette' : 'Show step palette'}
              className="flex h-7 w-7 items-center justify-center rounded text-[#374151] hover:bg-[#F3F4F6] transition-colors"
            >
              <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>
            <h1 className="text-[14px] font-medium text-[#111827] tracking-[-0.01em]">
              WorkFlow/{workflowId}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onTogglePhone}
              className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                phoneConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-[#E5E7EB] bg-[#E5E7EB]/70 text-[#1F2937] hover:bg-[#E5E7EB]'
              }`}
            >
              <Phone className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{phoneConnected ? 'Phone Connected' : 'Connect Phone'}</span>
            </button>

            <div className="text-[12.5px] text-[#374151]">
              <span className="font-semibold text-[#111827]">Today:</span> 2h/8h
            </div>

            <button
              type="button"
              title="Notifications"
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-[#1F2937] hover:bg-[#F3F4F6] transition-colors"
            >
              <Bell className="h-[17px] w-[17px] fill-current" />
            </button>

            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1.5 hover:bg-[#F9FAFB] transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D9BF0] text-[12px] font-semibold text-white">
                JC
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <div className="text-[12.5px] font-semibold text-[#111827]">James Cluff</div>
                <div className="text-[11px] text-[#6B7280]">Project Manager</div>
              </div>
              <ChevronDown className="h-4 w-4 text-[#4B5563]" />
            </button>
          </div>
        </header>

        {/* Workspace Area */}
        <div className="relative flex flex-1 min-h-0 overflow-hidden">{children}</div>
      </div>
    </div>
  );
};
