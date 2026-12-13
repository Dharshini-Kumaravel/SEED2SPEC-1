import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  BrainCircuit,
  CheckSquare,
  ChevronRight,
  FileCheck2,
  FileText,
  FolderKanban,
  Globe,
  HelpCircle,
  LayoutDashboard,
  LayoutTemplate,
  Lightbulb,
  LogOut,
  Menu,
  MessageCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';
import { LANGUAGE_LABELS, TRANSLATIONS, type AppLanguage } from '../i18n/translations';
import type { PageId } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    language,
    setLanguage,
    user,
    role,
    currentPage,
    setPage,
    switchRole,
    logout,
    unreadCount,
    projects,
    activeProject,
    setActiveProjectId,
    pendingInviteToken,
    supabaseEnabled,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const clientNav: { id: PageId; label: string; icon: React.ElementType; highlight?: boolean }[] = [
    { id: 'overview', label: t.nav.overview, icon: LayoutDashboard },
    { id: 'projects', label: t.nav.projects, icon: FolderKanban },
    { id: 'discover', label: t.nav.discover, icon: Sparkles },
    { id: 'connections', label: t.nav.connections, icon: UserPlus },
    { id: 'analysis', label: t.nav.analysis, icon: BrainCircuit },
    { id: 'clarifications', label: t.nav.clarifications, icon: HelpCircle },
    { id: 'recommendations', label: t.nav.recommendations, icon: Lightbulb },
    { id: 'blueprint', label: t.nav.blueprint, icon: LayoutTemplate, highlight: true },
    { id: 'brief', label: t.nav.brief, icon: FileText },
    { id: 'deliverables', label: t.nav.deliverables, icon: FileCheck2, highlight: true },
    { id: 'progress', label: t.nav.progress, icon: CheckSquare },
    { id: 'messages', label: t.nav.messages, icon: MessageCircle },
    { id: 'notifications', label: t.nav.notifications, icon: Bell },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const devNav: { id: PageId; label: string; icon: React.ElementType; highlight?: boolean }[] = [
    { id: 'dev-overview', label: t.nav.overview, icon: LayoutDashboard },
    { id: 'dev-projects', label: t.nav.devProjects, icon: FolderKanban },
    { id: 'discover', label: t.actions.createProject, icon: Sparkles },
    { id: 'connections', label: t.nav.connections, icon: UserPlus },
    { id: 'dev-requirements', label: t.nav.devRequirements, icon: ShieldCheck },
    { id: 'clarifications', label: t.nav.clarifications, icon: HelpCircle },
    { id: 'blueprint', label: t.nav.blueprint, icon: LayoutTemplate, highlight: true },
    { id: 'brief', label: t.nav.brief, icon: FileText },
    { id: 'deliverables', label: t.nav.deliverables, icon: FileCheck2, highlight: true },
    { id: 'previous-designs', label: 'Previous Designs', icon: Sparkles },
    { id: 'dev-tasks', label: t.nav.devTasks, icon: CheckSquare },
    { id: 'dev-ask', label: t.nav.devAsk, icon: MessageCircle },
    { id: 'messages', label: t.nav.messages, icon: MessageCircle },
    { id: 'notifications', label: t.nav.notifications, icon: Bell },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const navItems = role === 'client' ? clientNav : devNav;
  const currentNav = navItems.find((n) => n.id === currentPage);

  return (
    <div className="min-h-screen flex bg-[#F5F8FA] text-[#071A33]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#071A33]/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Deep Navy Enterprise Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-[#071A33] text-slate-300 border-r border-white/10 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setPage(role === 'client' ? 'overview' : 'dev-overview')}
              className="focus:outline-none text-left"
            >
              <BrandLogo size="sm" framed />
            </button>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#10B99A]">
              {role === 'client' ? 'Client Dashboard' : 'Developer Dashboard'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${supabaseEnabled ? 'bg-[#10B99A]' : 'bg-[#176DB2]'}`}
              title={supabaseEnabled ? 'Supabase Realtime Connected' : 'Local API Sync Active'}
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all ${
                  active
                    ? 'bg-[#10B99A] text-[#071A33] font-bold shadow-sm'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#071A33]' : item.highlight ? 'text-[#10B99A]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                      active ? 'bg-[#071A33] text-white' : 'bg-[#10B99A] text-[#071A33]'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2.5 bg-[#051428]">
          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#176DB2] to-[#10B99A] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {(user?.name || role).slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate">
                {user?.name || (role === 'client' ? 'Client Founder' : 'Lead Developer')}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {user?.email || (role === 'client' ? 'Client Role' : 'Developer Role')}
              </div>
            </div>
          </div>

          <button
            onClick={() => switchRole(role === 'client' ? 'developer' : 'client')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-[#176DB2]/20 text-[#EAF3FA] hover:bg-[#176DB2]/35 border border-[#176DB2]/40 transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#10B99A]" />
            {role === 'client' ? t.actions.switchToDev : t.actions.switchToClient}
          </button>

          {role === 'developer' && (
            <button
              onClick={() => switchRole('client')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-[#176DB2]/20 text-[#EAF3FA] hover:bg-[#176DB2]/35 border border-[#176DB2]/40 transition"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#10B99A]" />
              {t.actions.switchToClient}
            </button>
          )}

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/15 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.actions.exit}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#071A33] hover:bg-[#EAF3FA]"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
              <span className="font-bold text-[#071A33] hidden sm:inline">
                {role === 'client' ? 'Client' : 'Developer'}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              {projects.length > 0 ? (
                <select
                  value={activeProject?.id || ''}
                  onChange={(e) => setActiveProjectId(e.target.value)}
                  className="max-w-[170px] sm:max-w-[230px] truncate bg-[#F5F8FA] border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-[#071A33] focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="truncate font-medium text-slate-600">No Project Selected</span>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-bold text-[#176DB2] truncate">
                {currentNav?.label || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {pendingInviteToken && currentPage !== 'connections' && (
              <button
                onClick={() => setPage('connections')}
                className="px-3 py-1.5 rounded-xl bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/35 text-xs font-bold hover:bg-[#d7f3ec]"
              >
                Pending Invite!
              </button>
            )}

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F5F8FA] border border-slate-200">
              <Globe className="w-3.5 h-3.5 text-[#176DB2]" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                aria-label="Workspace Language"
                className="bg-transparent text-xs font-semibold text-[#071A33] focus:outline-none cursor-pointer"
              >
                {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setPage('notifications')}
              className="relative p-2 rounded-xl text-[#071A33] hover:bg-[#EAF3FA] transition"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#10B99A]" />
              )}
            </button>
          </div>
        </header>

        <main key={currentPage} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in-up">
          {children}
        </main>
      </div>
    </div>
  );
};
