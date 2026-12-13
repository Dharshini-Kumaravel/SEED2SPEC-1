import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Copy,
  FileImage,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import type { DeliverableFile, DeliverableSubmission, Project } from '../types';

interface PreviousDesign {
  project: Project;
  submission: DeliverableSubmission;
}

const safeFileName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '_');
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

export const PreviousDesignsPage: React.FC = () => {
  const { projects, role, user, reuseDesignViaApi, submitDeliverable } = useApp();
  const blobUrls = useRef(new Set<string>());
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadProjectId, setUploadProjectId] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [projectFilter, setProjectFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});
  const [selectedPreview, setSelectedPreview] = useState<{
    file: DeliverableFile;
    url: string;
  } | null>(null);
  const [destinationByDesign, setDestinationByDesign] = useState<Record<string, string>>({});
  const [savingDesignId, setSavingDesignId] = useState('');
  const [error, setError] = useState('');
  const [uploadNotice, setUploadNotice] = useState('');
  const [notice, setNotice] = useState<{ designId: string; text: string } | null>(null);

  const designs = useMemo<PreviousDesign[]>(() => {
    if (!user?.id) return [];
    return projects.flatMap((project) =>
      (project.deliverables || [])
        .filter((submission) => submission.submittedBy === user.id && submission.files.length > 0)
        .map((submission) => ({ project, submission }))
    );
  }, [projects, user]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          designs.flatMap(({ submission }) =>
            submission.files.map((file) => file.fileCategory)
          )
        )
      ).sort(),
    [designs]
  );

  const destinationProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.ownerId === user?.id ||
          project.members?.some(
            (member) =>
              member.userId === user?.id &&
              (member.role === 'Developer' || member.role === 'Project Owner')
          )
      ),
    [projects, user]
  );

  const filteredDesigns = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return designs.filter(({ project, submission }) => {
      const categoriesForDesign = submission.files.map((file) => file.fileCategory);
      return (
        (!projectFilter || project.id === projectFilter) &&
        (!categoryFilter || categoriesForDesign.some((category) => category === categoryFilter)) &&
        (!query ||
          project.title.toLocaleLowerCase().includes(query) ||
          submission.submissionTitle.toLocaleLowerCase().includes(query))
      );
    });
  }, [categoryFilter, designs, projectFilter, search]);

  const getFileUrl = useCallback(async (design: PreviousDesign, file: DeliverableFile, download = false) => {
    if (file.storagePath.startsWith(`${design.project.id}/`)) {
      const storage = supabase;
      if (!storage) throw new Error('Secure storage is not configured for this design.');
      const { data, error: signedUrlError } = await storage.storage
        .from('project-deliverables')
        .createSignedUrl(file.storagePath, 60 * 10, { download: download ? file.fileName : false });
      if (signedUrlError) throw signedUrlError;
      if (!data?.signedUrl) throw new Error('A secure link could not be created for this file.');
      return data.signedUrl;
    }

    if (file.publicUrl.startsWith('data:')) return file.publicUrl;
    if (!user?.id) throw new Error('Sign in to access this design file.');
    const response = await fetch(
      `${API_URL}/projects/${design.project.id}/deliverables/${design.submission.id}/files/${file.id}`,
      {
        headers: {
          'x-user-id': user.id,
          'x-user-role': role,
        },
      }
    );
    if (!response.ok) {
      let message = 'The design file could not be accessed.';
      try {
        const result = (await response.json()) as { error?: string };
        message = result.error || message;
      } catch {
        // Keep the explicit access error when the API response is not JSON.
      }
      throw new Error(message);
    }
    const url = URL.createObjectURL(await response.blob());
    blobUrls.current.add(url);
    return url;
  }, [role, user]);

  useEffect(() => {
    let active = true;
    const loadSecurePreviews = async () => {
      const previewFiles = designs.map((design) => ({
        design,
        file:
          design.submission.files.find((candidate) => candidate.fileCategory === 'image') ||
          design.submission.files[0],
      }));
      const results = await Promise.all(
        previewFiles.map(async ({ design, file }) => {
          try {
            return { fileId: file.id, url: await getFileUrl(design, file), error: false };
          } catch {
            return { fileId: file.id, url: '', error: true };
          }
        }),
      );
      if (!active) return;
      const urls: Record<string, string> = {};
      let failed = false;
      results.forEach((result) => {
        if (result.url) urls[result.fileId] = result.url;
        if (result.error) failed = true;
      });
      setFileUrls((previous) => ({ ...previous, ...urls }));
      if (failed) setError('Some secure previews could not be loaded. Check your project access and try again.');
    };
    void loadSecurePreviews();
    return () => {
      active = false;
    };
  }, [designs, getFileUrl]);

  useEffect(
    () => () => {
      blobUrls.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrls.current.clear();
    },
    []
  );

  const handlePreviewFile = async (design: PreviousDesign, file: DeliverableFile) => {
    setError('');
    try {
      const url = await getFileUrl(design, file);
      setFileUrls((previous) => ({ ...previous, [file.id]: url }));
      setSelectedPreview({ file, url });
    } catch (previewError) {
      setError(previewError instanceof Error ? previewError.message : 'The design preview could not be opened.');
    }
  };

  const downloadFile = async (design: PreviousDesign, file: DeliverableFile) => {
    setError('');
    try {
      const url = await getFileUrl(design, file, true);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.fileName;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : 'The design could not be downloaded.');
    }
  };

  const uploadDesign = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!uploadProjectId) {
      setError('Choose a project for this design.');
      return;
    }
    if (!uploadTitle.trim()) {
      setError('Enter a title for this design.');
      return;
    }
    if (uploadFiles.length === 0) {
      setError('Select at least one file to upload.');
      return;
    }
    if (uploadFiles.length > 10) {
      setError('Upload up to 10 files at a time.');
      return;
    }
    const oversizedFile = uploadFiles.find((file) => file.size > 25 * 1024 * 1024);
    if (oversizedFile) {
      setError(`${oversizedFile.name} exceeds the 25 MB per-file limit.`);
      return;
    }

    setError('');
    setUploadNotice('');
    setUploading(true);
    try {
      const submission = await submitDeliverable({
        projectId: uploadProjectId,
        milestoneName: 'Previous Designs',
        submissionTitle: uploadTitle.trim(),
        description: uploadDescription.trim(),
        files: uploadFiles,
      });
      if (!submission) throw new Error('The selected project is no longer available.');
      setUploadTitle('');
      setUploadDescription('');
      setUploadFiles([]);
      setShowUploadForm(false);
      setUploadNotice('Your files were uploaded and added to Previous Designs.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'The files could not be uploaded.');
    } finally {
      setUploading(false);
    }
  };

  const reuseDesign = async (design: PreviousDesign) => {
    const targetProjectId = destinationByDesign[design.submission.id];
    if (!targetProjectId) {
      setError('Choose a destination project before reusing this design.');
      return;
    }
    setError('');
    setNotice(null);
    setSavingDesignId(design.submission.id);
    const attachedFiles = design.submission.files.map((file) => ({
      ...file,
      id: file.id,
      ...(supabase && file.storagePath.startsWith(`${design.project.id}/`)
        ? {
            storagePath: `${targetProjectId}/${crypto.randomUUID()}-${safeFileName(file.fileName)}`,
            publicUrl: '',
          }
        : {}),
    }));
    try {
      await reuseDesignViaApi({
        sourceProjectId: design.project.id,
        sourceSubmissionId: design.submission.id,
        targetProjectId,
        attachedFiles,
      });
      setNotice({
        designId: design.submission.id,
        text: `A copy was added to ${projects.find((project) => project.id === targetProjectId)?.title || 'the selected project'}.`,
      });
    } catch (reuseError) {
      setError(reuseError instanceof Error ? reuseError.message : 'The design could not be reused.');
    } finally {
      setSavingDesignId('');
    }
  };

  if (role !== 'developer') {
    return (
      <div className="s2s-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <h1 className="text-xl font-extrabold">Developer access required</h1>
        <p className="mt-2 text-sm text-slate-600">Previous Designs is available in the Developer Dashboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#E8F8F4] px-3 py-1 text-[11px] font-bold text-[#0b7a65]">
            <Sparkles className="h-3.5 w-3.5" />
            Developer library
          </div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Previous Designs</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse and reuse deliverables you uploaded to your previous projects.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-xl border border-[#176DB2]/20 bg-[#EAF3FA] px-4 py-2 text-sm font-bold text-[#176DB2]">
            {filteredDesigns.length} {filteredDesigns.length === 1 ? 'design' : 'designs'}
          </div>
          <button
            type="button"
            onClick={() => setShowUploadForm((visible) => !visible)}
            className="btn-teal inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            {showUploadForm ? <X className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
            {showUploadForm ? 'Cancel upload' : 'Upload design'}
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div role="status" className="rounded-xl border border-[#10B99A]/30 bg-[#E8F8F4] px-4 py-3 text-sm font-semibold text-[#0b7a65]">
          {uploadNotice}
        </div>
      )}

      {showUploadForm && (
        <form onSubmit={uploadDesign} className="s2s-card space-y-4 rounded-2xl p-5">
          <div>
            <h2 className="text-base font-bold text-[#071A33]">Upload files to Previous Designs</h2>
            <p className="mt-1 text-xs text-slate-500">
              Files are saved as a new deliverable in the selected project. File categories are detected automatically.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-[#071A33]">
              Project *
              <select
                required
                value={uploadProjectId}
                onChange={(event) => setUploadProjectId(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-normal"
              >
                <option value="">Select a project</option>
                {destinationProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-[#071A33]">
              Design title *
              <input
                required
                value={uploadTitle}
                onChange={(event) => setUploadTitle(event.target.value)}
                placeholder="e.g. Dashboard mockups"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal"
              />
            </label>
          </div>
          <label className="block text-xs font-semibold text-[#071A33]">
            Description
            <textarea
              rows={2}
              value={uploadDescription}
              onChange={(event) => setUploadDescription(event.target.value)}
              placeholder="Optional notes about these files"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold text-[#071A33]">
            Files * <span className="font-normal text-slate-500">(up to 10 files, 25 MB each)</span>
            <input
              required
              type="file"
              multiple
              onChange={(event) => setUploadFiles(Array.from(event.target.files || []))}
              className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white text-sm file:mr-3 file:border-0 file:bg-[#EAF3FA] file:px-3 file:py-2.5 file:text-xs file:font-bold file:text-[#176DB2]"
            />
          </label>
          {uploadFiles.length > 0 && (
            <p className="text-xs text-slate-500">
              Selected: {uploadFiles.map((file) => file.name).join(', ')}
            </p>
          )}
          <button
            type="submit"
            disabled={uploading || destinationProjects.length === 0}
            className="btn-teal inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {uploading ? 'Uploading…' : 'Upload files'}
          </button>
          {destinationProjects.length === 0 && (
            <p className="text-xs text-amber-700">You need developer access to a project before you can upload designs.</p>
          )}
        </form>
      )}

      <div className="s2s-card grid grid-cols-1 gap-3 rounded-2xl p-4 md:grid-cols-3">
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search project or design"
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-[#176DB2] focus:outline-none focus:ring-2 focus:ring-[#176DB2]/15"
          />
        </label>
        <select
          value={projectFilter}
          onChange={(event) => setProjectFilter(event.target.value)}
          aria-label="Filter by project"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-[#176DB2] focus:outline-none focus:ring-2 focus:ring-[#176DB2]/15"
        >
          <option value="">All projects</option>
          {Array.from(new Map(designs.map(({ project }) => [project.id, project])).values()).map(
            (project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            )
          )}
        </select>
        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          aria-label="Filter by design category"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm capitalize focus:border-[#176DB2] focus:outline-none focus:ring-2 focus:ring-[#176DB2]/15"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category} className="capitalize">
              {category}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {filteredDesigns.length === 0 ? (
        <div className="s2s-card rounded-2xl px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF3FA] text-[#176DB2]">
            <ImageIcon className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold">No previous designs found</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Designs and deliverables you upload to projects will appear here. Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredDesigns.map((design) => {
            const previewThumbnail =
              design.submission.files.find((file) => file.fileCategory === 'image') ||
              design.submission.files[0];
            const categoriesForDesign = Array.from(
              new Set(design.submission.files.map((file) => file.fileCategory))
            );
            const destination = destinationByDesign[design.submission.id] || '';
            const isSaving = savingDesignId === design.submission.id;

            return (
              <article
                key={`${design.project.id}-${design.submission.id}`}
                className="s2s-card overflow-hidden rounded-2xl"
              >
                <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                  <div className="relative min-h-52 bg-gradient-to-br from-[#EAF3FA] to-[#E8F8F4]">
                    {previewThumbnail.fileCategory === 'image' && fileUrls[previewThumbnail.id] ? (
                      <img
                        src={fileUrls[previewThumbnail.id]}
                        alt={design.submission.submissionTitle}
                        className="h-full min-h-52 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-52 flex-col items-center justify-center gap-3 p-5 text-[#176DB2]">
                        {previewThumbnail.fileCategory === 'pdf' ? (
                          <FileText className="h-12 w-12" />
                        ) : (
                          <FileImage className="h-12 w-12" />
                        )}
                        <span className="max-w-full truncate text-xs font-semibold text-[#071A33]">
                          {previewThumbnail.fileName}
                        </span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-[#071A33]/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      {previewThumbnail.fileCategory}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-col p-5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#176DB2]">
                      {design.project.title}
                    </div>
                    <h2 className="mt-1 text-lg font-extrabold leading-snug text-[#071A33]">
                      {design.submission.submissionTitle}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Uploaded {new Date(design.submission.submittedAt).toLocaleDateString()}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {categoriesForDesign.map((category) => (
                        <span
                          key={category}
                          className="rounded-full border border-slate-200 bg-[#F5F8FA] px-2.5 py-1 text-[10px] font-bold capitalize text-slate-600"
                        >
                          {category}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                      {design.submission.files.map((file) => (
                        <div key={file.id} className="flex min-w-0 items-center gap-2">
                          <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-600">
                            {file.fileName}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handlePreviewFile(design, file)}
                            className="rounded-lg px-2 py-1 text-[11px] font-bold text-[#176DB2] hover:bg-[#EAF3FA]"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => void downloadFile(design, file)}
                            aria-label={`Download ${file.fileName}`}
                            className="rounded-lg p-1.5 text-[#0b7a65] hover:bg-[#E8F8F4]"
                          >
                            <ArrowDownToLine className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                      <select
                        value={destination}
                        onChange={(event) =>
                          setDestinationByDesign((previous) => ({
                            ...previous,
                            [design.submission.id]: event.target.value,
                          }))
                        }
                        aria-label={`Choose a project for ${design.submission.submissionTitle}`}
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-[#176DB2] focus:outline-none"
                      >
                        <option value="">Reuse in project…</option>
                        {destinationProjects
                          .filter((project) => project.id !== design.project.id)
                          .map((project) => (
                            <option key={project.id} value={project.id}>
                              {project.title}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        disabled={!destination || isSaving}
                        onClick={() => void reuseDesign(design)}
                        className="btn-teal inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSaving ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        {isSaving ? 'Copying…' : 'Reuse design'}
                      </button>
                    </div>
                    {notice?.designId === design.submission.id && (
                      <p role="status" className="mt-2 text-xs font-semibold text-[#0b7a65]">
                        {notice.text} The original remains unchanged.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071A33]/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${selectedPreview.file.fileName}`}
          onClick={() => setSelectedPreview(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <h2 className="truncate text-sm font-bold">{selectedPreview.file.fileName}</h2>
              <button
                type="button"
                onClick={() => setSelectedPreview(null)}
                aria-label="Close preview"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {selectedPreview.file.fileCategory === 'image' ? (
              <img
                src={selectedPreview.url}
                alt={selectedPreview.file.fileName}
                className="max-h-[calc(90vh-56px)] w-full object-contain"
              />
            ) : selectedPreview.file.fileCategory === 'video' ? (
              <video
                src={selectedPreview.url}
                controls
                className="max-h-[calc(90vh-56px)] w-full bg-black"
              />
            ) : selectedPreview.file.fileCategory === 'pdf' ? (
              <iframe
                title={selectedPreview.file.fileName}
                src={selectedPreview.url}
                className="h-[75vh] w-full"
              />
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-600">This file type cannot be previewed inline.</p>
                <a
                  href={selectedPreview.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block font-bold text-[#176DB2]"
                >
                  Open file
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
