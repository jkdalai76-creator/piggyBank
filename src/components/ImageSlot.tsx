import { useCallback, useEffect, useRef, useState } from 'react';
import type { DragEvent } from 'react';

// A pragmatic re-implementation of the design's <image-slot>: click or drag to
// drop a photo, which is downscaled to WebP and persisted in localStorage under
// the slot's id (so property photos survive reloads). Pan/zoom reframing from
// the original is intentionally out of scope for v1.

const ACCEPT = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];
const MAX_DIM = 1200;

async function toDataUrl(file: File, targetW: number): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const cap = Math.min(MAX_DIM, Math.max(1, Math.round(targetW * 2)) || MAX_DIM);
    const scale = Math.min(1, cap / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h);
    return canvas.toDataURL('image/webp', 0.85);
  } finally {
    bitmap.close?.();
  }
}

interface ImageSlotProps {
  /** Full localStorage key the photo persists under (account-scoped). */
  storageKey: string;
  placeholder?: string;
}

export function ImageSlot({ storageKey, placeholder = 'Drop an image' }: ImageSlotProps) {
  const key = storageKey;
  const [url, setUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  });
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (url) localStorage.setItem(key, url);
      else localStorage.removeItem(key);
    } catch {
      // quota exceeded — keep the in-memory image, just don't persist
    }
  }, [url, key]);

  const ingest = useCallback(
    async (file: File | undefined) => {
      setError(null);
      if (!file || ACCEPT.indexOf(file.type) < 0) {
        setError('Drop a PNG, JPEG, WebP, or AVIF image.');
        return;
      }
      try {
        const w = rootRef.current?.clientWidth || MAX_DIM;
        setUrl(await toDataUrl(file, w));
      } catch {
        setError('Could not read that image.');
      }
    },
    [],
  );

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOver(false);
    ingest(e.dataTransfer?.files?.[0]);
  };

  return (
    <div
      ref={rootRef}
      onClick={() => inputRef.current?.click()}
      onDragEnter={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      style={{
        position: 'absolute',
        inset: 0,
        cursor: 'pointer',
        background: url ? undefined : 'var(--surface-2)',
        outline: over ? '2px solid var(--accent)' : 'none',
        outlineOffset: '-2px',
        overflow: 'hidden',
      }}
      title={url ? 'Click to replace photo' : placeholder}
    >
      {url ? (
        <img
          src={url}
          alt=""
          draggable={false}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            textAlign: 'center',
            padding: 12,
            color: 'var(--text-mute)',
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
          <div style={{ fontSize: 12, fontWeight: 500, maxWidth: '90%' }}>
            {error || placeholder}
          </div>
          <div style={{ fontSize: 11 }}>
            or <u>browse files</u>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(',')}
        hidden
        onChange={(e) => {
          ingest(e.target.files?.[0] || undefined);
          e.target.value = '';
        }}
      />
    </div>
  );
}
