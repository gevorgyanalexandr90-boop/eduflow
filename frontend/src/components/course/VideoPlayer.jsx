import { forwardRef } from 'react';
import { MonitorPlay } from 'lucide-react';

/** Converts YouTube / Vimeo page links into embeddable URLs. Returns null for direct video files. */
export function toEmbedUrl(url = '') {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    // Keep the lesson's start time (?t=90s, &t=90 or &start=90).
    const start = Number(url.match(/[?&](?:t|start)=(\d+)/)?.[1] || 0);
    return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1${start ? `&start=${start}` : ''}`;
  }
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

/**
 * Plays an MP4/WebM file with native controls, or embeds YouTube/Vimeo links.
 * `onEnded` fires for file-based videos when playback finishes.
 */
const VideoPlayer = forwardRef(function VideoPlayer({ src, title, poster, onEnded, autoPlay = false }, ref) {
  if (!src) {
    return (
      <div className="video-player video-player--empty">
        <MonitorPlay size={40} aria-hidden="true" />
        <p>No video has been added to this lesson yet.</p>
      </div>
    );
  }
  const embed = toEmbedUrl(src);
  return (
    <div className="video-player">
      {embed ? (
        <iframe src={autoPlay ? `${embed}&autoplay=1` : embed} title={title} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <video ref={ref} key={src} src={src} poster={poster} controls autoPlay={autoPlay} playsInline preload="metadata" onEnded={onEnded} aria-label={title}>
          Your browser does not support HTML5 video.
        </video>
      )}
    </div>
  );
});

export default VideoPlayer;
