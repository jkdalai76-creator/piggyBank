import { useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { signIn, signUp } from '../lib/auth';
import { Icon } from '../lib/icons';
import { useApp } from '../store/store';
import { HoverButton } from './ui/Hover';

type Mode = 'signin' | 'signup';

const inputStyle: CSSProperties = {
  padding: '12px 14px',
  borderRadius: 12,
  background: 'var(--surface-2)',
  border: '1px solid var(--border)',
  outline: 'none',
  fontSize: 14.5,
  width: '100%',
};

const labelStyle: CSSProperties = {
  fontSize: 12,
  letterSpacing: '.6px',
  textTransform: 'uppercase',
  color: 'var(--text-mute)',
};

export function AuthScreen() {
  const { setUser, theme, accent } = useApp();
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user =
        mode === 'signup'
          ? await signUp(name, email, password)
          : await signIn(email, password);
      setUser(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      onClick={() => {
        setMode(m);
        setError(null);
      }}
      style={{
        flex: 1,
        padding: '9px 0',
        borderRadius: 10,
        fontSize: 13.5,
        fontWeight: 600,
        background: mode === m ? 'var(--surface)' : 'transparent',
        color: mode === m ? 'var(--text)' : 'var(--text-mute)',
        boxShadow: mode === m ? 'var(--shadow)' : 'none',
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      data-theme={theme}
      data-accent={accent}
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div style={{ width: 'min(420px, 94vw)', animation: 'pbPop .25s ease both' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 22 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: 'var(--shadow)',
            }}
          >
            <Icon name="pig" size={30} sw={1.8} />
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 34, marginTop: 12, lineHeight: 1 }}>
            PiggyBank
          </div>
          <div style={{ fontSize: 11, letterSpacing: '2.6px', textTransform: 'uppercase', color: 'var(--text-mute)', marginTop: 5 }}>
            Private Wealth
          </div>
        </div>

        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            boxShadow: 'var(--shadow)',
            padding: '22px 24px 24px',
          }}
        >
          <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 12, background: 'var(--surface-2)', marginBottom: 20 }}>
            {tab('signin', 'Sign in')}
            {tab('signup', 'Create account')}
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'signup' && (
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={labelStyle}>Name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  style={inputStyle}
                />
              </label>
            )}
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={labelStyle}>Email</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                type="email"
                autoComplete="email"
                style={inputStyle}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={labelStyle}>Password</span>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                style={inputStyle}
              />
            </label>

            {error && (
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--negative)',
                  background: 'var(--neg-soft)',
                  padding: '9px 12px',
                  borderRadius: 10,
                }}
              >
                {error}
              </div>
            )}

            <HoverButton
              type="submit"
              disabled={busy}
              baseStyle={{
                padding: 13,
                borderRadius: 12,
                background: 'var(--accent)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 14.5,
                boxShadow: 'var(--shadow)',
                opacity: busy ? 0.7 : 1,
              }}
              hoverStyle={{ filter: 'brightness(1.06)' }}
            >
              {busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Sign in'}
            </HoverButton>
          </form>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-mute)', textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
          Accounts and portfolio data live only in this browser — nothing is sent
          to a server. Clearing site data removes them.
        </div>
      </div>
    </div>
  );
}
