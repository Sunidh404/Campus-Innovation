import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileText, Mail, Printer, X } from 'lucide-react';
import {
  buildIssueGmailHref,
  buildIssueMailtoHref,
  getAuthorityEmail,
  getSlaRemainingInfo,
} from '../lib/agentEngine.js';

export function DocumentActions({ doc, institutionName, onUpdateInstitution, onNotify }) {
  const [copied, setCopied] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(() =>
    getAuthorityEmail(doc?.toAuthority, doc?.category)
  );

  useEffect(() => {
    setRecipientEmail(getAuthorityEmail(doc?.toAuthority, doc?.category));
  }, [doc?.id, doc?.toAuthority, doc?.category]);

  if (!doc) return null;

  const isIssueMemo = doc.docType !== 'REQUISITION_SLIP';
  const isEscalation = doc.docType === 'ESCALATION_MEMO';
  const slaLabel = doc.slaDeadline
    ? getSlaRemainingInfo(doc.slaDeadline, isEscalation ? 'Escalated' : 'Open').label
    : 'Active';

  const emailParams = isIssueMemo
    ? {
        toEmail: recipientEmail,
        id: doc.ticketId || doc.id,
        title: doc.subject || doc.title,
        priority: doc.priority || 'P2',
        location: doc.location || 'Campus',
        category: doc.category || 'Campus Operations',
        status: isEscalation ? 'Escalated' : 'Open',
        slaLabel,
        assignedRole: doc.toAuthority || 'Campus Operations',
        ruleId: doc.ruleMatched || 'RULE-AUTO',
        description: doc.summary || doc.bodyText,
      }
    : null;
  const mailtoHref = emailParams ? buildIssueMailtoHref(emailParams) : null;
  const gmailHref = emailParams ? buildIssueGmailHref(emailParams) : null;

  const renderedText =
    institutionName && doc.institutionName && doc.institutionName !== institutionName
      ? doc.bodyText.replace(doc.institutionName.toUpperCase(), institutionName.toUpperCase())
      : doc.bodyText;

  const activeInstitution = institutionName || doc.institutionName || 'MMMUT Gorakhpur — Campus Innovation';
  const cleanSubject = String(doc.subject || doc.title || '').replace(/^\[P[1-4]\]\s*/i, '');
  const issuedDate = new Date(doc.createdAt || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const slaDate = doc.slaDeadline
    ? new Date(doc.slaDeadline).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : 'As Scheduled';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(renderedText);
      setCopied(true);
      onNotify?.('Copied to Clipboard', 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.createElement('textarea');
      el.value = renderedText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      onNotify?.('Copied to Clipboard', 'success');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([renderedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.id || 'Campus-Innovation-Document'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify?.(`Downloaded ${doc.id || 'Memo'}.txt`, 'info');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {onUpdateInstitution && (
        <div className="no-print flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-white/10 bg-[#080D18]/90 p-3">
          <label className="text-xs font-medium text-slate-300">
            Institution Header (Editable):
          </label>
          <input
            type="text"
            value={institutionName}
            onChange={(e) => onUpdateInstitution(e.target.value)}
            className="inset-control w-full sm:w-96 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            placeholder="Enter University / College Name"
          />
        </div>
      )}

      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <FileText className="h-4 w-4 text-cyan-400" />
          <span className="font-mono font-bold text-slate-100">{doc.id}</span>
          <span>·</span>
          <span className="truncate max-w-[260px]">{doc.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {isIssueMemo && mailtoHref && (
        <div className="no-print flex flex-col gap-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center">
            <label className="text-[11px] font-medium text-slate-300 shrink-0">
              Alert Recipient (Demo / Override):
            </label>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="authority-demo@example.com"
              className="inset-control w-full sm:max-w-xs rounded-lg px-2.5 py-1 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={mailtoHref}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              <Mail className="h-3.5 w-3.5" />
              Email Alert (Draft via Mail App)
            </a>
            <a
              href={gmailHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in Gmail Web
            </a>
          </div>
        </div>
      )}

      {/* Official Crisp White Letterhead Sheet */}
      <div className="print-only-container mx-auto max-w-[780px] relative overflow-hidden rounded-xl border border-slate-300 bg-white p-6 sm:p-8 text-slate-900 shadow-2xl">
        {/* Subtle Diagonal Watermark */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045] select-none"
          aria-hidden="true"
        >
          <span className="-rotate-25 font-mono text-4xl sm:text-5xl font-black tracking-widest text-slate-900 uppercase">
            OFFICIAL CAMPUS RECORD
          </span>
        </div>

        {/* Institutional Masthead */}
        <div className="relative border-b-2 border-slate-900 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                CAMPUS INNOVATION · AUTOMATED GOVERNANCE OFFICE
              </p>
              <h4 className="mt-1 text-lg sm:text-xl font-extrabold tracking-tight text-slate-950 uppercase">
                {activeInstitution}
              </h4>
            </div>
            <span
              className={`rounded border px-2.5 py-1 font-mono text-[11px] font-bold uppercase ${
                isEscalation
                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                  : doc.docType === 'REQUISITION_SLIP'
                  ? 'border-cyan-300 bg-cyan-50 text-cyan-800'
                  : 'border-slate-300 bg-slate-100 text-slate-800'
              }`}
            >
              {isEscalation
                ? 'SLA ESCALATION MEMO'
                : doc.docType === 'REQUISITION_SLIP'
                ? 'LAB REQUISITION SLIP'
                : 'FORMAL COMPLAINT MEMO'}
            </span>
          </div>
        </div>

        {/* Bordered Metadata Grid */}
        <div className="relative mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-slate-300 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-3">
          <div>
            <span className="block font-mono text-[10px] uppercase text-slate-500">Document ID</span>
            <span className="font-mono font-bold text-slate-900">{doc.id}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-slate-500">Reference ID</span>
            <span className="font-mono font-bold text-slate-900">{doc.ticketId || doc.id}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-slate-500">Date Issued</span>
            <span className="font-semibold text-slate-900">{issuedDate}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase text-slate-500">To Authority</span>
            <span className="font-semibold text-slate-900">{doc.toAuthority}</span>
          </div>
          {isIssueMemo && (
            <>
              <div>
                <span className="block font-mono text-[10px] uppercase text-slate-500">
                  Priority &amp; Category
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {doc.priority || 'P2'} · {doc.category || 'Campus Ops'}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase text-slate-500">
                  SLA Deadline
                </span>
                <span className="font-semibold text-rose-700">{slaDate}</span>
              </div>
            </>
          )}
        </div>

        {/* Subject & Full Structured Body */}
        <div className="relative mt-4 rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Subject: {doc.priority ? `[${doc.priority}] ` : ''}
            {cleanSubject}
          </p>
          <pre className="mt-3 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-slate-800">
            {renderedText}
          </pre>
        </div>

        {/* Attached Photo Evidence */}
        {doc.photoDataUrl && (
          <div className="relative mt-4 rounded-lg border border-slate-300 bg-slate-50 p-3">
            <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-700">
              Attached Photographic Evidence
            </p>
            <img
              src={doc.photoDataUrl}
              alt="Attached complaint photographic evidence"
              className="max-h-64 rounded border border-slate-300 object-contain"
            />
          </div>
        )}

        {/* Official Footer */}
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 pt-3 text-[11px] text-slate-600">
          <span>Digitally Issued by Campus Innovation Agentic Governance Engine</span>
          <span className="font-mono font-semibold text-slate-800">
            {doc.ruleMatched || 'AUTOMATED AUDIT'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DocumentPreviewModal({
  doc,
  institutionName,
  onUpdateInstitution,
  onNotify,
  onClose,
}) {
  if (!doc) return null;

  return (
    <div
      className="print-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="print-modal-shell max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#090F1D]/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print mb-4 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-400">
              Official Campus Memorandum Preview
            </p>
            <h3 className="text-lg font-extrabold text-white">{doc.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost rounded-lg p-2"
            aria-label="Close document preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DocumentActions
          doc={doc}
          institutionName={institutionName}
          onUpdateInstitution={onUpdateInstitution}
          onNotify={onNotify}
        />
      </div>
    </div>
  );
}
