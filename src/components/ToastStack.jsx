import React from 'react';
import { AlertTriangle, CheckCircle2, Sparkles, X } from 'lucide-react';

const CONFETTI_PARTICLES = [
  { tx: '-56px', ty: '-48px', rot: '-45deg', color: '#10b981' },
  { tx: '54px', ty: '-52px', rot: '40deg', color: '#06b6d4' },
  { tx: '-38px', ty: '-72px', rot: '-75deg', color: '#f59e0b' },
  { tx: '32px', ty: '-74px', rot: '65deg', color: '#6366f1' },
  { tx: '-68px', ty: '-16px', rot: '-25deg', color: '#34d399' },
  { tx: '66px', ty: '-14px', rot: '28deg', color: '#22d3ee' },
  { tx: '0px', ty: '-82px', rot: '12deg', color: '#fbbf24' },
  { tx: '-20px', ty: '-58px', rot: '-35deg', color: '#a78bfa' },
];

export function CelebrationBurst({ burstKey }) {
  if (!burstKey) return null;

  return (
    <div
      key={burstKey}
      className="no-print pointer-events-none fixed bottom-20 right-16 z-50"
      aria-hidden="true"
    >
      {CONFETTI_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="confetti-particle absolute h-2.5 w-2.5 rounded-sm"
          style={{
            backgroundColor: p.color,
            '--tx': p.tx,
            '--ty': p.ty,
            '--rot': p.rot,
          }}
        />
      ))}
    </div>
  );
}

export default function ToastStack({ toasts = [], onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const isWarn = t.tone === 'warn';
        const isSuccess = t.tone === 'success';
        return (
          <div
            key={t.id}
            className={`glass-card flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs font-medium shadow-2xl ${
              isWarn
                ? 'border-amber-500/40 text-amber-100'
                : isSuccess
                ? 'border-emerald-500/40 text-emerald-100'
                : 'border-cyan-500/35 text-slate-100'
            }`}
          >
            {isWarn ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            ) : isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
            )}
            <span className="flex-1 leading-relaxed">{t.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="rounded p-0.5 text-slate-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
