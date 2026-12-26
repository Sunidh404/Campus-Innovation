import React from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Medal,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { BADGE_DEFINITIONS, QUEST_DEFINITIONS, getLevelInfo } from '../data/seedData.js';

export default function LeaderboardView({ state, onClaimQuest }) {
  const { userProfile, leaderboard } = state;
  const levelInfo = getLevelInfo(userProfile.xp);

  const sortedTeams = [...leaderboard].sort((a, b) => b.xp - a.xp);

  return (
    <div className="space-y-6">
      {/* Top User Civic Karma Profile Card */}
      <div className="rounded-2xl border border-teal-500/35 bg-gradient-to-r from-[#0f172a] via-slate-900 to-teal-950/35 p-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-500/40 bg-teal-500/15 text-2xl font-extrabold text-teal-300">
              {userProfile.name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-100">{userProfile.name}</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-teal-500/40 bg-teal-500/15 px-2.5 py-0.5 text-xs font-bold text-teal-300">
                  <Crown className="h-3.5 w-3.5" />
                  {levelInfo.level} (Tier {levelInfo.tier})
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                  <Flame className="h-3.5 w-3.5" />
                  {userProfile.streakDays}-Day Civic Streak
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {userProfile.role} · {userProfile.hostel} ({userProfile.branch})
              </p>
            </div>
          </div>

          <div className="w-full max-w-sm">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-300">Civic Karma XP</span>
              <span className="font-mono font-bold text-teal-300">
                {userProfile.xp} / {levelInfo.nextXp} XP
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
              <span>Freshman &rarr; Campus Scout &rarr; Steward &rarr; Campus Lead</span>
              <span>{levelInfo.progress}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Interactive Quests + Badges */}
        <div className="xl:col-span-7 space-y-6">
          {/* Interactive Daily/Weekly Quests */}
          <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-teal-400" />
                <h3 className="text-sm font-bold text-slate-100">
                  Interactive Daily &amp; Weekly Quests
                </h3>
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
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                          {quest.cadence}
                        </span>
                        <h4 className="text-xs font-bold text-slate-100">{quest.title}</h4>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{quest.description}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-teal-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-300">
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
                          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Claim +{quest.xpReward} XP
                        </button>
                      ) : (
                        <span className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-400">
                          Reward: +{quest.xpReward} XP
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Unlockable Badges */}
          <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-slate-100">6 Civic Badges</h3>
              </div>
              <span className="text-xs text-slate-400">
                {
                  BADGE_DEFINITIONS.filter(
                    (b) => (userProfile.stats[b.statKey] || 0) >= b.target
                  ).length
                }
                /6 Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BADGE_DEFINITIONS.map((badge) => {
                const count = userProfile.stats[badge.statKey] || 0;
                const unlocked = count >= badge.target;
                const pct = Math.min(100, Math.round((count / badge.target) * 100));

                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-3.5 transition ${
                      unlocked
                        ? 'border-emerald-500/45 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {unlocked ? (
                          <Medal className="h-5 w-5 text-amber-400" />
                        ) : (
                          <Lock className="h-4 w-4 text-slate-500" />
                        )}
                        <div>
                          <h4 className="text-xs font-bold text-slate-100">{badge.name}</h4>
                          <span className="font-mono text-[10px] text-teal-400">
                            +{badge.xpReward} XP
                          </span>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          unlocked
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {unlocked ? 'Unlocked' : `${count}/${badge.target}`}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">{badge.description}</p>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          unlocked ? 'bg-emerald-400' : 'bg-teal-500/70'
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

        {/* Right: Hostel & Branch Civic Leaderboard */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-100">
                Hostel &amp; Branch Civic Leaderboard
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">Live Standings</span>
          </div>

          <div className="space-y-3">
            {sortedTeams.map((team, idx) => {
              const isUserTeam = team.name === userProfile.hostel;
              return (
                <div
                  key={team.id}
                  className={`rounded-xl border p-4 transition ${
                    isUserTeam
                      ? 'border-teal-500/50 bg-teal-500/10'
                      : 'border-slate-800 bg-slate-950/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-extrabold ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-300 text-slate-950'
                            : idx === 2
                            ? 'bg-amber-700 text-amber-100'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-100">{team.name}</h4>
                          {isUserTeam && (
                            <span className="rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-bold text-teal-300">
                              Your Hostel
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">{team.branch}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-mono text-base font-extrabold text-teal-300">
                        {team.xp} XP
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {team.issuesVerified} verified · {team.duplicatesSaved} dups saved
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">How XP Updates Dynamically:</p>
            <ul className="mt-2 space-y-1 text-[11px]">
              <li>• Submit verified issue: <span className="text-teal-300 font-mono">+20 XP</span></li>
              <li>• Merge &amp; Upvote duplicate: <span className="text-emerald-300 font-mono">+25 XP</span></li>
              <li>• Verify resolved fix: <span className="text-emerald-300 font-mono">+30 XP</span></li>
              <li>• Book smart lab / Release early: <span className="text-sky-300 font-mono">+15 / +20 XP</span></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
