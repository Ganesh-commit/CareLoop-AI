import React from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Users,
  ArrowRightLeft,
  Bot,
  FileText,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Heart,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { RoleBadge } from '../common/Badge';

export type NavPage = 
  | 'dashboard' 
  | 'tasks' 
  | 'schedule' 
  | 'team' 
  | 'handoffs' 
  | 'ai' 
  | 'summary' 
  | 'activity' 
  | 'settings';

interface SidebarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
}) => {
  const { user, organization, logout } = useAuth();

  const navGroups: Array<{
    title: string;
    items: Array<{ id: NavPage; label: string; icon: React.ElementType; badge?: string }>;
  }> = [
    {
      title: 'WORKSPACE',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'tasks', label: 'Care tasks', icon: CheckSquare },
        { id: 'schedule', label: 'Schedule & visits', icon: Calendar },
      ],
    },
    {
      title: 'COORDINATION',
      items: [
        { id: 'team', label: 'Care team roster', icon: Users },
        { id: 'handoffs', label: 'Shift handoffs', icon: ArrowRightLeft },
        { id: 'ai', label: 'AI assistant', icon: Bot, badge: 'Agentic' },
      ],
    },
    {
      title: 'GOVERNANCE',
      items: [
        { id: 'summary', label: 'Daily summary', icon: FileText },
        { id: 'activity', label: 'Activity history', icon: History },
        { id: 'settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  return (
    <aside
      className={`relative bg-white text-slate-800 flex flex-col transition-all duration-200 ease-out border-r border-slate-200/90 z-20 shadow-xs ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200/80">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-white flex-shrink-0 shadow-sm">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm tracking-tight text-slate-900">CareLoop</span>
              <span className="text-[10px] text-royal-700 font-bold px-1.5 py-0.5 rounded bg-royal-50 border border-royal-200 font-mono">
                AI
              </span>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 mx-auto rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
            <Heart className="w-4 h-4 fill-current" />
          </div>
        )}

        <button
          onClick={onToggleCollapse}
          className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Recipient Context Box */}
      {!isCollapsed && organization && (
        <div className="mx-3 mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
          <div className="flex items-center justify-between text-slate-500 text-[11px] mb-1">
            <span className="font-semibold text-slate-500">Care Recipient</span>
            <span className="text-[10px] text-royal-700 font-semibold flex items-center gap-1 bg-royal-50 px-1.5 py-0.2 rounded border border-royal-200">
              <span className="w-1.5 h-1.5 rounded-full bg-royal-600" />
              <span>Active</span>
            </span>
          </div>
          <p className="font-bold text-slate-900 truncate">{organization.recipientName}</p>
          <p className="text-[11px] text-slate-500 truncate mt-0.5">{organization.name}</p>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto">
        {navGroups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            {!isCollapsed && (
              <h4 className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                {group.title}
              </h4>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-royal-50 text-royal-700 border border-royal-200/80 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 transition-colors ${
                      isActive ? 'text-royal-600' : 'text-slate-500'
                    }`}
                  />
                  {!isCollapsed && (
                    <div className="flex-1 flex items-center justify-between text-left min-w-0">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="ml-1.5 px-1.5 py-0.2 text-[9px] font-mono font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer Card */}
      <div className="p-3 border-t border-slate-200/80 bg-slate-50/70">
        {!isCollapsed && user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=128'}
                alt={user.name}
                className="w-8 h-8 rounded-lg object-cover border border-slate-200 flex-shrink-0 shadow-xs"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate leading-tight">{user.name}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <RoleBadge role={user.role} />
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 transition-colors"
              title="Sign out of workspace"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
