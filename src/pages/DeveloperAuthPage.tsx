import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

export const DeveloperAuthPage: React.FC = () => {
  const { loginUser, setPage } = useApp();
  const [mode, setMode] = useState<'developer' | 'client'>('developer');
  const [developerView, setDeveloperView] = useState<'login' | 'create'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'client') {
        const response = await fetch(`${API_URL}/client/access`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcode.trim() }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Invalid project passcode.');
        localStorage.setItem('seed2spec_client_session', data.sessionToken);
        localStorage.removeItem('seed2spec_token');
        loginUser(data.user);
        return;
      }

      if (!email.trim() || !password) throw new Error('Email and password are required.');

      if (developerView === 'create') {
        if (!name.trim()) throw new Error('Full name is required.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');

        if (isSupabaseConfigured && supabase) {
          const { data, error: sbError } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { full_name: name.trim(), role: 'developer' } },
          });
          if (sbError) throw sbError;
          if (!data.user) throw new Error('Developer account could not be created.');
          loginUser({ id: data.user.id, name: name.trim(), email: data.user.email || email.trim(), role: 'developer' });
          return;
        }

        const response = await fetch(`${API_URL}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), email: email.trim(), password, role: 'developer' }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Developer account could not be created.');
        localStorage.setItem('seed2spec_token', data.token);
        localStorage.removeItem('seed2spec_client_session');
        loginUser(data.user);
        return;
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error: sbError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (sbError) throw sbError;
        if (!data.user) throw new Error('Developer login failed.');
        loginUser({
          id: data.user.id,
          name: (data.user.user_metadata?.full_name as string) || email.split('@')[0],
          email: data.user.email || email.trim(),
          role: 'developer',
        });
        return;
      }

      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed.');
      if (data.user.role !== 'developer') throw new Error('This is not a Developer account.');
      localStorage.setItem('seed2spec_token', data.token);
      localStorage.removeItem('seed2spec_client_session');
      loginUser(data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8FA] flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        <button onClick={() => setPage('landing')} className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#176DB2]">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to SEED2SPEC Home
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7">
          <BrandLogo size="md" className="mb-5" />

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F8FA] border border-slate-200 rounded-xl mb-6">
            <button type="button" onClick={() => { setMode('developer'); setError(''); }} className={`py-2 text-xs font-bold rounded-lg ${mode === 'developer' ? 'bg-white text-[#071A33] shadow-sm' : 'text-slate-500'}`}>Developer Login</button>
            <button type="button" onClick={() => { setMode('client'); setError(''); }} className={`py-2 text-xs font-bold rounded-lg ${mode === 'client' ? 'bg-white text-[#071A33] shadow-sm' : 'text-slate-500'}`}>Client Access</button>
          </div>

          {mode === 'developer' && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-50 border border-slate-200 rounded-xl mb-5">
              <button type="button" onClick={() => setDeveloperView('login')} className={`py-2 text-xs font-semibold rounded-lg ${developerView === 'login' ? 'bg-white text-[#071A33] shadow-sm' : 'text-slate-500'}`}>Existing Account</button>
              <button type="button" onClick={() => setDeveloperView('create')} className={`py-2 text-xs font-semibold rounded-lg ${developerView === 'create' ? 'bg-white text-[#071A33] shadow-sm' : 'text-slate-500'}`}>Create Account</button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'developer' ? (
              <>
                {developerView === 'create' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#071A33] mb-1">Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]" placeholder="Your full name" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">Email address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]" placeholder="you@company.com" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]" placeholder="••••••••" />
                </div>
                {developerView === 'login' && (
                  <button type="button" onClick={async () => { if (!email.trim()) { setError('Enter your email address first.'); return; } if (isSupabaseConfigured && supabase) { const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim()); setError(resetError ? resetError.message : 'Password recovery email sent.'); } else { setError('Password recovery is available from the account administrator.'); } }} className="text-xs font-semibold text-[#176DB2] hover:underline">Forgot Password</button>
                )}
              </>
            ) : (
              <>
                <h1 className="text-xl font-extrabold text-[#071A33]">Client Project Access</h1>
                <p className="text-xs text-slate-500">Enter the project passcode shared by your Developer.</p>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">Project Passcode</label>
                  <input value={passcode} onChange={(e) => setPasscode(e.target.value.toUpperCase())} className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-[#10B99A]" placeholder="S2S-XXXXXXXX" />
                </div>
              </>
            )}

            {error && <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 rounded-xl text-sm font-bold disabled:opacity-60">
              {loading ? 'Please wait...' : mode === 'client' ? 'Enter Project' : developerView === 'create' ? 'Create Developer Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500"><ShieldCheck className="w-4 h-4 text-[#10B99A]" /> Secure, project-scoped access</div>
        </div>
      </div>
    </div>
  );
};
