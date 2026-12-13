/* Legacy authentication file is not used.
import React, { useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { UserRole } from '../types';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

/* Legacy component retained only for reference.
export const AuthPageLegacy: React.FC = () => {
  const { loginUser, setPage, pendingInviteToken } = useApp();
  const [mode, setMode] = useState<'login' | 'signup' | 'recover'>('signup');
  const [selectedRole, setSelectedRole] = useState<UserRole>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteInfo, setInviteInfo] = useState<{
    projectTitle: string;
    invitedByName: string;
    intendedRole: string;
  } | null>(null);

  useEffect(() => {
    if (!pendingInviteToken) return;
    fetch(`${API_URL}/invitations/lookup?token=${encodeURIComponent(pendingInviteToken)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.preview) {
          setInviteInfo(d.preview);
          setSelectedRole(d.preview.intendedRole === 'Developer' ? 'developer' : 'client');
        }
      })
      .catch(() => {});
  }, [pendingInviteToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (mode === 'recover') {
      if (!email.trim()) {
        setError('Please enter your account email address.');
        return;
      }
      setLoading(true);
      try {
        if (isSupabaseConfigured && supabase) {
          const { error: sbErr } = await supabase.auth.resetPasswordForEmail(email.trim());
          if (sbErr) throw sbErr;
          setInfoMsg('Password recovery email sent via Supabase Auth.');
        } else {
          const res = await fetch(`${API_URL}/auth/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: email.trim(),
              newPassword: newPassword.trim() || undefined,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || 'Could not process recovery.');
          } else {
            setInfoMsg(data.message);
            if (newPassword.trim().length >= 6) {
              setMode('login');
              setNewPassword('');
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Password recovery failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password.trim() || (mode === 'signup' && !name.trim())) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        if (mode === 'signup') {
          const { data, error: sbErr } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: { full_name: name.trim(), role: selectedRole, company: company.trim() },
            },
          });
          if (sbErr) throw sbErr;
          if (data.user) {
            loginUser({
              id: data.user.id,
              name: name.trim(),
              email: email.trim(),
              role: selectedRole,
              company: company.trim(),
            });
            return;
          }
        } else {
          const { data, error: sbErr } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (sbErr) throw sbErr;
          if (data.user) {
            const roleMeta = (data.user.user_metadata?.role === 'developer'
              ? 'developer'
              : 'client') as UserRole;
            loginUser({
              id: data.user.id,
              name:
                (data.user.user_metadata?.full_name as string) ||
                email.split('@')[0],
              email: data.user.email || email.trim(),
              role: roleMeta,
              company: (data.user.user_metadata?.company as string) || '',
            });
            return;
          }
        }
      }

      // Express Backend Common Auth Fallback
      const endpoint = mode === 'login' ? `${API_URL}/auth/login` : `${API_URL}/auth/signup`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: selectedRole, company }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }
      localStorage.setItem('seed2spec_token', data.token);
      loginUser(data.user);
    } catch (err) {
      setError(
        err instanceof Error && err.message !== 'Failed to fetch'
          ? err.message
          : 'Cannot reach backend server on http://localhost:4000. Please start the backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blueprint-grid flex flex-col justify-center items-center p-5 sm:p-8">
      <div className="w-full max-w-md space-y-5 animate-fade-in-up">
        <button
          onClick={() => setPage('landing')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071A33]/75 hover:text-[#176DB2] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to SEED2SPEC Home
        </button>

        {inviteInfo && (
          <div className="s2s-card rounded-2xl p-4 bg-[#E8F8F4] border-[#10B99A]/35 space-y-1">
            <div className="text-[11px] font-bold uppercase text-[#0b7a65]">
              Project Invitation Detected
            </div>
            <div className="text-sm font-extrabold text-[#071A33]">
              {inviteInfo.projectTitle}
            </div>
            <p className="text-xs text-slate-600">
              Invited by <strong>{inviteInfo.invitedByName}</strong> as{' '}
              <strong>{inviteInfo.intendedRole}</strong>. Sign in or create an account below to review and accept.
            </p>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7">
          <BrandLogo size="md" className="mb-5" />

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F8FA] border border-slate-200 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('developer');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg ${
                mode === 'developer'
                  ? 'bg-white text-[#071A33] shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Developer Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('client');
                setError('');
              }}
              className={`py-2 text-xs font-bold rounded-lg ${
                mode === 'client'
                  ? 'bg-white text-[#071A33] shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Client Access
            </button>
          </div>

          {mode === 'developer' && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-50 border border-slate-200 rounded-xl mb-5">
              <button
                type="button"
                onClick={() => setDeveloperView('login')}
                className={`py-2 text-xs font-semibold rounded-lg ${
                  developerView === 'login'
                    ? 'bg-white text-[#071A33] shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Existing Account
              </button>
              <button
                type="button"
                onClick={() => setDeveloperView('create')}
                className={`py-2 text-xs font-semibold rounded-lg ${
                  developerView === 'create'
                    ? 'bg-white text-[#071A33] shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'developer' ? (
              <>
                {developerView === 'create' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#071A33] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                      placeholder="Your full name"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                    placeholder="you@company.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                    placeholder="••••••••"
                  />
                </div>
                {developerView === 'login' && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!email.trim()) {
                        setError('Enter your email address first.');
                        return;
                      }
                      if (isSupabaseConfigured && supabase) {
                        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim());
                        setError(resetError ? resetError.message : 'Password recovery email sent.');
                      } else {
                        setError('Password recovery is available from the account administrator.');
                      }
                    }}
                    className="text-xs font-semibold text-[#176DB2] hover:underline"
                  >
                    Forgot Password
                  </button>
                )}
              </>
            ) : (
              <>
                <h1 className="text-xl font-extrabold text-[#071A33]">Client Project Access</h1>
                <p className="text-xs text-slate-500">Enter the project passcode shared by your Developer.</p>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">Project Passcode</label>
                  <input
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 rounded-xl border border-slate-200 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-[#10B99A]"
                    placeholder="S2S-XXXXXXXX"
                  />
                </div>
              </>
            )}

            {error && <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 rounded-xl text-sm font-bold disabled:opacity-60"
            >
              {loading ? 'Please wait...' : mode === 'client' ? 'Enter Project' : developerView === 'create' ? 'Create Developer Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#10B99A]" /> Secure, project-scoped access
          </div>
        </div>
      </div>
    </div>
  );
};
*/
