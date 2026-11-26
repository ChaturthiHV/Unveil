import React from 'react';
import { ExternalLink, Music2, Sparkles } from 'lucide-react';

export function extractEmbedUrl(url = '') {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.slice(1).split('/')[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch (_) {
    return null;
  }
  return null;
}

export default function MediaEmbedPlayer({ entry, compact = false, mediaRef = null }) {
  const embedUrl = extractEmbedUrl(entry.externalProjectUrl || entry.mediaUrl);

  if (entry.mediaUrl && entry.mediaType === 'image') {
    return (
      <div className={`overflow-hidden rounded-2xl border border-white/10 bg-black/40 ${compact ? 'h-44' : 'max-h-[480px]'}`}>
        <img
          src={entry.mediaUrl}
          alt={entry.title}
          className={`w-full ${compact ? 'h-44 object-cover transition duration-500 group-hover:scale-105' : 'max-h-[480px] object-contain mx-auto'}`}
        />
      </div>
    );
  }

  if (embedUrl) {
    return (
      <div className={`overflow-hidden rounded-2xl border border-white/10 bg-black ${compact ? 'aspect-video' : 'aspect-video'}`}>
        <iframe
          src={embedUrl}
          title={entry.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (entry.mediaUrl && entry.mediaType === 'audio') {
    return (
      <div className="rounded-2xl border border-violet-400/25 bg-gradient-to-r from-violet-950/60 via-[#151833] to-amber-950/30 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-amber-200">
          <Music2 className="h-4 w-4 text-amber-300" />
          <span>Audio Showcase</span>
        </div>
        <audio ref={mediaRef} controls src={entry.mediaUrl} className="w-full" />
      </div>
    );
  }

  if (entry.mediaUrl && entry.mediaType === 'video') {
    return (
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
        <video
          ref={mediaRef}
          controls
          src={entry.mediaUrl}
          className={compact ? 'h-44 w-full object-cover' : 'max-h-[480px] w-full'}
        />
      </div>
    );
  }

  if (entry.externalProjectUrl && !compact) {
    return (
      <a
        href={entry.externalProjectUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-xl border border-amber-300/35 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20 transition"
      >
        <Sparkles className="h-4 w-4 text-amber-300" />
        Open Project / Demo Link <ExternalLink className="h-3.5 w-3.5" />
      </a>
    );
  }

  return null;
}
