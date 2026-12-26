import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, FileText, Mail, Printer, X } from 'lucide-react';
import {
  buildIssueGmailHref,
  buildIssueMailtoHref,
  getAuthorityEmail,
  getSlaRemainingInfo,
} from '../lib/agentEngine.js';

export function DocumentActions({ doc, institutionName, onUpdateInstitution }) {
  const [copied, setCopied] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(() =>
    getAuthorityEmail(doc?.toAuthority, doc?.category)
  );

  useEffect(() => {
    setRecipientEmail(getAuthorityEmail(doc?.toAuthority, doc?.category));
  }, [doc?.id, doc?.toAuthority, doc?.category]);

  if (!doc) return null;

  const isIssueMemo = doc.docType !== 'REQUISITION_SLIP';
  const slaLabel = doc.slaDeadline
    ? getSlaRemainingInfo(doc.slaDeadline, doc.docType === 'ESCALATION_MEMO' ? 'Escalated' : 'Open').label
    : 'Active';
  const emailParams = isIssueMemo
    ? {
        toEmail: recipientEmail,
        id: doc.ticketId || doc.id,
        title: doc.subject || doc.title,
        priority: doc.priority || 'P2',
        location: doc.location || 'Campus',
        category: doc.category || 'Campus Operations',
        status: doc.docType === 'ESCALATION_MEMO' ? 'Escalated' : 'Open',
        slaLabel,
        assignedRole: doc.toAuthority || 'Campus Operations',
        ruleId: doc.ruleMatched || 'RULE-AUTO',
        description: doc.summary || doc.bodyText,
      }
    : null;
  const mailtoHref = emailParams ? buildIssueMailtoHref(emailParams) : null;
  const gmailHref = emailParams ? buildIssueGmailHref(emailParams) : null;

  const renderedText = institutionName && doc.institutionName && doc.institutionName !== institutionName
    ? doc.bodyText.replace(doc.institutionName.toUpperCase(), institutionName.toUpperCase())
    : doc.bodyText;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(renderedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy
      const el = document.createElement('textarea');
      el.value = renderedText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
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
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {onUpdateInstitution && (
        <div className="no-print flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-slate-800 bg-slate-900/70 p-3">
          <label className="text-xs font-medium text-slate-400">
            Institution Header (Editable):
          </label>
          <input
            type="text"
            value={institutionName}
            onChange={(e) => onUpdateInstitution(e.target.value)}
            className="w-full sm:w-96 rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
            placeholder="Enter University / College Name"
          />
        </div>
      )}

      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <FileText className="h-4 w-4 text-teal-400" />
          <span className="font-mono text-slate-200">{doc.id}</span>
          <span>·</span>
          <span>{doc.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-500/50 hover:bg-slate-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-500/50 hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {isIssueMemo && mailtoHref && (
        <div className="no-print flex flex-col gap-2 rounded-lg border border-sky-500/30 bg-sky-500/5 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center">
            <label className="text-[11px] font-medium text-slate-300 shrink-0">
              Alert Recipient (Demo / Override):
            </label>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="authority-demo@example.com"
              className="w-full sm:max-w-xs rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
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

      <div className="print-only-container space-y-4 rounded-xl border border-slate-800 bg-slate-950/90 p-4">
        <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
          {renderedText}
        </pre>
        {doc.photoDataUrl && (
          <div className="border-t border-slate-800 pt-3">
            <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-teal-400">
              Attached Photographic Evidence
            </p>
            <img
              src={doc.photoDataUrl}
              alt="Attached complaint photographic evidence"
              className="max-h-72 rounded-lg border border-slate-700 object-contain"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function DocumentPreviewModal({ doc, institutionName, onUpdateInstitution, onClose }) {
  if (!doc) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0f172a] p-6 shadow-2xl">
        <div className="no-print mb-4 flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
              Automated Governance Document
            </p>
            <h3 className="text-lg font-bold text-slate-100">{doc.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:border-slate-700 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DocumentActions
          doc={doc}
          institutionName={institutionName}
          onUpdateInstitution={onUpdateInstitution}
        />
      </div>
    </div>
  );
}
