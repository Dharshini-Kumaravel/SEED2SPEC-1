import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Link2,
  Mail,
  Share2,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ProjectInvitation } from '../types';

const API_URL = 'http://localhost:4000/api';

interface InvitePreview {
  invitationId?: string;
  projectId: string;
  projectTitle: string;
  category: string;
  invitedByName: string;
  intendedRole: 'Developer' | 'Client';
  method: string;
}

export const ProjectConnectionPage: React.FC = () => {
  const { activeProject, user, role, addProject, setActiveProjectId, setPage } = useApp();

  const [inviteRole, setInviteRole] = useState<'Client' | 'Developer'>('Developer');
  const [inviteEmail, setInviteEmail] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const [joinCode, setJoinCode] = useState('');
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [joinError, setJoinError] = useState('');
  const [pendingInvites, setPendingInvites] = useState<ProjectInvitation[]>([]);

  useEffect(() => {
    if (user?.email) {
      fetch(`${API_URL}/invitations/my?email=${encodeURIComponent(user.email)}`)
        .then((r) => (r.ok ? r.json() : { invitations: [] }))
        .then((d) => setPendingInvites(d.invitations || []))
        .catch(() => {});
    }
  }, [user?.email]);

  const copyText = (text: string, type: 'code' | 'link') => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenerateLink = async () => {
    if (!activeProject) return;
    setStatusMsg('');
    try {
      const res = await fetch(`${API_URL}/projects/${activeProject.id}/invitations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitedBy: user?.id,
          invitedByName: user?.name || 'Project Owner',
          intendedRole: inviteRole,
          method: 'link',
        }),
      });
      const data = await res.json();
      if (res.ok) {
        const link = `${window.location.origin}/?invite=${data.invitation.token}`;
        setGeneratedLink(link);
        setStatusMsg('Secure invitation link generated (expires in 7 days).');
      }
    } catch {
      setStatusMsg('Could not reach backend server.');
    }
  };

  const handleSendEmailInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !inviteEmail.trim()) return;
    setStatusMsg('');
    try {
      const res = await fetch(`${API_URL}/projects/${activeProject.id}/invitations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitedBy: user?.id,
          invitedByName: user?.name || 'Project Owner',
          invitedEmail: inviteEmail.trim(),
          intendedRole: inviteRole,
          method: 'email',
        }),
      });
      if (res.ok) {
        setStatusMsg(`Email invitation sent to ${inviteEmail} as ${inviteRole}.`);
        setInviteEmail('');
      }
    } catch {
      setStatusMsg('Could not reach backend server.');
    }
  };

  const handleLookupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');
    setPreview(null);
    if (!joinCode.trim()) return;
    try {
      const res = await fetch(
        `${API_URL}/invitations/lookup?code=${encodeURIComponent(joinCode.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setJoinError(data.error || 'Invalid project code.');
        return;
      }
      setPreview(data.preview);
    } catch {
      setJoinError('Cannot reach backend server.');
    }
  };

  const handleRespond = async (
    target: { invitationId?: string; projectId: string; role: 'Developer' | 'Client' },
    action: 'accept' | 'reject'
  ) => {
    try {
      const res = await fetch(`${API_URL}/invitations/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitationId: target.invitationId,
          projectId: target.projectId,
          userId: user?.id || `user-${Date.now()}`,
          name: user?.name || 'Member',
          email: user?.email || '',
          role: target.role,
          action,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJoinError(data.error || 'Could not process invitation.');
        return;
      }
      if (action === 'accept' && data.project) {
        addProject(data.project);
        setActiveProjectId(data.project.id);
        setPreview(null);
        setJoinCode('');
        setPage(role === 'client' ? 'overview' : 'dev-overview');
      }
      setPendingInvites((prev) => prev.filter((i) => i.id !== target.invitationId));
    } catch {
      setJoinError('Cannot reach backend server.');
    }
  };

  const handleRemoveMember = async (memberUserId: string) => {
    if (!activeProject) return;
    try {
      const res = await fetch(`${API_URL}/projects/${activeProject.id}/members/${memberUserId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) addProject(data.project);
      }
    } catch {
      // ignore if offline
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#071A33]">Team & Project Connections</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Connect clients and developers securely using Project Codes, Invitation Links, or Email Invitations.
        </p>
      </div>

      {/* Join Project by Code & Pending Invitations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="s2s-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#071A33]">
            <KeyRound className="w-5 h-5 text-[#176DB2]" />
            Join Project with Code
          </div>
          <p className="text-xs text-slate-600">
            Enter the unique project code shared by your teammate to preview and join the workspace.
          </p>
          <form onSubmit={handleLookupCode} className="flex gap-2">
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="e.g., S2S-7F3A9C"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
            />
            <button type="submit" className="btn-primary px-4 py-2.5 rounded-xl text-xs font-bold">
              Preview Project
            </button>
          </form>

          {joinError && <p className="text-xs text-rose-600 font-semibold">{joinError}</p>}

          {preview && (
            <div className="p-4 rounded-xl bg-[#EAF3FA]/70 border border-[#176DB2]/25 space-y-3">
              <div>
                <div className="text-xs font-bold text-[#176DB2] uppercase">
                  Project Preview ({preview.category})
                </div>
                <div className="text-base font-bold text-[#071A33] mt-0.5">
                  {preview.projectTitle}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Invited by: <strong>{preview.invitedByName}</strong> • Role:{' '}
                  <strong>{preview.intendedRole}</strong>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    handleRespond(
                      { projectId: preview.projectId, role: preview.intendedRole },
                      'accept'
                    )
                  }
                  className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                >
                  <Check className="w-3.5 h-3.5" />
                  Confirm & Join Project
                </button>
                <button
                  onClick={() => setPreview(null)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Pending Email Invitations */}
        <div className="s2s-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-[#071A33]">
            <Mail className="w-5 h-5 text-[#10B99A]" />
            Pending Invitations ({pendingInvites.length})
          </div>
          {pendingInvites.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No pending email invitations for {user?.email || 'your account'}.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingInvites.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#071A33]">{inv.projectTitle}</div>
                    <div className="text-xs text-slate-600">
                      From {inv.invitedByName} • Role: {inv.intendedRole}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        handleRespond(
                          {
                            invitationId: inv.id,
                            projectId: inv.projectId,
                            role: inv.intendedRole,
                          },
                          'accept'
                        )
                      }
                      className="p-2 rounded-lg bg-[#10B99A] text-white hover:bg-[#0ea488]"
                      title="Accept"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        handleRespond(
                          {
                            invitationId: inv.id,
                            projectId: inv.projectId,
                            role: inv.intendedRole,
                          },
                          'reject'
                        )
                      }
                      className="p-2 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite Members + Team Roster */}
      {activeProject && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="s2s-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-[#071A33]">
                <UserPlus className="w-5 h-5 text-[#176DB2]" />
                Invite to {activeProject.title}
              </div>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as 'Client' | 'Developer')}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="Developer">Role: Developer</option>
                <option value="Client">Role: Client</option>
              </select>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">
                  Method 1: Unique Project Code
                </div>
                <div className="text-lg font-extrabold font-mono text-[#176DB2] mt-0.5">
                  {activeProject.projectCode || 'S2S-NEW01'}
                </div>
              </div>
              <button
                onClick={() => copyText(activeProject.projectCode || 'S2S-NEW01', 'code')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#071A33] hover:border-[#176DB2]"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied === 'code' ? 'Copied!' : 'Copy Code'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase text-slate-400">
                Method 2: Secure Invitation Link
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleGenerateLink}
                  className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Generate Invite Link
                </button>
                {generatedLink && (
                  <>
                    <button
                      onClick={() => copyText(generatedLink, 'link')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#071A33]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copied === 'link' ? 'Copied!' : 'Copy Link'}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Join my SEED2SPEC project "${activeProject.title}": ${generatedLink}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/30 text-xs font-bold"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  </>
                )}
              </div>
              {generatedLink && (
                <div className="p-2.5 rounded-lg bg-[#F5F8FA] text-[11px] font-mono text-slate-600 break-all border border-slate-200">
                  {generatedLink}
                </div>
              )}
            </div>

            <form onSubmit={handleSendEmailInvite} className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-[11px] font-bold uppercase text-slate-400">
                Method 3: Email Invitation
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="teammate@company.com"
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                />
                <button type="submit" className="btn-navy px-4 py-2 rounded-xl text-xs font-bold">
                  Send Invite
                </button>
              </div>
            </form>

            {statusMsg && <p className="text-xs text-[#0b7a65] font-bold">{statusMsg}</p>}
          </div>

          {/* Team Members */}
          <div className="s2s-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-[#071A33]">
              <Users className="w-5 h-5 text-[#10B99A]" />
              Project Team Members ({activeProject.members?.length || 1})
            </div>
            <div className="space-y-2.5">
              {(activeProject.members && activeProject.members.length > 0
                ? activeProject.members
                : [
                    {
                      userId: user?.id || 'owner',
                      name: user?.name || 'Project Owner',
                      email: user?.email || '',
                      role: 'Project Owner' as const,
                      joinedAt: '',
                    },
                  ]
              ).map((m) => (
                <div
                  key={m.userId}
                  className="p-3.5 rounded-xl bg-[#F5F8FA] border border-slate-200/80 flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-bold text-[#071A33]">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.email || 'Workspace Member'}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF3FA] text-[#176DB2] border border-[#176DB2]/20">
                      {m.role}
                    </span>
                    {m.role !== 'Project Owner' && (
                      <button
                        onClick={() => handleRemoveMember(m.userId)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
