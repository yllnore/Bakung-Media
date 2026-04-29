import React from 'react';

interface VideoEmbedProps {
  url: string;
  startTime?: number;
}

export default function VideoEmbed({ url, startTime }: VideoEmbedProps) {
  // Simple YouTube/Vimeo parser
  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) {
        // autoplay=1 + mute=1 is required for autoplay to work on most mobile browsers
        let embed = `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=1&playsinline=1&rel=0`;
        if (startTime) embed += `&start=${startTime}`;
        return embed;
      }
    }
    if (url.includes('vimeo.com')) {
      const regExp = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/;
      const match = url.match(regExp);
      if (match && match[1]) {
        let embed = `https://player.vimeo.com/video/${match[1]}?autoplay=1&muted=1`;
        if (startTime) embed += `#t=${startTime}s`;
        return embed;
      }
    }
    return null;
  };

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) return null;

  return (
    <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-zinc-900 shadow-lg mb-8">
      <iframe
        src={embedUrl}
        title="YouTube video player"
        className="absolute inset-0 w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        frameBorder="0"
      ></iframe>
    </div>
  );
}
