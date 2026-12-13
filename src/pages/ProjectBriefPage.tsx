import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  Eye,
  History,
  LayoutTemplate,
  Printer,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { VoiceInputButton } from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import { LANGUAGE_TO_APP_LANG } from '../i18n/translations';

export const ProjectBriefPage: React.FC = () => {
  const { activeProject, role, language, updateBrief, reviewProjectBrief, setPage } = useApp();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(activeProject?.brief);
  const [draftProjectId, setDraftProjectId] = useState(activeProject?.id);
  const [changeNote, setChangeNote] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');

  if (activeProject && activeProject.id !== draftProjectId) {
    setDraftProjectId(activeProject.id);
    setDraft(activeProject.brief);
    setEditing(false);
  }

  if (!activeProject || !draft) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Project Selected</h2>
        <p className="text-sm text-slate-600">Select or create a project to generate its 12-section Project Brief.</p>
        <button onClick={() => setPage('discover')} className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold">
          Create Project
        </button>
      </div>
    );
  }

  const speechLang = LANGUAGE_TO_APP_LANG[activeProject.preferredLanguage] || language;
  const confirmedReqs = activeProject.requirements.filter((r) => r.status === 'confirmed');
  const pendingReqs = activeProject.requirements.filter((r) => r.status !== 'confirmed');
  const acceptedRecs = activeProject.recommendations.filter(
    (r) => r.status === 'accepted' || r.status === 'modified'
  );

  const handleSave = () => {
    updateBrief(draft);
    setEditing(false);
    setActionMsg('Project Brief saved as a new version.');
    setTimeout(() => setActionMsg(''), 3000);
  };

  const handleReviewAction = async (
    decision: 'Pending Client Approval' | 'Changes Requested' | 'Approved'
  ) => {
    setActionErr('');
    setActionMsg('');
    if (decision === 'Changes Requested' && !changeNote.trim()) {
      setActionErr('Please enter or speak the changes you want the developer to make.');
      return;
    }
    const res = await reviewProjectBrief({ decision, note: changeNote.trim() });
    if (!res.ok) {
      setActionErr(res.error || 'Could not update approval status.');
      return;
    }
    setChangeNote('');
    setActionMsg(
      decision === 'Approved'
        ? 'Project Brief approved! Developers can proceed with implementation.'
        : decision === 'Changes Requested'
        ? 'Change request sent to developer.'
        : 'Brief submitted to Client for approval.'
    );
    setTimeout(() => setActionMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Project Brief Specification</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            12-section specification for <strong>{activeProject.title}</strong> (v
            {activeProject.brief.versionNumber || 1}). Only the Client may approve the final brief.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {editing ? (
            <button
              onClick={handleSave}
              className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
            >
              <Check className="w-3.5 h-3.5" />
              Save Changes
            </button>
          ) : (
            <button
              onClick={() => {
                setDraft(activeProject.brief);
                setEditing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#071A33] text-xs font-semibold hover:border-[#176DB2]"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#176DB2]" />
              Edit Brief
            </button>
          )}
          <button
            onClick={() => setEditing(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#071A33] text-xs font-semibold hover:border-[#176DB2]"
          >
            <Eye className="w-3.5 h-3.5 text-[#176DB2]" />
            Preview
          </button>
          <button
            onClick={() => setPage('blueprint')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAF3FA] text-[#176DB2] border border-[#176DB2]/25 text-xs font-bold"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            Blueprint
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#071A33] text-xs font-semibold hover:border-[#176DB2]"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>
          {role === 'developer' && activeProject.brief.approvalStatus !== 'Approved' && (
            <button
              onClick={() => handleReviewAction('Pending Client Approval')}
              className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
            >
              <Send className="w-3.5 h-3.5" />
              Submit for Client Approval
            </button>
          )}
        </div>
      </div>

      {actionErr && (
        <div className="no-print p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          {actionErr}
        </div>
      )}

      {actionMsg && (
        <div className="no-print p-3.5 rounded-xl bg-[#E8F8F4] border border-[#10B99A]/35 text-xs font-bold text-[#0b7a65]">
          ✓ {actionMsg}
        </div>
      )}

      {/* Client Review & Approval Bar */}
      {role === 'client' && activeProject.brief.approvalStatus !== 'Approved' && (
        <div className="no-print s2s-card rounded-2xl p-5 space-y-3 bg-[#EAF3FA]/50 border-[#176DB2]/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#071A33]">Client Brief Review & Approval</h2>
              <p className="text-xs text-slate-600">
                Approve this specification to lock scope for development, or request changes with text or voice notes.
              </p>
            </div>
            <VoiceInputButton
              languageOverride={speechLang}
              label="Speak Change Note"
              onTranscript={(spoken) =>
                setChangeNote((curr) => (curr ? `${curr} ${spoken}` : spoken))
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
              placeholder="Optional approval note, or specify requested changes..."
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            />
            <button
              onClick={() => handleReviewAction('Approved')}
              className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve Project Brief
            </button>
            <button
              onClick={() => handleReviewAction('Changes Requested')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Request Changes
            </button>
          </div>
        </div>
      )}

      {role === 'developer' && activeProject.brief.approvalStatus !== 'Approved' && (
        <div className="no-print p-3.5 rounded-xl bg-[#EAF3FA] border border-[#176DB2]/25 text-xs text-[#071A33]">
          <strong>Role Rule:</strong> Developers can draft, edit, and submit the Project Brief, but only the Client can approve it.
          {activeProject.brief.changeRequestNote && (
            <div className="mt-1 text-rose-700 font-semibold">
              Latest Client Change Request: "{activeProject.brief.changeRequestNote}"
            </div>
          )}
        </div>
      )}

      {/* Printable 12-Section Specification */}
      <div className="s2s-card print-only-full rounded-2xl p-6 sm:p-8 space-y-6 bg-white">
        <div className="border-b border-slate-200 pb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <BrandLogo size="sm" />
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#176DB2] pt-1">
              Official SEED2SPEC Project Specification • {activeProject.category}
            </div>
            <h2 className="text-2xl font-extrabold text-[#071A33]">{activeProject.title}</h2>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                activeProject.brief.approvalStatus === 'Approved'
                  ? 'bg-[#E8F8F4] text-[#0b7a65] border-[#10B99A]/30'
                  : activeProject.brief.approvalStatus === 'Changes Requested'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25'
              }`}
            >
              Status: {activeProject.brief.approvalStatus}
            </span>
            <span className="text-[11px] font-mono text-slate-500">
              Version v{activeProject.brief.versionNumber || 1}
              {activeProject.projectCode ? ` • ${activeProject.projectCode}` : ''}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 text-sm">
          {(
            [
              { key: 'overview', label: '1. Project Overview' },
              { key: 'objectives', label: '2. Project Objectives' },
              { key: 'targetAudience', label: '3. Target Audience' },
              { key: 'scope', label: '4. Project Scope' },
            ] as const
          ).map((sec) => (
            <div key={sec.key} className="p-4 rounded-xl bg-[#F5F8FA]/70 border border-slate-200/70">
              <h3 className="font-bold text-[#071A33] mb-1.5">{sec.label}</h3>
              {editing ? (
                <textarea
                  rows={2}
                  value={draft[sec.key]}
                  onChange={(e) => setDraft({ ...draft, [sec.key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                />
              ) : (
                <p className="text-slate-600 leading-relaxed">{activeProject.brief[sec.key]}</p>
              )}
            </div>
          ))}

          <div className="p-4 rounded-xl bg-[#E8F8F4]/40 border border-[#10B99A]/25">
            <h3 className="font-bold text-[#071A33] mb-2">
              5. Functional Requirements ({confirmedReqs.length} Confirmed)
            </h3>
            {confirmedReqs.length === 0 ? (
              <p className="text-slate-500 italic text-xs">No confirmed functional requirements yet.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1.5 text-slate-700 text-xs sm:text-sm">
                {confirmedReqs.map((r) => (
                  <li key={r.id}>
                    <span className="font-bold text-[#071A33]">{r.title}</span> — {r.explanation}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8FA]/70 border border-slate-200/70">
            <h3 className="font-bold text-[#071A33] mb-1.5">6. Non-Functional Requirements</h3>
            {editing ? (
              <textarea
                rows={2}
                value={draft.nonFunctional}
                onChange={(e) => setDraft({ ...draft, nonFunctional: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              />
            ) : (
              <p className="text-slate-600 leading-relaxed">{activeProject.brief.nonFunctional}</p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#EAF3FA]/45 border border-[#176DB2]/20">
            <h3 className="font-bold text-[#071A33] mb-2">
              7. Approved Features & Recommendations ({acceptedRecs.length})
            </h3>
            {acceptedRecs.length === 0 ? (
              <p className="text-slate-500 italic text-xs">
                No additional AI recommendations accepted yet.
              </p>
            ) : (
              <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs sm:text-sm">
                {acceptedRecs.map((r) => (
                  <li key={r.id}>
                    <strong>{r.title}</strong> {r.modifiedNote ? `(${r.modifiedNote})` : ''} —{' '}
                    {r.description}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F5F8FA]/70 border border-slate-200/70">
              <h3 className="font-bold text-[#071A33] mb-1.5">8. Deliverables</h3>
              {editing ? (
                <textarea
                  rows={3}
                  value={draft.deliverables}
                  onChange={(e) => setDraft({ ...draft, deliverables: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                />
              ) : (
                <p className="text-slate-600 whitespace-pre-line text-xs sm:text-sm">
                  {activeProject.brief.deliverables}
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#F5F8FA]/70 border border-slate-200/70">
              <h3 className="font-bold text-[#071A33] mb-1.5">9. Acceptance Criteria</h3>
              {editing ? (
                <textarea
                  rows={3}
                  value={draft.acceptanceCriteria}
                  onChange={(e) => setDraft({ ...draft, acceptanceCriteria: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                />
              ) : (
                <p className="text-slate-600 text-xs sm:text-sm">
                  {activeProject.brief.acceptanceCriteria}
                </p>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
            <h3 className="font-bold text-[#071A33] mb-2">
              10. Dependencies & Pending Requirements
            </h3>
            {activeProject.dependencies.length > 0 && (
              <ul className="space-y-1 mb-2 text-xs text-slate-700">
                {activeProject.dependencies.map((d) => (
                  <li key={d.id}>
                    <strong>{d.title}:</strong> {d.description}
                  </li>
                ))}
              </ul>
            )}
            {pendingReqs.length === 0 ? (
              <p className="text-[#0b7a65] font-semibold text-xs">
                All extracted requirements have been confirmed.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {pendingReqs.map((r) => (
                  <li
                    key={r.id}
                    className="text-amber-900 bg-white px-3 py-1.5 rounded-lg border border-amber-200 text-xs"
                  >
                    <strong>To Be Confirmed:</strong> {r.title} — {r.explanation}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F5F8FA]/70 border border-slate-200/70">
              <h3 className="font-bold text-[#071A33] mb-1.5">
                11. Assumptions & Technical Recommendations
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm">{activeProject.brief.assumptions}</p>
              {activeProject.brief.technicalRecommendations && (
                <p className="text-[#176DB2] text-xs font-semibold mt-1.5">
                  Tech Notes: {activeProject.brief.technicalRecommendations}
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#071A33] text-white">
              <h3 className="font-bold text-white mb-1.5">12. Approval Status</h3>
              <p className="text-xs text-slate-200 leading-relaxed">
                Status:{' '}
                <strong className="text-[#10B99A]">{activeProject.brief.approvalStatus}</strong>
                <br />
                Brief Version: <strong>v{activeProject.brief.versionNumber || 1}</strong>
                <br />
                Visual Blueprint:{' '}
                <strong>{activeProject.blueprint ? 'Generated & Attached' : 'Pending'}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Version & Approval History */}
      {(activeProject.brief.versionHistory?.length || 0) > 0 && (
        <div className="no-print s2s-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#071A33] flex items-center gap-2">
            <History className="w-4 h-4 text-[#176DB2]" />
            Brief Version & Approval History
          </h3>
          <div className="space-y-2">
            {activeProject.brief.versionHistory?.map((v, i) => (
              <div
                key={`${v.version}-${i}`}
                className="p-3 rounded-xl bg-[#F5F8FA] border border-slate-200/80 text-xs flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-bold text-[#071A33]">v{v.version}</span> •{' '}
                  <span className="font-semibold text-[#176DB2]">{v.status}</span> — {v.note}
                </div>
                <span className="text-[11px] text-slate-400">
                  {v.updatedBy} • {new Date(v.updatedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
