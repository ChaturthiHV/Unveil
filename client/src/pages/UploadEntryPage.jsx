import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const CATEGORIES = ['Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'];

export default function UploadEntryPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Music');
  const [tags, setTags] = useState('');
  const [externalProjectUrl, setExternalProjectUrl] = useState('');
  const [status, setStatus] = useState('published');
  const [openToCollaborators, setOpenToCollaborators] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('tags', tags);
      formData.append('externalProjectUrl', externalProjectUrl);
      formData.append('status', status);
      formData.append('openToCollaborators', String(openToCollaborators));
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-3xl border border-white/10 bg-[#101224] p-8">
        <h1 className="font-display text-2xl font-bold text-white">Showcase Your Talent</h1>
        <p className="mt-1 text-sm text-slate-400">
          Upload media to Cloudinary or attach a GitHub, YouTube, Vimeo, or portfolio link.
        </p>

        {error && <div className="mt-4 rounded-xl bg-red-500/15 border border-red-500/30 p-3 text-xs text-red-200">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#181b34] px-3.5 py-2.5 text-sm text-white"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Save Mode</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-[#181b34] px-3.5 py-2.5 text-sm text-white"
              >
                <option value="published">Publish Now</option>
                <option value="draft">Save as Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Story &amp; Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">Tags (comma separated)</label>
              <input
                type="text"
                placeholder="acoustic, beginner, indie"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">Project / GitHub / YouTube / Vimeo URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={externalProjectUrl}
                onChange={(e) => setExternalProjectUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Media File (Image, Audio, Video — max 25MB)</label>
            <input
              type="file"
              accept="image/*,audio/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-300"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={openToCollaborators}
              onChange={(e) => setOpenToCollaborators(e.target.checked)}
              className="rounded border-white/20"
            />
            Open to collaborators on this talent (Collaboration Corner)
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : status === 'draft' ? 'Save Draft' : 'Publish Entry'}
          </button>
        </form>
      </div>
    </div>
  );
}
