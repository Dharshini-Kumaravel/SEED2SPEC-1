import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Columns2,
  Eye,
  FileCheck2,
  FileText,
  Film,
  History,
  Image as ImageIcon,
  MessageSquare,
  Paperclip,
  Plus,
  RotateCcw,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import { SpeakTextButton, VoiceInputButton } from '../components/VoiceInput';
import { useApp } from '../context/AppContext';
import { LANGUAGE_TO_APP_LANG } from '../i18n/translations';
import type { DeliverableFile, DeliverableReviewStatus, DeliverableSubmission } from '../types';

const statusStyle = (status: DeliverableReviewStatus) => {
  if (status === 'Approved') return 'bg-[#E8F8F4] text-[#0b7a65] border-[#10B99A]/35';
  if (status === 'Changes Requested') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (status === 'Under Review') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (status === 'Revision Submitted') return 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/30';
  return 'bg-slate-100 text-[#071A33] border-slate-200';
};

const FilePreviewTile: React.FC<{
  file: DeliverableFile;
  onInspect: (file: DeliverableFile) => void;
}> = ({ file, onInspect }) => (
  <div className="rounded-xl border border-slate-200 bg-[#F5F8FA] overflow-hidden flex flex-col">
    {file.fileCategory === 'image' && file.publicUrl ? (
      <button
        type="button"
        onClick={() => onInspect(file)}
        className="relative group h-36 w-full bg-slate-100 overflow-hidden"
      >
        <img
          src={file.publicUrl}
          alt={file.fileName}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
        />
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#071A33]/80 text-white text-[10px] font-semibold inline-flex items-center gap-1">
          <Eye className="w-3 h-3" /> Preview
        </span>
      </button>
    ) : file.fileCategory === 'video' && file.publicUrl ? (
      <video src={file.publicUrl} controls className="h-36 w-full bg-black object-contain" />
    ) : (
      <button
        type="button"
        onClick={() => onInspect(file)}
        className="h-36 w-full flex flex-col items-center justify-center gap-2 p-3 text-slate-600 hover:bg-[#EAF3FA]/60 transition"
      >
        {file.fileCategory === 'pdf' ? (
          <FileText className="w-8 h-8 text-[#176DB2]" />
        ) : file.fileCategory === 'video' ? (
          <Film className="w-8 h-8 text-[#176DB2]" />
        ) : (
          <Paperclip className="w-8 h-8 text-[#176DB2]" />
        )}
        <span className="text-[11px] font-semibold text-[#071A33] truncate max-w-full px-2">
          {file.fileName}
        </span>
      </button>
    )}
    <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
      <span className="font-semibold text-[#071A33] truncate">{file.fileName}</span>
      <span className="uppercase text-[10px] font-bold text-[#176DB2] shrink-0">
        {file.fileCategory}
      </span>
    </div>
  </div>
);

export const DeliverablesPage: React.FC = () => {
  const {
    activeProject,
    role,
    language,
    submitDeliverable,
    reviewDeliverable,
    setPage,
  } = useApp();

  const [showUploadForm, setShowUploadForm] = useState(false);
  const [milestoneId, setMilestoneId] = useState('');
  const [milestoneName, setMilestoneName] = useState('');
  const [submissionTitle, setSubmissionTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  // Review state
  const [feedbackDrafts, setFeedbackDrafts] = useState<
    Record<string, { text: string; method: 'text' | 'voice' }>
  >({});
  const [reviewError, setReviewError] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');

  // Preview & Version Comparison
  const [inspectFile, setInspectFile] = useState<DeliverableFile | null>(null);
  const [compareIds, setCompareIds] = useState<[string, string] | null>(null);

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Active Project</h2>
        <p className="text-sm text-slate-600">
          Select or create a project to upload or review milestone visual deliverables.
        </p>
        <button
          onClick={() => setPage(role === 'client' ? 'discover' : 'dev-projects')}
          className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
        >
          Go to Projects
        </button>
      </div>
    );
  }

  const deliverables = activeProject.deliverables || [];
  const milestones = activeProject.milestones || [];
  const speechLang = LANGUAGE_TO_APP_LANG[activeProject.preferredLanguage] || language;

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenMsName =
      milestoneName.trim() ||
      milestones.find((m) => m.id === milestoneId)?.name ||
      'Milestone 1';
    if (!submissionTitle.trim()) return;
    setUploading(true);
    try {
      await submitDeliverable({
        milestoneId: milestoneId || milestones[0]?.id,
        milestoneName: chosenMsName,
        submissionTitle: submissionTitle.trim(),
        description: description.trim(),
        files: selectedFiles,
      });
      setSubmissionTitle('');
      setDescription('');
      setSelectedFiles([]);
      setShowUploadForm(false);
    } finally {
      setUploading(false);
    }
  };

  const handleStartRevision = (prev: DeliverableSubmission) => {
    setMilestoneId(prev.milestoneId || '');
    setMilestoneName(prev.milestoneName);
    setSubmissionTitle(`${prev.submissionTitle} (Revision)`);
    setDescription(`Revised addressing client feedback on v${prev.versionNumber}: `);
    setShowUploadForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClientReview = async (
    sub: DeliverableSubmission,
    decision: 'Under Review' | 'Changes Requested' | 'Approved'
  ) => {
    setReviewError('');
    setReviewNotice('');
    const draft = feedbackDrafts[sub.id] || { text: '', method: 'text' as const };
    if (decision === 'Changes Requested' && !draft.text.trim()) {
      setReviewError('Please provide text or voice feedback explaining the requested changes.');
      return;
    }

    const result = await reviewDeliverable({
      submissionId: sub.id,
      decision,
      feedbackText: draft.text,
      inputMethod: draft.method,
      originalLanguage: activeProject.preferredLanguage || 'English',
    });

    if (!result.ok) {
      setReviewError(result.error || 'Could not record review.');
      return;
    }

    setFeedbackDrafts((prev) => ({
      ...prev,
      [sub.id]: { text: '', method: 'text' },
    }));
    setReviewNotice(`Submission v${sub.versionNumber} marked as "${decision}".`);
    setTimeout(() => setReviewNotice(''), 3500);
  };

  // Group versions by milestone for easy version comparison
  const milestoneGroups = Array.from(new Set(deliverables.map((d) => d.milestoneName)));
  const comparePair = compareIds
    ? [
        deliverables.find((d) => d.id === compareIds[0]),
        deliverables.find((d) => d.id === compareIds[1]),
      ]
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/30">
              Immutable Version Control
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {deliverables.length} Submission Version(s)
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Visual Deliverables & Reviews</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {role === 'developer'
              ? `Upload milestone screenshots, mockups, diagrams, PDFs, or demo videos for "${activeProject.title}". Revisions always create new versions.`
              : `Inspect developer milestone previews for "${activeProject.title}", compare versions, provide voice/text feedback, and approve deliverables.`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {role === 'developer' && (
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="btn-teal inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold"
            >
              <Upload className="w-4 h-4" />
              {showUploadForm ? 'Hide Upload Form' : 'Submit Visual Deliverable'}
            </button>
          )}
        </div>
      </div>

      {reviewError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          {reviewError}
        </div>
      )}

      {reviewNotice && (
        <div className="p-3.5 rounded-xl bg-[#E8F8F4] border border-[#10B99A]/35 text-xs font-bold text-[#0b7a65]">
          ✓ {reviewNotice}
        </div>
      )}

      {/* Developer Submission Form */}
      {showUploadForm && role === 'developer' && (
        <form onSubmit={handleUploadSubmit} className="s2s-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-[#071A33] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#10B99A]" />
              Upload Milestone Visual Deliverable (Creates New Version)
            </h2>
            <button
              type="button"
              onClick={() => setShowUploadForm(false)}
              className="text-xs text-slate-500 hover:text-[#071A33]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                Milestone *
              </label>
              {milestones.length > 0 ? (
                <select
                  value={milestoneId}
                  onChange={(e) => {
                    const ms = milestones.find((m) => m.id === e.target.value);
                    setMilestoneId(e.target.value);
                    if (ms) setMilestoneName(ms.name);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white mb-2"
                >
                  <option value="">Custom milestone name below</option>
                  {milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.status})
                    </option>
                  ))}
                </select>
              ) : null}
              <input
                value={milestoneName}
                onChange={(e) => setMilestoneName(e.target.value)}
                placeholder="e.g., Milestone 1: Onboarding & Dashboard UI"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                Submission Title *
              </label>
              <input
                value={submissionTitle}
                onChange={(e) => setSubmissionTitle(e.target.value)}
                placeholder="e.g., Customer App Home & Checkout Screens"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071A33] mb-1">
              Deliverable Notes & What Changed
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize implemented screens, workflow behaviors, or fixes made in this version..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071A33] mb-1.5">
              Attach Screenshots, UI Mockups, Diagrams, PDFs, or Demo Videos
            </label>
            <input
              type="file"
              multiple
              accept="image/*,video/*,.pdf,.svg,.png,.jpg,.jpeg,.webp,.doc,.docx"
              onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
              className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#EAF3FA] file:text-[#176DB2] hover:file:bg-[#dcecf8]"
            />
            {selectedFiles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedFiles.map((f) => (
                  <span
                    key={f.name}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F8FA] border border-slate-200 text-xs text-[#071A33]"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#10B99A]" />
                    {f.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading || !submissionTitle.trim()}
              className="btn-primary px-6 py-2.5 rounded-xl text-xs font-bold disabled:opacity-60"
            >
              {uploading ? 'Uploading Deliverable...' : 'Submit for Client Review'}
            </button>
          </div>
        </form>
      )}

      {/* Version Comparison Modal/Panel */}
      {comparePair && comparePair[0] && comparePair[1] && (
        <div className="s2s-card rounded-2xl p-6 space-y-4 border-2 border-[#176DB2]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-bold text-sm text-[#071A33]">
              <Columns2 className="w-4 h-4 text-[#176DB2]" />
              Side-by-Side Version Comparison: {comparePair[0].milestoneName}
            </div>
            <button
              onClick={() => setCompareIds(null)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {comparePair.map((ver) =>
              ver ? (
                <div key={ver.id} className="rounded-xl border border-slate-200 p-4 bg-[#F5F8FA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#071A33] text-white">
                      Version v{ver.versionNumber}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusStyle(
                        ver.reviewStatus
                      )}`}
                    >
                      {ver.reviewStatus}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#071A33]">{ver.submissionTitle}</div>
                  <p className="text-xs text-slate-600">{ver.description || 'No description'}</p>
                  <div className="text-[11px] text-slate-500">
                    Submitted by <strong>{ver.submittedByName}</strong> •{' '}
                    {new Date(ver.submittedAt).toLocaleString()}
                  </div>
                  {ver.files.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {ver.files.map((f) => (
                        <FilePreviewTile key={f.id} file={f} onInspect={setInspectFile} />
                      ))}
                    </div>
                  )}
                  {ver.feedback.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Review Feedback
                      </div>
                      {ver.feedback.map((fb) => (
                        <div key={fb.id} className="text-xs bg-white p-2 rounded-lg border border-slate-200">
                          <strong>{fb.authorName}:</strong> {fb.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {deliverables.length === 0 ? (
        <div className="s2s-card rounded-2xl p-10 text-center space-y-3 bg-blueprint-grid">
          <FileCheck2 className="w-11 h-11 text-[#176DB2] mx-auto" />
          <h2 className="text-lg font-bold text-[#071A33]">No Visual Deliverables Uploaded Yet</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {role === 'developer'
              ? 'Once you complete a milestone, upload screenshots, UI mockups, PDFs, or demo videos here for Client review.'
              : 'When your developer submits visual deliverables for a milestone, you will be notified here to review, leave voice or text feedback, and approve.'}
          </p>
          {role === 'developer' && (
            <button
              onClick={() => setShowUploadForm(true)}
              className="btn-teal px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              Upload First Deliverable
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {milestoneGroups.map((msName) => {
            const versions = deliverables
              .filter((d) => d.milestoneName === msName)
              .sort((a, b) => b.versionNumber - a.versionNumber);

            return (
              <div key={msName} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#071A33] flex items-center gap-2">
                    <History className="w-4 h-4 text-[#176DB2]" />
                    {msName} ({versions.length} Version{versions.length > 1 ? 's' : ''})
                  </h2>
                  {versions.length >= 2 && (
                    <button
                      onClick={() => setCompareIds([versions[1].id, versions[0].id])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF3FA] text-[#176DB2] text-xs font-bold hover:bg-[#dcecf8]"
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      Compare v{versions[1].versionNumber} vs v{versions[0].versionNumber}
                    </button>
                  )}
                </div>

                {versions.map((sub) => {
                  const draft = feedbackDrafts[sub.id] || { text: '', method: 'text' as const };
                  const isApproved = sub.reviewStatus === 'Approved';

                  return (
                    <div
                      key={sub.id}
                      className={`s2s-card rounded-2xl p-6 space-y-4 ${
                        isApproved ? 'border-[#10B99A]/50' : ''
                      }`}
                    >
                      {/* Submission Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-[#071A33] text-white">
                              v{sub.versionNumber}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusStyle(
                                sub.reviewStatus
                              )}`}
                            >
                              {sub.reviewStatus}
                            </span>
                            <h3 className="text-base font-bold text-[#071A33]">
                              {sub.submissionTitle}
                            </h3>
                          </div>
                          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                            <span>
                              Submitted by <strong>{sub.submittedByName}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(sub.submittedAt).toLocaleString()}
                            </span>
                            {sub.reviewedByName && (
                              <span className="text-[#0b7a65] font-semibold">
                                Reviewed by {sub.reviewedByName}
                              </span>
                            )}
                          </div>
                        </div>

                        {role === 'developer' && sub.reviewStatus === 'Changes Requested' && (
                          <button
                            onClick={() => handleStartRevision(sub)}
                            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Upload Revised Deliverable (v{sub.versionNumber + 1})
                          </button>
                        )}
                      </div>

                      {sub.description && (
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {sub.description}
                        </p>
                      )}

                      {/* File Previews */}
                      {sub.files.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {sub.files.map((file) => (
                            <FilePreviewTile
                              key={file.id}
                              file={file}
                              onInspect={setInspectFile}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-[#F5F8FA] border border-slate-200 text-xs text-slate-500">
                          No binary file attachments included in this submission.
                        </div>
                      )}

                      {/* Feedback History */}
                      {sub.feedback.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <div className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-[#176DB2]" />
                            Client Review Feedback ({sub.feedback.length})
                          </div>
                          {sub.feedback.map((fb) => (
                            <div
                              key={fb.id}
                              className="p-3 rounded-xl bg-[#F5F8FA] border border-slate-200/80 text-xs space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[#071A33]">
                                  {fb.authorName} ({fb.authorRole})
                                  {fb.inputMethod === 'voice' && (
                                    <span className="ml-2 px-1.5 py-0.5 rounded bg-[#EAF3FA] text-[#176DB2] text-[10px]">
                                      Voice Transcribed
                                    </span>
                                  )}
                                </span>
                                <div className="flex items-center gap-2">
                                  <SpeakTextButton text={fb.text} languageOverride={speechLang} />
                                  <span className="text-[10px] text-slate-400">
                                    {new Date(fb.createdAt).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                              <p className="text-slate-700">{fb.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Client-Only Review Actions */}
                      {role === 'client' && !isApproved && (
                        <div className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#071A33]">
                              Client Review & Approval (v{sub.versionNumber})
                            </span>
                            <VoiceInputButton
                              languageOverride={speechLang}
                              label="Speak Feedback"
                              onTranscript={(spoken) =>
                                setFeedbackDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: {
                                    text: prev[sub.id]?.text
                                      ? `${prev[sub.id].text} ${spoken}`
                                      : spoken,
                                    method: 'voice',
                                  },
                                }))
                              }
                            />
                          </div>

                          <textarea
                            rows={2}
                            value={draft.text}
                            onChange={(e) =>
                              setFeedbackDrafts((prev) => ({
                                ...prev,
                                [sub.id]: {
                                  text: e.target.value,
                                  method: prev[sub.id]?.method || 'text',
                                },
                              }))
                            }
                            placeholder="Write or speak review feedback (required if requesting changes)..."
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                          />

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleClientReview(sub, 'Approved')}
                              className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approve Deliverable
                            </button>
                            <button
                              type="button"
                              onClick={() => handleClientReview(sub, 'Changes Requested')}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                            >
                              <AlertCircle className="w-3.5 h-3.5" />
                              Request Changes
                            </button>
                            {sub.reviewStatus !== 'Under Review' && (
                              <button
                                type="button"
                                onClick={() => handleClientReview(sub, 'Under Review')}
                                className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#071A33] text-xs font-semibold hover:border-[#176DB2]"
                              >
                                Mark Under Review
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {role === 'developer' && !isApproved && (
                        <div className="p-3 rounded-xl bg-[#EAF3FA]/60 border border-[#176DB2]/20 text-[11px] text-[#071A33]">
                          <strong>Approval Lock:</strong> Only an authorized Client can approve or request changes on submitted deliverables.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {/* Full File Lightbox Modal */}
      {inspectFile && (
        <div
          className="fixed inset-0 z-50 bg-[#071A33]/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectFile(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#071A33] text-white flex items-center justify-between">
              <span className="text-sm font-bold truncate">{inspectFile.fileName}</span>
              <button
                onClick={() => setInspectFile(null)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-[#F5F8FA] flex items-center justify-center">
              {inspectFile.fileCategory === 'image' && inspectFile.publicUrl ? (
                <img
                  src={inspectFile.publicUrl}
                  alt={inspectFile.fileName}
                  className="max-h-[75vh] w-auto object-contain rounded-lg"
                />
              ) : inspectFile.fileCategory === 'pdf' && inspectFile.publicUrl ? (
                <iframe
                  src={inspectFile.publicUrl}
                  title={inspectFile.fileName}
                  className="w-full h-[72vh] rounded-lg border border-slate-200"
                />
              ) : inspectFile.publicUrl ? (
                <a
                  href={inspectFile.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  Open / Download {inspectFile.fileName}
                </a>
              ) : (
                <p className="text-sm text-slate-500">Preview unavailable for this file.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
