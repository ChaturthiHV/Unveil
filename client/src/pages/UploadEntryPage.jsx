import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Sparkles, Tag, Link2, Users, Eye, X } from 'lucide-react';
import api from '../api/client';
import { extractEmbedUrl } from '../components/entry/MediaEmbedPlayer';

const CATEGORIES = ['Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'];

export default function UploadEntryPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Music');
  const [tagInput, setTagInput] = useState('');
  const [tagList, setTagList] = useState([]);
  const [externalProjectUrl, setExternalProjectUrl] = useState('');
  const [status, setStatus] = useState('published');
  const [openToCollaborators, setOpenToCollaborators] = useState(false);
  const [collaborationNote, setCollaborationNote] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileSelect = (selected) => {
    if (!selected) return;
    setFile(selected);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const addTag = (raw) => {
    const cleaned = raw.toLowerCase().replace(/[^a-z0-9-_]/g, '').trim();
    if (cleaned && !tagList.includes(cleaned) && tagList.length < 8) {
      setTagList((prev) => [...prev, cleaned]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const finalTags = tagInput.trim()
        ? [...new Set([...tagList, tagInput.toLowerCase().trim()])]
        : tagList;

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('tags', finalTags.join(','));
      formData.append('externalProjectUrl', externalProjectUrl);
      formData.append('status', status);
      formData.append('openToCollaborators', String(openToCollaborators));
      formData.append('collaborationNote', collaborationNote);
      if (file) formData.append('media', file);

      const res = await api.post('/entries', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/entries/${res.data.entry._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload entry.');
    } finally {
      setSubmitting(false);
    }
  };

  const embedPreview = extractEmbedUrl(externalProjectUrl);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-5">
        {/* Main Interactive Input Form */}
        <div className="lg:col-span-3 rounded-3xl border border-white/10 bg-[#101224] p-7 sm:p-8 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Creator Studio
          </div>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
            Unveil Your Next Creation
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Drop an audio track, artwork, video clip, or embed a YouTube/Vimeo/GitHub link.
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-red-500/15 border border-red-500/30 p-3 text-xs text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300">
                <label>Entry Title</label>
                <span className="text-slate-500">{title.length}/140</span>
              </div>
              <input
                type="text"
                required
                maxLength={140}
                placeholder="e.g. Midnight Acoustic Loop in D Minor"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#181b34] px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Visibility</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#181b34] px-3.5 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                >
                  <option value="published">Publish to Stage Now</option>
                  <option value="draft">Save Private Draft</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300">
                <label>Backstory &amp; Creative Notes</label>
                <span className="text-slate-500">{description.length}/2500</span>
              </div>
              <textarea
                rows={4}
                required
                maxLength={2500}
                placeholder="Tell the community how you made this, what tools you used, or what feedback you're looking for..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            {/* Interactive Tag Chip Builder */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Tag className="h-3.5 w-3.5 text-lavender" /> Tags (press Enter or comma to add)
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                {tagList.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-violet-600/30 border border-violet-400/40 px-2.5 py-0.5 text-xs text-lavender"
                  >
                    #{t}
                    <button type="button" onClick={() => setTagList((prev) => prev.filter((x) => x !== t))}>
                      <X className="h-3 w-3 hover:text-white" />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder={tagList.length < 8 ? 'Add tag...' : 'Max 8 tags'}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  onBlur={() => tagInput.trim() && addTag(tagInput)}
                  className="min-w-[120px] flex-1 bg-transparent text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Drag & Drop Media Zone */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Upload Media (Image, MP3/WAV Audio, MP4/WebM Video — max 25 MB)
              </label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFileSelect(e.dataTransfer.files?.[0]);
                }}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                  dragActive
                    ? 'border-amber-300 bg-amber-400/10'
                    : 'border-white/15 bg-white/[0.03] hover:border-violet-400/50'
                }`}
              >
                <UploadCloud className="h-8 w-8 text-lavender" />
                <p className="mt-2 text-xs text-slate-300">
                  {file ? (
                    <span className="font-semibold text-amber-300">{file.name}</span>
                  ) : (
                    <>Drag &amp; drop a file here, or <span className="text-amber-300 underline">browse</span></>
                  )}
                </p>
                <input
                  type="file"
                  accept="image/*,audio/*,video/*"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </div>
            </div>

            {/* External Embed / Link */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Link2 className="h-3.5 w-3.5 text-amber-300" /> YouTube, Vimeo, GitHub, or Live Demo URL
              </label>
              <input
                type="url"
                placeholder="https://youtube.com/watch?v=... or https://github.com/..."
                value={externalProjectUrl}
                onChange={(e) => setExternalProjectUrl(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
              />
            </div>

            {/* Collaboration Corner Toggle */}
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-4 space-y-2.5">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openToCollaborators}
                  onChange={(e) => setOpenToCollaborators(e.target.checked)}
                  className="rounded border-white/20"
                />
                <Users className="h-4 w-4 text-emerald-300" />
                Open to Collaborators (Collaboration Corner)
              </label>
              {openToCollaborators && (
                <input
                  type="text"
                  maxLength={300}
                  placeholder="What kind of collaborator are you looking for? (e.g. Looking for a vocalist or UI animator)"
                  value={collaborationNote}
                  onChange={(e) => setCollaborationNote(e.target.value)}
                  className="w-full rounded-xl border border-emerald-400/25 bg-black/30 px-3.5 py-2 text-xs text-white focus:outline-none"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-600/30 hover:opacity-95 disabled:opacity-50 transition"
            >
              {submitting ? 'Publishing to Stage...' : status === 'draft' ? 'Save Draft' : 'Unveil Talent Now'}
            </button>
          </form>
        </div>

        {/* Live Stage Preview Card */}
        <div className="lg:col-span-2 space-y-4">
          <div className="sticky top-24 rounded-3xl border border-amber-300/25 bg-[#101224] p-6 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Eye className="h-4 w-4" /> Live Stage Preview
            </div>
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#080a16] p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-lavender font-semibold">@you</span>
                <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] text-lavender">
                  {category}
                </span>
              </div>

              {file && previewUrl && file.type.startsWith('image/') && (
                <img src={previewUrl} alt="Preview" className="mt-3 h-44 w-full rounded-xl object-cover" />
              )}
              {file && previewUrl && file.type.startsWith('audio/') && (
                <audio controls src={previewUrl} className="mt-3 w-full" />
              )}
              {file && previewUrl && file.type.startsWith('video/') && (
                <video controls src={previewUrl} className="mt-3 h-44 w-full rounded-xl object-cover" />
              )}
              {!file && embedPreview && (
                <div className="mt-3 aspect-video overflow-hidden rounded-xl">
                  <iframe src={embedPreview} title="Embed preview" className="h-full w-full" allowFullScreen />
                </div>
              )}

              <h3 className="mt-3 font-display text-lg font-bold text-white">
                {title || 'Your Talent Title Appears Here'}
              </h3>
              <p className="mt-1.5 text-xs text-slate-300 line-clamp-3">
                {description || 'Your creative story and process notes will appear here for voters and judges.'}
              </p>

              {tagList.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tagList.map((t) => (
                    <span key={t} className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
