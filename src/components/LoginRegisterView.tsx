import { useState, FormEvent } from 'react';

interface LoginRegisterViewProps {
  onLogin: (username: string, passwordHash: string) => Promise<{ success: boolean; error?: string }>;
  onRegister: (username: string, passwordHash: string, stableName: string) => Promise<{ success: boolean; error?: string }>;
}

export function LoginRegisterView({ onLogin, onRegister }: LoginRegisterViewProps) {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [stableName, setStableName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Form submit handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Please fill in both the username and password fields.');
      return;
    }

    if (isRegistering) {
      if (username.trim().length < 3) {
        setError('Username must be at least 3 characters.');
        return;
      }
      if (password.trim().length < 4) {
        setError('Password must be at least 4 characters for security.');
        return;
      }
      if (!stableName.trim()) {
        setError('Please name your Fantasy Wrestler Stable.');
        return;
      }
      if (stableName.trim().length < 3) {
        setError('Stable name must be at least 3 characters.');
        return;
      }

      const res = await onRegister(username.trim(), password.trim(), stableName.trim());
      if (!res.success) {
        setError(res.error || 'Registration failed.');
      }
    } else {
      const res = await onLogin(username.trim(), password.trim());
      if (!res.success) {
        setError(res.error || 'Login failed. Please double check your credentials.');
      }
    }
  };

  // Helper to pre-populate with test credentials
  const fillPreset = (name: string, psw: string, sName?: string) => {
    setUsername(name);
    setPassword(psw);
    if (sName) {
      setStableName(sName);
    }
    setError(null);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#020204] relative p-4 text-white overflow-y-auto">
      {/* Visual background lights */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-red-600/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl" />

      <div className="w-full max-w-md bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative shadow-2xl z-10 my-8">
        <div className="flex flex-col items-center mb-8">
          {/* Logo */}
          <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-500 rounded-lg rotate-45 flex items-center justify-center shadow-[0_0_25px_rgba(239,68,68,0.5)] mb-6">
            <span className="-rotate-45 font-black text-base text-white tracking-tighter">WFL</span>
          </div>

          <h1 className="text-2xl font-black italic uppercase text-center tracking-tight text-white bg-gradient-to-r from-white via-white/90 to-white/70 bg-clip-text text-transparent">
            Apex Fantasy League
          </h1>
          <p className="text-xs text-white/40 uppercase tracking-widest font-mono mt-1">
            {isRegistering ? 'Manager Sign-Up Portal' : 'Manager Authentication Portal'}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 p-3.5 rounded-xl text-xs text-red-400 mb-6 font-medium leading-relaxed">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider text-white/50 mb-1.5">
              Manager Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. BookerT"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all font-medium"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold tracking-wider text-white/50 mb-1.5">
              Access Pin / Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all font-mono"
            />
          </div>

          {isRegistering && (
            <div className="animate-fadeIn">
              <label className="block text-[10px] uppercase font-bold tracking-wider text-white/50 mb-1.5">
                Fantasy Stable Name
              </label>
              <input
                type="text"
                value={stableName}
                onChange={(e) => setStableName(e.target.value)}
                placeholder="e.g. Hall of Pain, DX Legends"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all font-medium"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-red-600 to-orange-500 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-[0_4px_15px_rgba(220,38,38,0.3)]"
          >
            {isRegistering ? 'Create Manager Profile &rarr;' : 'Authenticate Manager &rarr;'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 flex flex-col gap-4 text-center">
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError(null);
            }}
            className="text-xs text-white/60 hover:text-white underline cursor-pointer transition-colors"
          >
            {isRegistering
              ? 'Already registered? Return to Log In'
              : 'New Manager? Register your custom stable profile'}
          </button>

          {/* Quick Sandbox Tester Accounts */}
          <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-left">
            <h3 className="text-[10px] uppercase tracking-wider font-black text-orange-400 mb-2.5 flex items-center gap-1.5">
              <span>⚡</span> 10 Quick Sandbox Manager Accounts
            </h3>
            <p className="text-[10px] text-white/50 mb-3 leading-snug">
              Click any legendary manager credential to instantly auto-authenticate &amp; generate their respective stable.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { user: 'vince', pass: '1234', stable: 'McMahon Masters', desc: 'Corporate Powerhouse' },
                { user: 'heyman', pass: 'ecw99', stable: 'The Bloodline Clan', desc: 'Wise-man Strategist' },
                { user: 'goldberg', pass: 'spear', stable: 'Streak Dynasty', desc: 'Pure Destruction' },
                { user: 'stephanie', pass: 'queent', stable: 'Billion Dollar Dynasty', desc: 'Elite Legacy' },
                { user: 'bischoff', pass: 'nwo96', stable: 'WCW Alliance', desc: 'Controversial Genius' },
                { user: 'hunter', pass: 'dxforever', stable: 'The Authority', desc: 'The King of Kings' },
                { user: 'cornette', pass: 'classic', stable: 'Midnight Express', desc: 'Traditionalist' },
                { user: 'angle', pass: 'integrity', stable: 'Olympic Gold', desc: 'Pure Intensity' },
                { user: 'flair', pass: 'woooo', stable: 'The Four Horsemen', desc: 'Stylin & Profilin' },
                { user: 'foley', pass: 'mankind', stable: 'Hardcore Legends', desc: 'Ultimate Grit' },
              ].map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setIsRegistering(false);
                    fillPreset(p.user, p.pass, p.stable);
                    // Trigger immediate auto-login attempt or registration
                    setTimeout(() => {
                      onRegister(p.user, p.pass, p.stable);
                    }, 50);
                  }}
                  className="text-left p-2 bg-white/5 hover:bg-orange-500/10 hover:border-orange-500/30 border border-white/10 rounded-lg transition-all cursor-pointer group"
                >
                  <div className="text-[10px] font-black uppercase text-white group-hover:text-orange-400 truncate">
                    {p.user}
                  </div>
                  <div className="text-[8px] font-mono text-white/40 truncate">
                    Pass: {p.pass}
                  </div>
                  <div className="text-[8px] text-white/50 truncate italic mt-0.5">
                    {p.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
