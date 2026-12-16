'use client';

import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileText,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useProjects } from '@/context/ProjectContext';
import { DocumentCategory, ProjectDocumentMeta } from '@/types/construction';
import { getDocumentBlob } from '@/lib/docStorage';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ProjectDocuments() {
  const { activeProject, addProjectDocument, deleteProjectDocument } = useProjects();
  const docs = activeProject?.documents || [];

  const [category, setCategory] = useState<DocumentCategory>('Signed Contract BOQ');
  const [title, setTitle] = useState('');
  const [isSignedStamped, setIsSignedStamped] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{ meta: ProjectDocumentMeta; dataUrl: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!activeProject) return null;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      await addProjectDocument(
        {
          category,
          title: title.trim() || file.name.replace(/\.[^/.]+$/, ''),
          isSignedStamped,
        },
        file
      );
      setTitle('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (doc: ProjectDocumentMeta) => {
    const dataUrl = await getDocumentBlob(doc.id);
    if (!dataUrl) return;
    setPreviewDoc({ meta: doc, dataUrl });
  };

  const handleDownload = async (doc: ProjectDocumentMeta) => {
    const dataUrl = await getDocumentBlob(doc.id);
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = doc.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const signedBoqCount = docs.filter((d) => d.category === 'Signed Contract BOQ').length;
  const estimateCount = docs.filter((d) => d.category === 'Project Estimate').length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setCategory('Signed Contract BOQ')}
          className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
            category === 'Signed Contract BOQ'
              ? 'bg-amber-50/70 border-amber-400 shadow-xs'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-700">Signed Contract BOQ</span>
            <ShieldCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{signedBoqCount} Uploaded</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Stamped &amp; signed filled BOQ PDFs</div>
        </button>

        <button
          type="button"
          onClick={() => setCategory('Project Estimate')}
          className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
            category === 'Project Estimate'
              ? 'bg-sky-50/70 border-sky-400 shadow-xs'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-sky-700">Approved Project Estimate</span>
            <FileCheck2 className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">{estimateCount} Uploaded</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Detailed municipal cost estimates</div>
        </button>

        <button
          type="button"
          onClick={() => setCategory('Other Official Document')}
          className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
            category === 'Other Official Document'
              ? 'bg-slate-100 border-slate-400 shadow-xs'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Other Official Docs</span>
            <FileText className="w-4 h-4 text-slate-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
            {docs.length - signedBoqCount - estimateCount} Uploaded
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Drawings, work orders &amp; approvals</div>
        </button>
      </div>

      {/* Upload Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Upload Official Project Document — {activeProject.contractId}
            </h3>
            <p className="text-xs text-slate-500">
              Stored privately inside this project workspace. Supports PDF, JPG, PNG, and Excel files.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Document Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
            >
              <option value="Signed Contract BOQ">Signed Contract BOQ</option>
              <option value="Project Estimate">Project Estimate</option>
              <option value="Other Official Document">Other Official Document</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Document Title (Optional)</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g., ${category} - Signed Copy`}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-end pb-1.5">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isSignedStamped}
                onChange={(e) => setIsSignedStamped(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <span className="font-semibold text-slate-800">Verified Signed &amp; Stamped</span>
            </label>
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
            dragOver
              ? 'border-amber-500 bg-amber-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:bg-slate-100/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx,.xls"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <UploadCloud className="w-9 h-9 text-amber-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800">
            {uploading
              ? 'Uploading and saving document...'
              : `Click or drag & drop ${category} file here`}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            PDF, Scanned Stamp Images (JPG/PNG), or Excel (.xlsx)
          </p>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Project Document Vault ({docs.length})
            </h3>
            <p className="text-xs text-slate-500">
              Preview signed PDFs/scans or download copies for Head Office verification.
            </p>
          </div>
        </div>

        {docs.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            No signed BOQ or estimate documents uploaded for this project yet. Use the upload box above to attach
            official documents.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">{doc.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {doc.category}
                      </span>
                      {doc.isSignedStamped && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Signed &amp; Stamped
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-3">
                      <span className="font-mono">{doc.fileName}</span>
                      <span>{formatBytes(doc.fileSize)}</span>
                      <span>Uploaded by {doc.uploadedBy}</span>
                      <span>{new Date(doc.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {(doc.fileType.includes('pdf') || doc.fileType.startsWith('image/')) && (
                    <button
                      onClick={() => handlePreview(doc)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleDownload(doc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={() => deleteProjectDocument(doc.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{previewDoc.meta.title}</h3>
                <p className="text-xs text-slate-500">{previewDoc.meta.fileName}</p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 overflow-auto p-2 flex items-center justify-center">
              {previewDoc.meta.fileType.startsWith('image/') ? (
                <img
                  src={previewDoc.dataUrl}
                  alt={previewDoc.meta.title}
                  className="max-w-full max-h-full object-contain rounded-lg shadow"
                />
              ) : (
                <iframe
                  src={previewDoc.dataUrl}
                  title={previewDoc.meta.title}
                  className="w-full h-full rounded-lg bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
