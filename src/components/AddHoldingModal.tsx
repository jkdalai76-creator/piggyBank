import { useState } from 'react';
import { cats } from '../data/portfolio';
import { Icon } from '../lib/icons';
import { useApp } from '../store/store';
import { HoverButton } from './ui/Hover';

export function AddHoldingModal() {
  const {
    addOpen,
    editingId,
    closeAdd,
    formName,
    setFormName,
    formCat,
    setFormCat,
    formValue,
    setFormValue,
    submitAdd,
    currency,
  } = useApp();
  const [nameFocus, setNameFocus] = useState(false);
  const [valFocus, setValFocus] = useState(false);
  if (!addOpen) return null;

  const editing = editingId != null;

  const inputBase = {
    padding: '11px 13px',
    borderRadius: 11,
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    outline: 'none',
    fontSize: 14,
  } as const;

  const label = {
    fontSize: 12,
    letterSpacing: '.6px',
    textTransform: 'uppercase',
    color: 'var(--text-mute)',
  } as const;

  return (
    <div
      onClick={closeAdd}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(20,24,26,.42)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        animation: 'pbFade .18s ease both',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(460px, 94vw)',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 20,
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          animation: 'pbPop .2s ease both',
        }}
      >
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600 }}>
              {editing ? 'Edit holding' : 'Add a holding'}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-mute)' }}>
              {editing
                ? 'Changes reflect instantly across your portfolio.'
                : 'It will reflect instantly across your portfolio.'}
            </div>
          </div>
          <button
            onClick={closeAdd}
            style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={label}>Name</span>
            <input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              onFocus={() => setNameFocus(true)}
              onBlur={() => setNameFocus(false)}
              placeholder="e.g. Reliance Industries"
              autoFocus
              style={{ ...inputBase, borderColor: nameFocus ? 'var(--accent)' : 'var(--border)' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={label}>Asset class</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {cats.map((c) => {
                const on = formCat === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setFormCat(c.id)}
                    style={{
                      padding: '8px 13px',
                      borderRadius: 10,
                      fontSize: 13,
                      fontWeight: 600,
                      border: '1px solid ' + (on ? 'var(--accent)' : 'var(--border)'),
                      background: on ? 'var(--accent-soft)' : 'var(--surface-2)',
                      color: on ? 'var(--accent-deep)' : 'var(--text-dim)',
                    }}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={label}>Value ({currency})</span>
            <input
              value={formValue}
              onChange={(e) => setFormValue(e.target.value)}
              onFocus={() => setValFocus(true)}
              onBlur={() => setValFocus(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitAdd();
              }}
              placeholder="0"
              inputMode="numeric"
              style={{ ...inputBase, fontVariantNumeric: 'tabular-nums', borderColor: valFocus ? 'var(--accent)' : 'var(--border)' }}
            />
          </label>
        </div>

        <div style={{ padding: '16px 24px 22px', display: 'flex', gap: 10 }}>
          <button
            onClick={closeAdd}
            style={{ flex: 1, padding: 12, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--border)', fontWeight: 600, fontSize: 14 }}
          >
            Cancel
          </button>
          <HoverButton
            onClick={submitAdd}
            baseStyle={{ flex: 2, padding: 12, borderRadius: 12, background: 'var(--accent)', color: '#fff', fontWeight: 600, fontSize: 14, boxShadow: 'var(--shadow)' }}
            hoverStyle={{ filter: 'brightness(1.06)' }}
          >
            {editing ? 'Save changes' : 'Add holding'}
          </HoverButton>
        </div>
      </div>
    </div>
  );
}
