import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  Plus,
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

  // Check clash against existing bookings on same resource & date
  const clashInfo = useMemo(() => {
    const reqStart = timeToMinutes(startTime);
    const reqEnd = timeToMinutes(endTime);
    if (isNaN(reqStart) || isNaN(reqEnd) || reqEnd <= reqStart) {
      return { invalidTime: true, clash: null, nextFreeSlot: null };
    }

    const dayBookings = state.bookings
      .filter((b) => b.resourceId === resourceId && b.date === date)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    const clash = dayBookings.find((b) => {
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      return reqStart < bEnd && reqEnd > bStart;
    });

    if (!clash) {
      return { invalidTime: false, clash: null, nextFreeSlot: null };
    }

    // Automatically find the next free slot of matching duration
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
      nextFreeSlot: {
        startTime: minutesToTime(candidateStart),
        endTime: minutesToTime(candidateStart + duration),
      },
    };
  }, [state.bookings, resourceId, date, startTime, endTime]);

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (clashInfo.invalidTime) {
      setFeedback({ type: 'error', text: 'End time must be after start time.' });
      return;
    }
    if (clashInfo.clash) {
      setFeedback({
        type: 'error',
        text: `Booking blocked! Clashes with ${clashInfo.clash.bookedBy} (${clashInfo.clash.startTime}–${clashInfo.clash.endTime}). Click "Use Suggested Slot" to resolve.`,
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
      {/* Campus Resources Strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {state.resources.map((res) => {
          const activeCount = state.bookings.filter((b) => b.resourceId === res.id).length;
          const isSelected = res.id === resourceId;
          return (
            <button
              key={res.id}
              type="button"
              onClick={() => setResourceId(res.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                isSelected
                  ? 'border-teal-500 bg-teal-500/10'
                  : 'border-slate-800 bg-[#0f172a] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <Building2 className={`h-4 w-4 ${isSelected ? 'text-teal-400' : 'text-slate-400'}`} />
                <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  {activeCount} slots
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-slate-100">{res.name}</h3>
              <p className="mt-0.5 text-[11px] text-slate-400">{res.location}</p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-300">
                <Users className="h-3 w-3 text-teal-400" />
                Capacity: {res.capacity}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Clash-Aware Smart Booking Form */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100">Smart Slot Booking</h2>
              <p className="text-xs text-slate-400">
                Automatic clash guard + next-free-slot recommender
              </p>
            </div>
            <Calendar className="h-5 w-5 text-teal-400" />
          </div>

          <form onSubmit={handleBookSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Resource / Lab</label>
              <select
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
              >
                {state.resources.map((r) => (
                  <option key={r.id} value={r.id}>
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Start</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">End</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Live Clash Detector Banner */}
            {clashInfo.clash ? (
              <div className="rounded-xl border border-rose-500/45 bg-rose-500/10 p-3.5 text-xs">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <div className="flex-1">
                    <p className="font-bold text-rose-300">
                      Schedule Clash Detected ({clashInfo.clash.startTime}–{clashInfo.clash.endTime})
                    </p>
                    <p className="mt-0.5 text-rose-200/80">
                      Already booked by <strong>{clashInfo.clash.bookedBy}</strong> for &ldquo;
                      {clashInfo.clash.purpose}&rdquo;.
                    </p>
                    {clashInfo.nextFreeSlot && (
                      <button
                        type="button"
                        onClick={() => {
                          setStartTime(clashInfo.nextFreeSlot.startTime);
                          setEndTime(clashInfo.nextFreeSlot.endTime);
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Club / Dept</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Purpose</label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={Boolean(clashInfo.clash || clashInfo.invalidTime)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              Confirm Booking &amp; Auto-Generate Requisition Slip
            </button>

            {feedback && (
              <p
                className={`rounded-lg border px-3 py-2 text-xs ${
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
        <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100">Active Resource Schedule</h3>
              <p className="text-xs text-slate-400">
                Print Requisition Slips or Release Early to return capacity &amp; earn +20 Civic XP
              </p>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-teal-300">
              {state.bookings.length} Active
            </span>
          </div>

          <div className="space-y-3">
            {state.bookings.map((bk) => (
              <div
                key={bk.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-400">{bk.id}</span>
                    <span className="text-sm font-bold text-slate-100">{bk.resourceName}</span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                      <Clock className="h-3 w-3" />
                      {bk.date} · {bk.startTime}–{bk.endTime}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{bk.purpose}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Booked by {bk.bookedBy} ({bk.department})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenSlip(bk)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-500/50"
                  >
                    <FileText className="h-3.5 w-3.5 text-teal-400" />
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
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
                All lab and hall slots are currently free. Create a booking on the left!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
