import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Gift,
  Lock,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import {
  HERO_HOODIE_THEMES,
  MERCH_SPONSORS,
  REWARDS_CATALOG,
  generateVoucherCode,
  getNextUnlockedOrTarget,
} from '../lib/rewardsCatalog.js';
import MerchArtwork from './MerchArtwork.jsx';

const FILTER_CHIPS = ['All', 'Apparel', 'Accessories', 'Bundles', 'Unlocked', 'Claimed'];

function DeterministicQrSvg({ code = 'MMMUT-RW-0000' }) {
  const cells = [];
  let hash = 2166136261;
  for (let i = 0; i < code.length; i += 1) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < 9; r += 1) {
    for (let c = 0; c < 9; c += 1) {
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= 6;
      const inBottomLeft = r >= 6 && c < 3;
      let on = false;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r >= 6 ? r - 6 : r;
        const lc = c >= 6 ? c - 6 : c;
        on = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      } else {
        const bit = ((hash >>> ((r * 9 + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        on = bit === 1;
      }
      if (on) cells.push({ r, c });
    }
  }

  return (
    <svg
      viewBox="0 0 90 90"
      className="h-20 w-20 rounded-lg border border-white/15 bg-white p-1.5"
      role="img"
      aria-label={`Campus Pickup QR for ${code}`}
    >
      {cells.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={c * 10 + 1}
          y={r * 10 + 1}
          width="8"
          height="8"
          rx="1.2"
          fill="#060A13"
        />
      ))}
    </svg>
  );
}

export function VoucherPassPrintModal({ voucher, institutionName, onClose }) {
  if (!voucher) return null;
  const reward = REWARDS_CATALOG.find((r) => r.id === voucher.rewardId);
  const sponsorName = voucher.sponsorName || reward?.sponsor?.name || 'Techsrijan';

  return (
    <div
      className="print-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="print-modal-shell max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#090F1D]/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              SAC Campus Merch Pickup Pass
            </p>
            <h3 className="text-base font-extrabold text-white">{voucher.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button type="button" onClick={onClose} className="btn-ghost rounded-lg p-2">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Crisp White Printable Pickup Slip */}
        <div className="print-only-container mx-auto max-w-[640px] rounded-xl border-2 border-slate-900 bg-white p-6 text-slate-900 shadow-xl">
          <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                CIVIC REWARDS REDEMPTION PASS · SAC DESK
              </p>
              <h4 className="mt-1 text-lg font-extrabold uppercase text-slate-950">
                {institutionName || 'MMMUT Gorakhpur — Campus Innovation'}
              </h4>
              <p className="text-xs text-slate-600">
                Sponsored by <strong>{sponsorName}</strong> · Demo Showcase
              </p>
            </div>
            <DeterministicQrSvg code={voucher.code} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-300 bg-slate-50 p-4 text-xs">
            <div>
              <span className="block font-mono text-[10px] uppercase text-slate-500">
                Pickup Voucher Code
              </span>
              <span className="font-mono text-base font-extrabold text-slate-950">
                {voucher.code}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase text-slate-500">Status</span>
              <span className="font-bold text-emerald-700">{voucher.status}</span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase text-slate-500">
                Merchandise Item
              </span>
              <span className="font-bold text-slate-900">{voucher.title}</span>
              {voucher.editionLabel && (
                <span className="block text-[11px] font-semibold text-emerald-800">
                  Edition: {voucher.editionLabel}
                </span>
              )}
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase text-slate-500">
                Variant (Color · Size)
              </span>
              <span className="font-semibold text-slate-900">
                {voucher.color} · {voucher.size}
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase text-slate-500">
                Recipient Student
              </span>
              <span className="font-semibold text-slate-900">{voucher.recipient}</span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase text-slate-500">
                Hostel / Branch
              </span>
              <span className="font-semibold text-slate-900">{voucher.hostel}</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-slate-400 pt-3 text-[11px] text-slate-600">
            <span>
              Claimed On:{' '}
              {new Date(voucher.claimedAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
            <span className="font-mono font-bold text-slate-800">
              Sponsored by {sponsorName} · SAC VERIFIED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RewardsStoreSection({
  mode = 'store', // 'store' | 'vouchers'
  state,
  onSwitchSubTab,
  onClaimReward,
  onNotify,
}) {
  const { userProfile, claimedRewards = [], institutionName } = state;
  const xp = userProfile?.xp || 0;
  const spamStrikes = userProfile?.spamStrikes || 0;
  const trustScore = typeof userProfile?.trustScore === 'number' ? userProfile.trustScore : 100;
  const merchFrozen = Boolean(userProfile?.merchFrozen || spamStrikes >= 3 || trustScore < 50);

  const summary = useMemo(
    () => getNextUnlockedOrTarget(xp, claimedRewards),
    [xp, claimedRewards]
  );

  const claimedMap = useMemo(() => {
    const map = new Map();
    for (const item of claimedRewards) {
      map.set(item.rewardId, item);
    }
    return map;
  }, [claimedRewards]);

  // Per-reward selected color/size + hero theme state
  const [heroThemeId, setHeroThemeId] = useState('doom');
  const [selections, setSelections] = useState(() => {
    const init = {};
    for (const r of REWARDS_CATALOG) {
      init[r.id] = {
        color: r.colors[0]?.name || 'Standard',
        size: r.sizes[0] || 'Standard',
      };
    }
    return init;
  });

  const [filterChip, setFilterChip] = useState('All');
  const [showEarnGuide, setShowEarnGuide] = useState(false);
  const [claimingReward, setClaimingReward] = useState(null);
  const [claimRecipient, setClaimRecipient] = useState(userProfile.name || 'Ishita Sharma');
  const [claimHostel, setClaimHostel] = useState(
    `${userProfile.hostel || 'Hostel B'} · ${userProfile.branch || 'CSE'}`
  );
  const [justClaimedVoucher, setJustClaimedVoucher] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');
  const [printVoucher, setPrintVoucher] = useState(null);

  const setRewardOption = (rewardId, patch) => {
    setSelections((prev) => ({
      ...prev,
      [rewardId]: { ...(prev[rewardId] || {}), ...patch },
    }));
  };

  const openClaimModal = (reward) => {
    if (merchFrozen) {
      onNotify?.(
        'Redemption Frozen — Multiple Fake Reports Detected. Contact Dean Student Welfare to appeal.',
        'warn'
      );
      return;
    }
    setClaimRecipient(userProfile.name || 'Ishita Sharma');
    setClaimHostel(`${userProfile.hostel || 'Hostel B'} · ${userProfile.branch || 'CSE'}`);
    setJustClaimedVoucher(null);
    setClaimingReward(reward);
  };

  const heroReward = REWARDS_CATALOG.find((r) => r.featured) || REWARDS_CATALOG[3];
  const activeHeroTheme =
    HERO_HOODIE_THEMES.find((t) => t.id === heroThemeId) || HERO_HOODIE_THEMES[0];

  const handleConfirmClaim = (e) => {
    e.preventDefault();
    if (!claimingReward || merchFrozen) return;
    if (claimedMap.has(claimingReward.id)) return;
    if (xp < claimingReward.xpRequired) return;

    const sel = selections[claimingReward.id] || {
      color: claimingReward.colors[0]?.name || 'Standard',
      size: claimingReward.sizes[0] || 'Standard',
    };

    const isHero = claimingReward.id === heroReward.id;
    const isDoomCard = claimingReward.id === 'rw-doom-hoodie';
    const editionLabel = isHero
      ? activeHeroTheme.editionLabel
      : isDoomCard
      ? 'Dr. Doom Special Edition (Marvel Theme)'
      : '';

    const voucher = {
      rewardId: claimingReward.id,
      title: claimingReward.title,
      code: generateVoucherCode(claimingReward.id),
      size: sel.size,
      color: isHero ? activeHeroTheme.name : sel.color,
      theme: isHero ? activeHeroTheme.id : isDoomCard ? 'doom' : 'classic',
      editionLabel,
      sponsorName: claimingReward.sponsor?.name || 'Techsrijan',
      recipient: claimRecipient.trim() || userProfile.name || 'Student',
      hostel: claimHostel.trim() || userProfile.hostel || 'Campus Hostel',
      claimedAt: new Date().toISOString(),
      status: 'Ready for Pickup',
    };

    onClaimReward?.(voucher);
    setJustClaimedVoucher(voucher);
  };

  const handleCopyVoucherCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedCode(code);
    onNotify?.(`Copied pickup code ${code}`, 'success');
    setTimeout(() => setCopiedCode(''), 1800);
  };

  const heroSel = selections[heroReward.id] || {
    color: activeHeroTheme.name,
    size: heroReward.sizes[0],
  };
  const heroClaimed = claimedMap.get(heroReward.id);
  const heroUnlocked = xp >= heroReward.xpRequired;
  const heroPct = Math.min(100, Math.round((xp / heroReward.xpRequired) * 100));

  const filteredCatalog = useMemo(() => {
    return REWARDS_CATALOG.filter((r) => {
      const isClaimed = claimedMap.has(r.id);
      const isUnlocked = xp >= r.xpRequired;
      if (filterChip === 'All') return true;
      if (filterChip === 'Unlocked') return isUnlocked && !isClaimed;
      if (filterChip === 'Claimed') return isClaimed;
      return r.category === filterChip;
    });
  }, [filterChip, claimedMap, xp]);

  if (mode === 'vouchers') {
    return (
      <div className="space-y-5">
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
          <div>
            <h3 className="text-base font-extrabold text-white">My Campus Merch Vouchers</h3>
            <p className="text-xs text-slate-400">
              Show your pickup code &amp; QR pass at the Student Activity Center (SAC) Desk
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchSubTab?.('store')}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
          >
            <Gift className="h-3.5 w-3.5" />
            Browse Merch Store
          </button>
        </div>

        {claimedRewards.length === 0 ? (
          <div className="glass-card rounded-2xl border-dashed p-10 text-center">
            <Ticket className="mx-auto h-9 w-9 text-cyan-400/70" />
            <h4 className="mt-3 text-sm font-bold text-white">No Merch Vouchers Claimed Yet</h4>
            <p className="mt-1 text-xs text-slate-400">
              {summary.claimableCount > 0
                ? `You have ${summary.claimableCount} unlocked reward${
                    summary.claimableCount === 1 ? '' : 's'
                  } waiting — Claim now without spending your XP!`
                : `Earn ${summary.xpRemaining} more Civic XP to unlock your next merch drop.`}
            </p>
            <button
              type="button"
              onClick={() => onSwitchSubTab?.('store')}
              className="btn-primary mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {summary.claimableCount > 0 ? 'Claim Unlocked Reward' : 'View Rewards Catalog'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {claimedRewards.map((v) => {
              const reward = REWARDS_CATALOG.find((r) => r.id === v.rewardId);
              const colorObj =
                reward?.colors?.find((c) => c.name === v.color) || reward?.colors?.[0];
              const artThemeKey = v.theme || colorObj?.themeKey || 'classic';
              const artPrimary =
                v.theme && HERO_HOODIE_THEMES.find((t) => t.id === v.theme)?.primary ||
                colorObj?.primary;
              const artAccent =
                v.theme && HERO_HOODIE_THEMES.find((t) => t.id === v.theme)?.accent ||
                colorObj?.accent;
              const sponsorLabel = v.sponsorName || reward?.sponsor?.name || 'Techsrijan';

              return (
                <div
                  key={v.code}
                  className="glass-card relative overflow-hidden rounded-2xl border-emerald-500/35 p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-24 shrink-0 overflow-hidden rounded-xl border border-white/10">
                        <MerchArtwork
                          type={reward?.artwork || 'hoodie'}
                          primaryColor={artPrimary}
                          accentColor={artAccent}
                          themeKey={artThemeKey}
                          className="h-20 w-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            {v.status} at SAC Desk
                          </span>
                          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                            Sponsored by {sponsorLabel}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-extrabold text-white truncate">
                          {v.title}
                        </h4>
                        {v.editionLabel && (
                          <p className="text-[11px] font-semibold text-emerald-300">
                            {v.editionLabel}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-slate-300">
                          {v.color} · Size <span className="font-mono font-bold">{v.size}</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {v.recipient} ({v.hostel})
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <DeterministicQrSvg code={v.code} />
                      <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                        Campus Pickup QR
                      </span>
                    </div>
                  </div>

                  <div className="my-4 border-t border-dashed border-white/15" />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="block font-mono text-[10px] uppercase text-slate-500">
                        Pickup Code
                      </span>
                      <span className="font-mono text-sm font-extrabold tracking-wide text-cyan-300">
                        {v.code}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyVoucherCode(v.code)}
                        className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                      >
                        {copiedCode === v.code ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedCode === v.code ? 'Copied' : 'Copy Code'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintVoucher(v)}
                        className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Print Pickup Pass
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <VoucherPassPrintModal
          voucher={printVoucher}
          institutionName={institutionName}
          onClose={() => setPrintVoucher(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Redemption Frozen Banner if 3 Strikes or Trust < 50% */}
      {merchFrozen && (
        <div className="glass-card rounded-2xl border-rose-500/55 bg-rose-950/35 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
                  Redemption Frozen — Multiple Fake Reports Detected
                </p>
                <p className="mt-0.5 text-xs text-rose-100/90">
                  Trust Score dropped to <strong>{trustScore}%</strong> ({spamStrikes}/3 spam strikes).
                  New merch claims are locked. Contact Dean Student Welfare to appeal or click Reset Demo Data.
                </p>
              </div>
            </div>
            <span className="rounded-lg border border-rose-500/50 bg-rose-500/20 px-3 py-1 font-mono text-xs font-bold text-rose-200">
              MERCH FROZEN
            </span>
          </div>
        </div>
      )}

      {/* Top KPI / Transparency Strip */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-bold text-white">
              Milestone Rewards — Claiming NEVER deducts Lifetime Civic XP
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
              Anti-Spam Shield · Trust {trustScore}% · Strikes {spamStrikes}/3
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/35 bg-indigo-500/15 px-3 py-0.5 font-mono text-[10px] font-bold text-indigo-200">
              Anti-Spam Verified Pool · Demo Merch Edition
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#080D18]/85 p-3">
            <span className="text-[11px] text-slate-400">Lifetime Civic XP</span>
            <p className="mt-1 font-mono text-xl font-extrabold text-cyan-300 tabular-nums">
              {xp} XP
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
            <span className="text-[11px] text-emerald-200">Ready to Claim</span>
            <p className="mt-1 font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
              {merchFrozen ? 0 : summary.claimableCount}
            </p>
          </div>
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3">
            <span className="text-[11px] text-indigo-200">Claimed Drops</span>
            <p className="mt-1 font-mono text-xl font-extrabold text-indigo-300 tabular-nums">
              {summary.claimedCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#080D18]/85 p-3">
            <span className="text-[11px] text-slate-400">Next Milestone</span>
            <p className="mt-1 text-xs font-bold text-white truncate">
              {summary.nextReward
                ? `${summary.nextReward.title.replace('Campus Innovation ', '')}`
                : 'All Milestones Unlocked!'}
            </p>
            {summary.nextReward && (
              <p className="font-mono text-[11px] text-amber-300 tabular-nums">
                {summary.xpRemaining} XP left ({summary.nextReward.xpRequired} XP)
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Powered By — Merch Sponsors & Funding Model Strip */}
      <div className="glass-card rounded-2xl border-cyan-500/25 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Powered By — Merch Sponsors &amp; Funding Model
            </h3>
          </div>
          <span className="rounded border border-white/10 bg-[#080D18] px-2 py-0.5 font-mono text-[10px] text-slate-400">
            Demo Sponsor Concept
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {MERCH_SPONSORS.map((sp) => (
            <span
              key={sp.name}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#080D18]/90 px-3 py-1.5 text-xs font-semibold text-slate-100"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  sp.tone === 'emerald'
                    ? 'bg-emerald-400'
                    : sp.tone === 'cyan'
                    ? 'bg-cyan-400'
                    : sp.tone === 'indigo'
                    ? 'bg-indigo-400'
                    : sp.tone === 'amber'
                    ? 'bg-amber-400'
                    : 'bg-slate-400'
                }`}
              />
              {sp.name}
              <span className="text-[10px] font-normal text-slate-400">({sp.role})</span>
            </span>
          ))}
        </div>

        <p className="mt-2.5 text-[11px] text-slate-400">
          0% Student Cost — Merch funded via festival/brand sponsor slots, alumni civic pool &amp;
          zero-cost partner coupons. Add your brand here!
        </p>
      </div>

      {/* Featured Hero Card: 1,000 XP Signature Hoodie with 5-Theme Marvel Switcher */}
      <div className="glass-card relative overflow-hidden rounded-2xl border-emerald-500/35 p-6">
        <div
          className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/12 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080D18]/90 p-3">
              <MerchArtwork
                type={heroReward.artwork}
                primaryColor={activeHeroTheme.primary}
                accentColor={activeHeroTheme.accent}
                themeKey={activeHeroTheme.id}
                className="h-52 w-full"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-amber-400/45 bg-amber-400/15 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Featured Signature Drop
              </span>
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                {heroReward.xpRequired.toLocaleString()} XP
              </span>
              <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                {heroReward.sponsor.tagline}
              </span>
              {activeHeroTheme.isMarvel && (
                <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                  Fan-Inspired Theme · Demo Showcase
                </span>
              )}
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                {heroReward.title}
              </h2>
              <p className="mt-0.5 text-xs font-bold text-emerald-300">
                {activeHeroTheme.subtitle}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeHeroTheme.description}
              </p>
            </div>

            {/* 5-Theme Marvel + Classic Switcher */}
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Edition Theme: <span className="text-emerald-300">{activeHeroTheme.name}</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {HERO_HOODIE_THEMES.map((theme) => {
                  const active = theme.id === activeHeroTheme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        setHeroThemeId(theme.id);
                        setRewardOption(heroReward.id, { color: theme.name });
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/20 text-white shadow-[0_0_16px_-4px_rgba(16,185,129,0.65)]'
                          : 'border-white/10 bg-[#080D18] text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/30"
                        style={{ backgroundColor: theme.primary }}
                      />
                      {theme.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Chips */}
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Size
              </span>
              <div className="flex flex-wrap gap-1.5">
                {heroReward.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setRewardOption(heroReward.id, { size: sz })}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition ${
                      heroSel.size === sz
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-white/10 bg-[#080D18] text-slate-400 hover:text-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Progress Bar & CTA */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Milestone Progress</span>
                <span className="font-mono font-bold text-cyan-300 tabular-nums">
                  {xp.toLocaleString()} / {heroReward.xpRequired.toLocaleString()} XP
                  {!heroUnlocked && ` · ${(heroReward.xpRequired - xp).toLocaleString()} XP away`}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 transition-all duration-500"
                  style={{ width: `${heroPct}%` }}
                />
              </div>

              <div className="pt-1">
                {heroClaimed ? (
                  <button
                    type="button"
                    onClick={() => onSwitchSubTab?.('vouchers')}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Claimed ✓ · View Voucher ({heroClaimed.code})
                  </button>
                ) : merchFrozen ? (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200">
                    <ShieldAlert className="h-4 w-4" />
                    Claiming Locked (Merch Frozen)
                  </span>
                ) : heroUnlocked ? (
                  <button
                    type="button"
                    onClick={() => openClaimModal(heroReward)}
                    className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs"
                  >
                    <Gift className="h-4 w-4" />
                    Claim Free Hoodie ({activeHeroTheme.shortLabel})
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#080D18] px-4 py-2.5 text-xs font-semibold text-slate-400">
                    <Lock className="h-3.5 w-3.5 text-amber-400" />
                    Locked — Earn {(heroReward.xpRequired - xp).toLocaleString()} more XP
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Chips + How to Earn XP Faster Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setFilterChip(chip)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                filterChip === chip
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowEarnGuide((v) => !v)}
          className="btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-cyan-300"
        >
          <Sparkles className="h-3.5 w-3.5" />
          How to earn XP faster
          {showEarnGuide ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {showEarnGuide && (
        <div className="glass-card flex flex-wrap items-center gap-2 rounded-xl border-cyan-500/25 p-3.5 text-[11px]">
          <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-medium text-slate-200">
            Submit Verified Issue <strong className="font-mono text-cyan-300">+20 XP</strong>
          </span>
          <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-medium text-slate-200">
            Upvote Duplicate <strong className="font-mono text-emerald-300">+25 XP</strong>
          </span>
          <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-medium text-slate-200">
            Verify Resolved Fix <strong className="font-mono text-emerald-300">+30 XP</strong>
          </span>
          <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-medium text-slate-200">
            Release Lab Early <strong className="font-mono text-indigo-300">+20 XP</strong>
          </span>
          <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-medium text-slate-200">
            Daily/Weekly Quests <strong className="font-mono text-amber-300">+30–45 XP</strong>
          </span>
        </div>
      )}

      {/* Responsive Merch Catalog Grid (All 7 Drops including Dr. Doom Collector Edition) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredCatalog.map((reward) => {
          const isHeroItem = reward.id === heroReward.id;
          const sel = selections[reward.id] || {
            color: reward.colors[0]?.name,
            size: reward.sizes[0],
          };
          const colorObj =
            reward.colors.find((c) => c.name === sel.color) || reward.colors[0];
          const artThemeKey = isHeroItem
            ? activeHeroTheme.id
            : colorObj?.themeKey || 'classic';
          const artPrimary = isHeroItem ? activeHeroTheme.primary : colorObj?.primary;
          const artAccent = isHeroItem ? activeHeroTheme.accent : colorObj?.accent;
          const claimed = claimedMap.get(reward.id);
          const unlocked = xp >= reward.xpRequired;
          const pct = Math.min(100, Math.round((xp / reward.xpRequired) * 100));

          return (
            <div
              key={reward.id}
              className={`glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-4 ${
                reward.isMarvelCollector
                  ? 'border-emerald-400/45 bg-gradient-to-b from-emerald-950/20 to-[#0D1526]/80'
                  : unlocked && !claimed
                  ? 'border-emerald-500/40'
                  : ''
              }`}
            >
              <div>
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080D18]">
                  <MerchArtwork
                    type={reward.artwork}
                    primaryColor={artPrimary}
                    accentColor={artAccent}
                    themeKey={artThemeKey}
                    className="h-36 w-full"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                      {reward.category}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
                        reward.isMarvelCollector
                          ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                          : 'border-indigo-500/35 bg-indigo-500/15 text-indigo-200'
                      }`}
                    >
                      {reward.tag}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-cyan-300 tabular-nums">
                    {reward.xpRequired.toLocaleString()} XP
                  </span>
                </div>

                <h4 className="mt-2 text-sm font-bold text-white leading-snug">{reward.title}</h4>
                {reward.isMarvelCollector && (
                  <p className="mt-0.5 text-[11px] font-semibold text-emerald-300">
                    {reward.tierLabel} · Fan-Inspired Demo Showcase
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{reward.description}</p>

                {/* Sponsor Pill on Every Card */}
                {reward.sponsor && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                    <span>{reward.sponsor.tagline}</span>
                    <span className="text-slate-400 font-normal">· Demo</span>
                  </div>
                )}

                {/* Swatches & Size selector */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                  <div className="flex items-center gap-1.5">
                    {reward.colors.map((c) => {
                      const active = isHeroItem
                        ? activeHeroTheme.name === c.name
                        : sel.color === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => {
                            setRewardOption(reward.id, { color: c.name });
                            if (isHeroItem && c.themeKey) setHeroThemeId(c.themeKey);
                          }}
                          title={c.name}
                          className={`h-5 w-5 rounded-full border-2 transition ${
                            active ? 'border-emerald-400 scale-110' : 'border-white/20'
                          }`}
                          style={{ backgroundColor: c.primary }}
                        />
                      );
                    })}
                    <span className="ml-1 text-[10px] text-slate-400 truncate max-w-[110px]">
                      {isHeroItem ? activeHeroTheme.shortLabel : sel.color}
                    </span>
                  </div>

                  <select
                    value={sel.size}
                    onChange={(e) => setRewardOption(reward.id, { size: e.target.value })}
                    className="inset-control rounded-lg px-2 py-1 font-mono text-[11px] text-slate-200"
                    aria-label={`Select size for ${reward.title}`}
                  >
                    {reward.sizes.map((sz) => (
                      <option key={sz} value={sz} className="bg-[#090F1D]">
                        Size: {sz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {!unlocked && (
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Progress</span>
                      <span className="font-mono text-amber-300 tabular-nums">
                        {(reward.xpRequired - xp).toLocaleString()} XP more to unlock
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}

                {claimed ? (
                  <button
                    type="button"
                    onClick={() => onSwitchSubTab?.('vouchers')}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Claimed ✓ · View Voucher
                  </button>
                ) : merchFrozen ? (
                  <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Merch Frozen
                  </div>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => openClaimModal(reward)}
                    className="btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    Claim Free Reward
                  </button>
                ) : (
                  <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#080D18] px-3 py-2 text-xs font-semibold text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    Unlock at {reward.xpRequired.toLocaleString()} XP
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Claim Modal */}
      {claimingReward && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setClaimingReward(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#090F1D]/95 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    Free Milestone Claim · Zero XP Deducted
                  </span>
                  {claimingReward.sponsor && (
                    <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                      {claimingReward.sponsor.tagline}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-base font-extrabold text-white">
                  {claimingReward.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setClaimingReward(null)}
                className="btn-ghost rounded-lg p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {justClaimedVoucher ? (
              <div className="mt-5 space-y-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-500/20 text-emerald-300">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Reward Claimed! Ready for SAC Pickup
                  </p>
                  <p className="mt-1 font-mono text-lg font-extrabold text-cyan-300">
                    {justClaimedVoucher.code}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {justClaimedVoucher.color} · Size {justClaimedVoucher.size} · Sponsored by{' '}
                    {justClaimedVoucher.sponsorName}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setClaimingReward(null);
                      onSwitchSubTab?.('vouchers');
                    }}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    View Voucher &amp; QR Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setClaimingReward(null)}
                    className="btn-ghost rounded-xl px-4 py-2 text-xs"
                  >
                    Keep Browsing
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmClaim} className="mt-4 space-y-4">
                {(() => {
                  const isHeroClaim = claimingReward.id === heroReward.id;
                  const sel = selections[claimingReward.id] || {
                    color: claimingReward.colors[0].name,
                    size: claimingReward.sizes[0],
                  };
                  const colorObj =
                    claimingReward.colors.find((c) => c.name === sel.color) ||
                    claimingReward.colors[0];
                  return (
                    <>
                      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080D18]">
                        <MerchArtwork
                          type={claimingReward.artwork}
                          primaryColor={isHeroClaim ? activeHeroTheme.primary : colorObj.primary}
                          accentColor={isHeroClaim ? activeHeroTheme.accent : colorObj.accent}
                          themeKey={isHeroClaim ? activeHeroTheme.id : colorObj.themeKey || 'classic'}
                          className="h-36 w-full"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-medium text-slate-300">
                            {isHeroClaim ? 'Edition Theme' : 'Colorway'}
                          </label>
                          {isHeroClaim ? (
                            <select
                              value={activeHeroTheme.id}
                              onChange={(e) => {
                                const t = HERO_HOODIE_THEMES.find((x) => x.id === e.target.value);
                                setHeroThemeId(e.target.value);
                                if (t) setRewardOption(claimingReward.id, { color: t.name });
                              }}
                              className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100"
                            >
                              {HERO_HOODIE_THEMES.map((t) => (
                                <option key={t.id} value={t.id} className="bg-[#090F1D]">
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <select
                              value={sel.color}
                              onChange={(e) =>
                                setRewardOption(claimingReward.id, { color: e.target.value })
                              }
                              className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100"
                            >
                              {claimingReward.colors.map((c) => (
                                <option key={c.name} value={c.name} className="bg-[#090F1D]">
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-slate-300">
                            Size
                          </label>
                          <select
                            value={sel.size}
                            onChange={(e) =>
                              setRewardOption(claimingReward.id, { size: e.target.value })
                            }
                            className="inset-control w-full rounded-xl px-3 py-2 font-mono text-xs text-slate-100"
                          >
                            {claimingReward.sizes.map((sz) => (
                              <option key={sz} value={sz} className="bg-[#090F1D]">
                                {sz}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </>
                  );
                })()}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Recipient Name
                    </label>
                    <input
                      type="text"
                      required
                      value={claimRecipient}
                      onChange={(e) => setClaimRecipient(e.target.value)}
                      className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Hostel / Dept
                    </label>
                    <input
                      type="text"
                      required
                      value={claimHostel}
                      onChange={(e) => setClaimHostel(e.target.value)}
                      className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 px-3 py-2 text-[11px] text-cyan-200">
                  Pickup Location: <strong>Student Activity Center (SAC) Desk</strong> ·{' '}
                  {claimingReward.sponsor?.badge || 'Demo Sponsor Showcase'}
                </div>

                <button
                  type="submit"
                  className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs"
                >
                  <Gift className="h-4 w-4" />
                  Confirm Free Claim
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
