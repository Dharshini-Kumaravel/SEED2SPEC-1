import React from 'react';
import { ArrowLeftRight, Bell, CheckCheck, Clock, Globe, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_LABELS, type AppLanguage } from '../i18n/translations';

export const NotificationsPage: React.FC = () => {
  const { notifications, activities, markAllNotificationsRead } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">
            Notifications & Activity Timeline
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track requirement clarifications, visual blueprint generations, brief approvals, and task updates.
          </p>
        </div>
        <button
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#071A33] hover:border-[#176DB2]"
        >
          <CheckCheck className="w-4 h-4 text-[#10B99A]" />
          Mark all read
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="s2s-card rounded-2xl p-6 space-y-3">
          <h2 className="font-bold text-sm text-[#071A33] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#176DB2]" />
            Notifications ({notifications.length})
          </h2>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">You are all caught up.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border text-xs ${n.read
                    ? 'bg-white border-slate-200/70'
                    : 'bg-[#EAF3FA]/70 border-[#176DB2]/25'
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#071A33]">{n.title}</span>
                  <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                </div>
                <p className="text-slate-600 mt-1">{n.description}</p>
              </div>
            ))
          )}
        </div>

        <div className="s2s-card rounded-2xl p-6 space-y-3">
          <h2 className="font-bold text-sm text-[#071A33] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#10B99A]" />
            Activity Timeline
          </h2>
          {activities.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No activity recorded yet.</p>
          ) : (
            activities.map((a) => (
              <div
                key={a.id}
                className="flex items-start gap-3 p-3 rounded-xl bg-[#F5F8FA] border border-slate-200/60 text-xs"
              >
                <div className="w-2 h-2 rounded-full bg-[#10B99A] mt-1.5 shrink-0" />
                <div>
                  <span className="font-bold text-[#071A33]">{a.actor}</span>{' '}
                  <span className="text-slate-600">{a.action}</span>
                  <div className="text-[10px] text-slate-400 mt-0.5">{a.timestamp}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { role, switchRole, loadDemoProject, language, setLanguage, user } = useApp();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#071A33]">Workspace Settings</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Manage your active workspace role, language preferences, and sample project data.
        </p>
      </div>

      <div className="s2s-card rounded-2xl p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100">
          <div className="text-xs font-bold uppercase text-slate-400">Account Profile</div>
          <div className="mt-1 text-sm font-bold text-[#071A33]">
            {user?.name || 'Workspace User'} ({user?.email || 'Local Session'})
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm text-[#071A33]">
              Active Workspace: {role === 'client' ? 'Client' : 'Developer'}
            </div>
            <div className="text-xs text-slate-500">
              Switch between Client and Developer views to collaborate across the specification lifecycle.
            </div>
          </div>
          <button
            onClick={() => switchRole(role === 'client' ? 'developer' : 'client')}
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Switch to {role === 'client' ? 'Developer' : 'Client'}
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm text-[#071A33] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#176DB2]" />
              Interface Language
            </div>
            <div className="text-xs text-slate-500">
              Changes navigation labels across the SEED2SPEC platform.
            </div>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as AppLanguage)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#071A33] bg-white"
          >
            {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((lang) => (
              <option key={lang} value={lang}>
                {LANGUAGE_LABELS[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-bold text-sm text-[#071A33]">Load Sample Project</div>
            <div className="text-xs text-slate-500">
              Loads a pre-analyzed sample project with requirements, clarifications, and a Visual Blueprint.
            </div>
          </div>
          <button
            onClick={loadDemoProject}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5F8FA] border border-slate-200 text-[#071A33] text-xs font-bold hover:border-[#176DB2]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Load Sample Project
          </button>
        </div>
      </div>
    </div>
  );
};
