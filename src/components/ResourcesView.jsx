import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  LogOut,
  Plus,
  Projector,
  Sparkles,
  Users,
} from 'lucide-react';
import { generateFormalDocument } from '../lib/agentEngine.js';

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const TIMELINE_START = 8 * 60; // 08:00
const TIMELINE_END = 20 * 60; // 20:00
const TIMELINE_SPAN = TIMELINE_END - TIMELINE_START;

function toPct(mins) {
  const clamped = Math.max(TIMELINE_START, Math.min(TIMELINE_END, mins));
  return ((clamped - TIMELINE_START) / TIMELINE_SPAN) * 100;
}

export default function ResourcesView({
  state,
  onCreateBooking,
  onReleaseBooking,
  onOpenDocument,
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [resourceId, setResourceId] = useState(state.resources[0]?.id || 'RES-01');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [bookedBy, setBookedBy] = useState(state.userProfile.name || 'Ishita Sharma');
  const [department, setDepartment] = useState('CSE · Team Prompt Paradox');
  const [purpose, setPurpose] = useState('Capstone Lab Benchmarking & Prototype Review');
  const [feedback, setFeedback] = useState(null);

  const selectedResource = useMemo(
    () => state.resources.find((r) => r.id === resourceId) || state.resources[0],
    [state.resources, resourceId]
  );

  const dayBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.resourceId === resourceId && b.date === date)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [state.bookings, resourceId, date]);

  const clashInfo = useMemo(() => {
    const reqStart = timeToMinutes(startTime);
    const reqEnd = timeToMinutes(endTime);
    if (isNaN(reqStart) || isNaN(reqEnd) || reqEnd <= reqStart) {
      return { invalidTime: true, clash: null, nextFreeSlot: null, reqStart, reqEnd };
    }

    const clash = dayBookings.find((b) => {
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      return reqStart < bEnd && reqEnd > bStart;
    });

    if (!clash) {
      return { invalidTime: false, clash: null, nextFreeSlot: null, reqStart, reqEnd };
    }

    const duration = reqEnd - reqStart;
    let candidateStart = timeToMinutes(clash.endTime);
    for (const b of dayBookings) {
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      if (candidateStart < bEnd && candidateStart + duration > bStart) {
        candidateStart = bEnd;
      }
    }
    if (candidateStart + duration > 22 * 60) {
      candidateStart = 8 * 60;
    }

    return {
      invalidTime: false,
      clash,
      reqStart,
      reqEnd,
      nextFreeSlot: {
        startTime: minutesToTime(candidateStart),
        endTime: minutesToTime(candidateStart + duration),
      },
    };
  }, [dayBookings, startTime, endTime]);

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (clashInfo.invalidTime) {
      setFeedback({ type: 'error', text: 'End time must be after start time.' });
      return;
    }
    if (clashInfo.clash) {
      setFeedback({
        type: 'error',
        text: `Booking blocked! Clashes with ${clashInfo.clash.bookedBy} (${clashInfo.clash.startTime}–${clashInfo.clash.endTime}). Click "Use Suggested Free Slot" to resolve.`,
      });
      return;
    }

    const booking = {
      id: `BK-${Math.floor(410 + Math.random() * 580)}`,
      resourceId,
      resourceName: selectedResource.name,
      location: selectedResource.location,
      bookedBy: bookedBy.trim() || 'Student Team',
      department: department.trim() || 'Campus Dept',
      date,
      startTime,
      endTime,
      purpose: purpose.trim() || 'Academic Session',
      status: 'Confirmed',
    };

    const reqDoc = generateFormalDocument({
      docType: 'REQUISITION_SLIP',
      institutionName: state.institutionName,
      bookingDetails: booking,
    });

    onCreateBooking(booking, reqDoc);
    setFeedback({
      type: 'success',
      text: `Confirmed ${booking.id} for ${booking.resourceName} (${booking.startTime}–${booking.endTime}). Requisition Slip generated & +15 XP awarded!`,
    });
  };

  const handleOpenSlip = (booking) => {
    const doc = generateFormalDocument({
      docType: 'REQUISITION_SLIP',
      institutionName: state.institutionName,
      bookingDetails: booking,
    });
    onOpenDocument(doc);
  };

  return (
    <div className="space-y-6">
      {/* Campus Resources Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {state.resources.map((res) => {
          const activeCount = state.bookings.filter((b) => b.resourceId === res.id).length;
          const isSelected = res.id === resourceId;
          const Icon = res.name.toLowerCase().includes('projector')
            ? Projector
            : res.name.toLowerCase().includes('lab')
            ? Cpu
            : Building2;

          return (
            <button
              key={res.id}
              type="button"
              onClick={() => setResourceId(res.id)}
              className={`glass-card glass-card-hover rounded-2xl p-4 text-left transition ${
                isSelected
                  ? 'border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_24px_-8px_rgba(6,182,212,0.55)]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
                    isSelected
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-300'
                      : 'border-white/10 bg-white/[0.04] text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080D18] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      activeCount > 0 ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                  />
                  {activeCount} {activeCount === 1 ? 'slot' : 'slots'}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">{res.name}</h3>
              <p className="mt-0.5 text-[11px] text-slate-400 truncate">{res.location}</p>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                <Users className="h-3 w-3 text-cyan-400" />
                Capacity: <span className="font-mono font-semibold">{res.capacity}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Visual Day Timeline Bar (08:00 - 20:00) */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              Visual Day Timeline — {selectedResource?.name} ({date})
            </h3>
            <p className="text-xs text-slate-400">
              Live occupancy map (08:00–20:00) with clash &amp; free-slot overlay
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-indigo-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500/70 border border-indigo-400" />
              Booked
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/70 border border-rose-400" />
              Clash
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70 border border-emerald-400" />
              Requested / Free Slot
            </span>
          </div>
        </div>

        <div className="relative h-12 w-full overflow-hidden rounded-xl border border-white/10 bg-[#080D18]">
          {/* Hour grid lines */}
          {[8, 10, 12, 14, 16, 18, 20].map((hr) => {
            const left = ((hr * 60 - TIMELINE_START) / TIMELINE_SPAN) * 100;
            return (
              <div
                key={hr}
                style={{ left: `${left}%` }}
                className="absolute top-0 bottom-0 border-l border-white/[0.06]"
              >
                <span className="ml-1 mt-0.5 block font-mono text-[9px] text-slate-500">
                  {String(hr).padStart(2, '0')}:00
                </span>
              </div>
            );
          })}

          {/* Existing Bookings */}
          {dayBookings.map((b) => {
            const left = toPct(timeToMinutes(b.startTime));
            const right = toPct(timeToMinutes(b.endTime));
            const width = Math.max(4, right - left);
            const isClashing = clashInfo.clash && clashInfo.clash.id === b.id;
            return (
              <div
                key={b.id}
                style={{ left: `${left}%`, width: `${width}%` }}
                title={`${b.bookedBy}: ${b.startTime}–${b.endTime} (${b.purpose})`}
                className={`absolute top-4 bottom-1.5 flex items-center justify-center rounded-md border px-1.5 font-mono text-[10px] font-semibold truncate ${
                  isClashing
                    ? 'border-rose-400 bg-rose-500/35 text-rose-100'
                    : 'border-indigo-400/50 bg-indigo-500/30 text-indigo-100'
                }`}
              >
                {b.startTime}–{b.endTime}
              </div>
            );
          })}

          {/* Requested Slot Overlay */}
          {!clashInfo.invalidTime && (
            <div
              style={{
                left: `${toPct(clashInfo.reqStart)}%`,
                width: `${Math.max(4, toPct(clashInfo.reqEnd) - toPct(clashInfo.reqStart))}%`,
              }}
              className={`absolute top-4 bottom-1.5 flex items-center justify-center rounded-md border font-mono text-[10px] font-bold ${
                clashInfo.clash
                  ? 'clash-stripes border-rose-400 text-rose-100'
                  : 'border-emerald-400 bg-emerald-500/30 text-emerald-100'
              }`}
            >
              {clashInfo.clash ? 'CLASH' : 'YOUR SLOT'}
            </div>
          )}

          {/* Suggested Free Slot Highlight */}
          {clashInfo.nextFreeSlot && (
            <div
              style={{
                left: `${toPct(timeToMinutes(clashInfo.nextFreeSlot.startTime))}%`,
                width: `${Math.max(
                  4,
                  toPct(timeToMinutes(clashInfo.nextFreeSlot.endTime)) -
                    toPct(timeToMinutes(clashInfo.nextFreeSlot.startTime))
                )}%`,
              }}
              className="absolute top-4 bottom-1.5 flex items-center justify-center rounded-md border border-dashed border-emerald-400 bg-emerald-500/20 font-mono text-[10px] font-bold text-emerald-200"
            >
              FREE {clashInfo.nextFreeSlot.startTime}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Clash-Aware Smart Booking Form */}
        <div className="glass-card xl:col-span-5 rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Smart Slot Booking</h2>
              <p className="text-xs text-slate-400">
                Automatic clash guard + next-free-slot recommender
              </p>
            </div>
            <Calendar className="h-5 w-5 text-cyan-400" />
          </div>

          <form onSubmit={handleBookSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Resource / Lab</label>
              <select
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              >
                {state.resources.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#090F1D]">
                    {r.name} ({r.location})
                  </option>
                ))}
              </select>
              {selectedResource && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Specs: {selectedResource.equipment}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="inset-control w-full rounded-xl px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Start</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="inset-control w-full rounded-xl px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">End</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="inset-control w-full rounded-xl px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Elevated Clash Guard Alert */}
            {clashInfo.clash ? (
              <div className="rounded-xl border border-rose-500/45 bg-rose-500/12 p-3.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <div className="flex-1">
                    <p className="font-bold text-rose-200">
                      Schedule Clash Detected ({clashInfo.clash.startTime}–{clashInfo.clash.endTime})
                    </p>
                    <p className="mt-0.5 text-rose-200/80">
                      Reserved by <strong>{clashInfo.clash.bookedBy}</strong> for &ldquo;
                      {clashInfo.clash.purpose}&rdquo;.
                    </p>
                    {clashInfo.nextFreeSlot && (
                      <button
                        type="button"
                        onClick={() => {
                          setStartTime(clashInfo.nextFreeSlot.startTime);
                          setEndTime(clashInfo.nextFreeSlot.endTime);
                        }}
                        className="btn-primary mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Use Suggested Free Slot ({clashInfo.nextFreeSlot.startTime}–
                        {clashInfo.nextFreeSlot.endTime})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : !clashInfo.invalidTime ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Zero clashes detected for {selectedResource?.name} ({startTime}–{endTime})
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Booked By</label>
                <input
                  type="text"
                  value={bookedBy}
                  onChange={(e) => setBookedBy(e.target.value)}
                  className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Club / Dept</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Purpose</label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="inset-control w-full rounded-xl px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={Boolean(clashInfo.clash || clashInfo.invalidTime)}
              className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              Confirm Booking &amp; Auto-Generate Requisition Slip
            </button>

            {feedback && (
              <p
                className={`rounded-xl border px-3 py-2 text-xs ${
                  feedback.type === 'error'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </form>
        </div>

        {/* Right: Active Bookings Ledger */}
        <div className="glass-card xl:col-span-7 rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Active Resource Schedule</h3>
              <p className="text-xs text-slate-400">
                Print Requisition Slips or Release Early to return capacity &amp; earn +20 Civic XP
              </p>
            </div>
            <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-300">
              {state.bookings.length} Active
            </span>
          </div>

          <div className="space-y-3">
            {state.bookings.map((bk) => (
              <div
                key={bk.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4 sm:flex-row sm:items-center transition hover:border-white/15"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
                      {bk.id}
                    </span>
                    <span className="text-sm font-bold text-white">{bk.resourceName}</span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-amber-300">
                      <Clock className="h-3 w-3" />
                      {bk.date} · {bk.startTime}–{bk.endTime}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{bk.purpose}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Booked by {bk.bookedBy} ({bk.department})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenSlip(bk)}
                    className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    <FileText className="h-3.5 w-3.5 text-cyan-400" />
                    Requisition Slip
                  </button>
                  <button
                    type="button"
                    onClick={() => onReleaseBooking(bk.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Release Early (+20 XP)
                  </button>
                </div>
              </div>
            ))}

            {state.bookings.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-slate-400">
                All lab and hall slots are currently free. Create a booking on the left!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
