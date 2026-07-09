import { useEffect, useRef, useState } from 'react';
import { cats } from '../../data/portfolio';
import { Icon } from '../../lib/icons';
import { useApp } from '../../store/store';
import { HoverButton } from '../ui/Hover';

const SUGGESTIONS = ['How should I rebalance?', 'Any concentration risk?', 'Tax-saving ideas'];

function ApiKeyCard() {
  const { apiKey, setApiKey } = useApp();
  const [draft, setDraftKey] = useState('');

  const cardStyle = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 18,
    padding: '18px 20px',
    boxShadow: 'var(--shadow)',
  } as const;

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ display: 'flex', color: 'var(--text-dim)' }}>
          <Icon name="key" size={16} />
        </span>
        <div style={{ fontWeight: 600, fontSize: 13.5 }}>Claude API key</div>
        <div style={{ flex: 1 }} />
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 8px',
            borderRadius: 7,
            background: apiKey ? 'var(--pos-soft)' : 'var(--surface-2)',
            color: apiKey ? 'var(--positive)' : 'var(--text-mute)',
          }}
        >
          {apiKey ? 'Live' : 'Built-in replies'}
        </span>
      </div>

      {apiKey ? (
        <>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.6 }}>
            Kiki answers live via Claude using your key
            (…{apiKey.slice(-4)}). It's stored only in this browser and sent
            only to api.anthropic.com.
          </div>
          <button
            onClick={() => setApiKey(null)}
            style={{
              marginTop: 10,
              fontSize: 12.5,
              fontWeight: 600,
              padding: '7px 12px',
              borderRadius: 9,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
              color: 'var(--text-dim)',
            }}
          >
            Remove key
          </button>
        </>
      ) : (
        <>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.6, marginBottom: 10 }}>
            Bring your own Anthropic API key for live Claude answers grounded
            in your portfolio. Without one, Kiki uses smart built-in replies.
            The key is stored only in this browser.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={draft}
              onChange={(e) => setDraftKey(e.target.value)}
              type="password"
              placeholder="sk-ant-…"
              autoComplete="off"
              style={{
                flex: 1,
                minWidth: 0,
                padding: '9px 11px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                outline: 'none',
                fontSize: 13,
              }}
            />
            <HoverButton
              onClick={() => {
                const k = draft.trim();
                if (k) {
                  setApiKey(k);
                  setDraftKey('');
                }
              }}
              baseStyle={{
                padding: '0 14px',
                borderRadius: 10,
                background: 'var(--accent)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 13,
              }}
              hoverStyle={{ filter: 'brightness(1.06)' }}
            >
              Save
            </HoverButton>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-mute)', marginTop: 8, lineHeight: 1.5 }}>
            Get a key at console.anthropic.com → API keys. Usage bills to your
            Anthropic account.
          </div>
        </>
      )}
    </div>
  );
}

export function Concierge() {
  const { messages, thinking, draft, setDraft, sendChat, grandTotal, catTotal, fmt, holdings, apiKey } = useApp();
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking]);

  const grand = grandTotal();
  const topCat = [...cats.map((c) => ({ ...c, v: catTotal(c.id) }))].sort((a, b) => b.v - a.v)[0];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 18, alignItems: 'start', animation: 'pbFade .4s ease both' }}>
      {/* CHAT */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          boxShadow: 'var(--shadow)',
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 150px)',
          minHeight: 520,
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 11 }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background: 'linear-gradient(135deg, var(--accent), var(--sky))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <Icon name="spark" size={20} />
          </span>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>Kiki · Wealth Concierge</div>
            <div style={{ fontSize: 12, color: 'var(--positive)' }}>
              ● Online · {apiKey ? 'live via your Claude key' : 'built-in replies'}
            </div>
          </div>
        </div>

        <div ref={chatRef} style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m, i) => {
            const bot = m.role === 'bot';
            return (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexDirection: bot ? 'row' : 'row-reverse' }}>
                {bot && (
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      flex: 'none',
                      borderRadius: 9,
                      background: 'linear-gradient(135deg, var(--accent), var(--sky))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                    }}
                  >
                    <Icon name="spark" size={15} />
                  </span>
                )}
                <div
                  style={{
                    maxWidth: '78%',
                    padding: '12px 15px',
                    borderRadius: 16,
                    fontSize: 14,
                    lineHeight: 1.55,
                    background: bot ? 'var(--surface-2)' : 'var(--accent)',
                    color: bot ? 'var(--text)' : '#fff',
                    borderTopLeftRadius: bot ? 4 : 16,
                    borderTopRightRadius: bot ? 16 : 4,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {m.text}
                </div>
              </div>
            );
          })}
          {thinking && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span
                style={{
                  width: 30,
                  height: 30,
                  flex: 'none',
                  borderRadius: 9,
                  background: 'linear-gradient(135deg, var(--accent), var(--sky))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <Icon name="spark" size={15} />
              </span>
              <div style={{ display: 'flex', gap: 5, padding: '12px 14px', background: 'var(--surface-2)', borderRadius: 14 }}>
                {[0, 0.2, 0.4].map((d) => (
                  <span key={d} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--text-mute)', animation: `pbBlink 1.2s ${d}s infinite` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {SUGGESTIONS.map((s) => (
              <HoverButton
                key={s}
                onClick={() => sendChat(s)}
                baseStyle={{
                  fontSize: 12.5,
                  padding: '6px 12px',
                  borderRadius: 20,
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-dim)',
                }}
                hoverStyle={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)' }}
              >
                {s}
              </HoverButton>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 14, padding: '6px 6px 6px 16px' }}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  sendChat();
                }
              }}
              placeholder="Ask about your portfolio…"
              style={{ flex: 1, border: 'none', background: 'none', outline: 'none', fontSize: 14, padding: '8px 0' }}
            />
            <HoverButton
              onClick={() => sendChat()}
              baseStyle={{
                width: 40,
                height: 40,
                flex: 'none',
                borderRadius: 10,
                background: 'var(--accent)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              hoverStyle={{ filter: 'brightness(1.06)' }}
            >
              <Icon name="send" size={18} />
            </HoverButton>
          </div>
        </div>
      </div>

      {/* SIDE PANELS */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <ApiKeyCard />

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, padding: '18px 20px', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>Portfolio snapshot</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-mute)' }}>Net worth</div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>{fmt(grand)}</div>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: 'var(--text-mute)' }}>Holdings</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{holdings.length}</div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: 'var(--text-mute)' }}>Top class</div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{topCat.v > 0 ? topCat.label : '—'}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, padding: '18px 20px', boxShadow: 'var(--shadow)' }}>
          <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 6 }}>Kiki can help with</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.7 }}>
            Rebalancing ideas · risk &amp; concentration checks · tax thinking ·
            cash-flow planning. Everything is grounded in the holdings you've
            added.
          </div>
        </div>
      </div>
    </div>
  );
}
