import { Story, getStoryType } from "@/types/story";
import { ImageWithFallBack } from "@/components/image";
import { memo, useEffect, useRef, useState } from "react";

/** Backend host (no /api/) for rewriting stale localhost story URLs. */
const BACKEND_HOST = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://backend.replenishworld.com.ng/api/"
).replace(/\/api\/$/, "");

/** Rewrite localhost/127.0.0.1 story URLs to the live backend host. */
const resolveStoryUrl = (url?: string): string | undefined => {
  if (!url) return url;
  return url.replace(/^https?:\/\/(127\.0\.0\.1|localhost):\d+/, BACKEND_HOST);
};

export const SingleStory = memo(({ data, onLoad }: { data: Story; onLoad: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const type = getStoryType(data.file_urls?.[0] || data.url || "");
  const resolvedUrl = resolveStoryUrl(data.file_urls?.[0] || data.url) || "/img/image-load-failed.png";

  useEffect(() => {
    if (type === "video" && videoRef.current) {
      videoRef.current.play().catch(() => {});
      onLoad();
    } else if (type === "image") {
      onLoad();
    }

    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
      }
    };
  }, [data, type, onLoad]);

  return (
    <div className="relative h-full">
      <div className="absolute w-full z-[3] h-full bg-gradient-to-t from-transparent from-90% to-gray-darkSegment" />
      <div className="h-full sm:w-full w-screen flex items-center justify-center">
        {type === "video" && !videoFailed ? (
          <video
            ref={videoRef}
            src={resolvedUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onError={() => {
              setVideoFailed(true);
              onLoad();
            }}
            className="w-auto object-contain max-h-full max-w-full"
          />
        ) : (
          <ImageWithFallBack
            src={resolvedUrl}
            fill
            className="w-auto object-contain"
            alt={data.product_title}
            onLoad={() => onLoad()}
          />
        )}
      </div>
    </div>
  );
});
