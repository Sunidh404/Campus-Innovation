import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Gift,
  Lock,
  Medal,
  Sparkles,
  Target,
  Ticket,
  Trophy,
} from 'lucide-react';
import { BADGE_DEFINITIONS, QUEST_DEFINITIONS, getLevelInfo } from '../data/seedData.js';
import { getNextUnlockedOrTarget } from '../lib/rewardsCatalog.js';
import RewardsStoreSection from './RewardsStoreSection.jsx';

export default function LeaderboardView({
  state,
  subTab = 'quests',
  onChangeSubTab,
  onClaimQuest,
  onClaimReward,
  onNotify,
}) {
  const { userProfile, leaderboard, claimedRewards = [] } = state;
  const levelInfo = getLevelInfo(userProfile.xp);
  const rewardSummary = getNextUnlockedOrTarget(userProfile.xp, claimedRewards);

  const sortedTeams = [...leaderboard].sort((a, b) => b.xp - a.xp);
  const maxTeamXp = Math.max(1, sortedTeams[0]?.xp || 1);
  const unlockedBadgesCount = BADGE_DEFINITIONS.filter(
    (b) => (userProfile.stats[b.statKey] || 0) >= b.target
  ).length;

  return (
    <div className="space-y-6">
      {/* Hero Profile & Rank Card */}
      <div className="glass-card relative overflow-hidden rounded-2xl border-emerald-500/30 p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-emerald-400/50 bg-gradient-to-br from-emerald-500/25 via-cyan-500/20 to-indigo-500/20 text-2xl font-extrabold text-emerald-200 shadow-[0_0_24px_-4px_rgba(16,185,129,0.5)]">
              {userProfile.name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold tracking-tight text-white">
                  {userProfile.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  <Crown className="h-3.5 w-3.5" />
                  {levelInfo.level} (Tier {levelInfo.tier})
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-300">
                  <Flame className="h-3.5 w-3.5" />
                  {userProfile.streakDays}-Day Streak
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {userProfile.role} · {userProfile.hostel} ({userProfile.branch})
              </p>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-mono text-slate-300">
                  Badges: <strong className="text-amber-300">{unlockedBadgesCount}/6</strong>
                </span>
                <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-mono text-slate-300">
                  Verified Fixes:{' '}
                  <strong className="text-emerald-300">{userProfile.stats.verifiedCount || 0}</strong>
                </span>
                <span className="rounded-lg border border-white/10 bg-[#080D18] px-2.5 py-1 font-mono text-slate-300">
                  Dups Saved:{' '}
                  <strong className="text-cyan-300">
                    {userProfile.stats.duplicatesPrevented || 0}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#080D18]/80 p-4">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-300">Civic Karma Progress</span>
              <span className="font-mono font-bold text-emerald-300 tabular-nums">
                {userProfile.xp} / {levelInfo.nextXp} XP
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 transition-all duration-500"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>Freshman &rarr; Scout &rarr; Steward &rarr; Campus Lead</span>
              <span className="font-mono font-semibold text-cyan-300">{levelInfo.progress}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Sub-Tab Switcher */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeSubTab?.('quests')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'quests'
                ? 'bg-white/[0.1] text-white border border-white/15'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            Quests &amp; Leaderboard
          </button>
          <button
            type="button"
            onClick={() => onChangeSubTab?.('store')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'store'
                ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Gift className="h-3.5 w-3.5 text-emerald-400" />
            Rewards &amp; Merch Store
            {rewardSummary.claimableCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950 animate-pulse">
                {rewardSummary.claimableCount} Ready
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onChangeSubTab?.('vouchers')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === 'vouchers'
                ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ticket className="h-3.5 w-3.5 text-indigo-400" />
            My Vouchers
            <span className="rounded-full border border-white/10 bg-[#080D18] px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {claimedRewards.length}
            </span>
          </button>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 font-mono text-[11px] text-slate-400">
          Milestone-Unlock · Zero XP Spend
        </span>
      </div>

      {subTab === 'store' || subTab === 'vouchers' ? (
        <RewardsStoreSection
          mode={subTab}
          state={state}
          onSwitchSubTab={onChangeSubTab}
          onClaimReward={onClaimReward}
          onNotify={onNotify}
        />
      ) : (
        <>
          {/* Compact Rewards Teaser Strip */}
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-emerald-500/30 bg-gradient-to-r from-emerald-950/25 via-[#0D1526]/80 to-indigo-950/25 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                <Gift className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-white">
                  {rewardSummary.claimableCount > 0
                    ? `${rewardSummary.claimableCount} Free Reward${
                        rewardSummary.claimableCount === 1 ? '' : 's'
                      } Ready to Claim!`
                    : rewardSummary.nextReward
                    ? `Next Free Drop: ${rewardSummary.nextReward.title.replace('Campus Innovation ', '')} at ${rewardSummary.nextReward.xpRequired.toLocaleString()} XP`
                    : 'All MMMUT Campus Merch Milestones Unlocked!'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {rewardSummary.nextReward
                    ? `${rewardSummary.xpRemaining.toLocaleString()} XP away · Claiming never deducts Lifetime XP`
                    : 'View your digital pickup vouchers in My Vouchers'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChangeSubTab?.('store')}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs shrink-0"
            >
              Open Merch Store <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Quests + 6 Civic Badges */}
        <div className="xl:col-span-7 space-y-6">
          {/* Interactive Quests */}
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Interactive Daily &amp; Weekly Quests</h3>
              </div>
              <span className="text-xs text-slate-400">Auto-tracks your campus actions</span>
            </div>

            <div className="space-y-3">
              {QUEST_DEFINITIONS.map((quest) => {
                const current = Math.min(quest.target, userProfile.stats[quest.statKey] || 0);
                const isReady = current >= quest.target;
                const isClaimed = userProfile.claimedQuests.includes(quest.id);
                const pct = Math.round((current / quest.target) * 100);

                return (
                  <div
                    key={quest.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center transition ${
                      isReady && !isClaimed
                        ? 'border-amber-400/50 bg-amber-500/10 shadow-[0_0_20px_-8px_rgba(245,158,11,0.5)]'
                        : 'border-white/[0.08] bg-[#080D18]/85'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-indigo-500/35 bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
                          {quest.cadence}
                        </span>
                        <h4 className="text-xs font-bold text-white">{quest.title}</h4>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{quest.description}</p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isReady ? 'bg-emerald-400' : 'bg-cyan-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                          {current}/{quest.target}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Claimed +{quest.xpReward} XP
                        </span>
                      ) : isReady ? (
                        <button
                          type="button"
                          onClick={() => onClaimQuest(quest)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-amber-300 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Claim +{quest.xpReward} XP
                        </button>
                      ) : (
                        <span className="inline-flex items-center rounded-lg border border-white/10 bg-[#0D1526] px-3 py-1.5 font-mono text-xs text-slate-300">
                          +{quest.xpReward} XP
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Civic Medallion Badges */}
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white">6 Civic Badges</h3>
              </div>
              <span className="font-mono text-xs text-slate-400">{unlockedBadgesCount}/6 Unlocked</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BADGE_DEFINITIONS.map((badge) => {
                const count = userProfile.stats[badge.statKey] || 0;
                const unlocked = count >= badge.target;
                const pct = Math.min(100, Math.round((count / badge.target) * 100));

                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-4 transition ${
                      unlocked
                        ? 'border-emerald-400/45 bg-gradient-to-br from-emerald-500/15 via-cyan-500/10 to-indigo-500/10 shadow-[0_0_24px_-10px_rgba(16,185,129,0.55)]'
                        : 'border-white/[0.07] bg-[#080D18]/75 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                            unlocked
                              ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                              : 'border-white/10 bg-white/[0.04] text-slate-500'
                          }`}
                        >
                          {unlocked ? <Medal className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                        </span>
                        <div>
                          <h4 className="text-xs font-bold text-white">{badge.name}</h4>
                          <span className="font-mono text-[10px] text-cyan-300">
                            +{badge.xpReward} XP
                          </span>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          unlocked
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                            : 'bg-white/[0.05] text-slate-400 border border-white/10'
                        }`}
                      >
                        {unlocked ? 'Unlocked' : `${count}/${badge.target}`}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[11px] text-slate-400">{badge.description}</p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full ${
                          unlocked
                            ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                            : 'bg-slate-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Hostel Podium + Leaderboard */}
        <div className="glass-card xl:col-span-5 rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Hostel &amp; Branch Civic Leaderboard</h3>
            </div>
            <span className="font-mono text-[11px] text-slate-400">Live Standings</span>
          </div>

          {/* Top-3 Podium Cards */}
          <div className="mb-4 grid grid-cols-3 gap-2">
            {sortedTeams.slice(0, 3).map((team, idx) => {
              const rim =
                idx === 0
                  ? 'border-amber-400/50 bg-amber-500/10 text-amber-300'
                  : idx === 1
                  ? 'border-slate-300/40 bg-slate-300/10 text-slate-200'
                  : 'border-orange-500/40 bg-orange-500/10 text-orange-300';
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-2.5 text-center ${rim}`}
                >
                  <div className="font-mono text-xs font-extrabold">#{idx + 1}</div>
                  <div className="mt-1 truncate text-[11px] font-bold text-white">
                    {team.name.split('·')[0].trim()}
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-extrabold tabular-nums">
                    {team.xp} XP
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ranked List with Proportional XP Fill Bars */}
          <div className="space-y-3">
            {sortedTeams.map((team, idx) => {
              const isUserTeam = team.name === userProfile.hostel;
              const fillPct = Math.round((team.xp / maxTeamXp) * 100);
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-4 transition ${
                    isUserTeam
                      ? 'border-emerald-400/50 bg-emerald-500/10 shadow-[0_0_20px_-8px_rgba(16,185,129,0.5)]'
                      : 'border-white/[0.08] bg-[#080D18]/85'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-950'
                            : idx === 2
                            ? 'bg-orange-400 text-slate-950'
                            : 'bg-white/[0.08] text-slate-300'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-xs font-bold text-white truncate">{team.name}</h4>
                          {isUserTeam && (
                            <span className="rounded bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                              Your Hostel
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">{team.branch}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-extrabold text-cyan-300 tabular-nums">
                        {team.xp} XP
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {team.issuesVerified} verified · {team.duplicatesSaved} dups
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${
                        isUserTeam
                          ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                          : 'bg-indigo-400/75'
                      }`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#080D18]/80 p-4 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">Live XP Rewards:</p>
            <ul className="mt-2 space-y-1 text-[11px]">
              <li>
                • Submit verified issue:{' '}
                <span className="font-mono font-semibold text-cyan-300">+20 XP</span>
              </li>
              <li>
                • Merge &amp; Upvote duplicate:{' '}
                <span className="font-mono font-semibold text-emerald-300">+25 XP</span>
              </li>
              <li>
                • Verify resolved fix:{' '}
                <span className="font-mono font-semibold text-emerald-300">+30 XP</span>
              </li>
              <li>
                • Book smart lab / Release early:{' '}
                <span className="font-mono font-semibold text-indigo-300">+15 / +20 XP</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
