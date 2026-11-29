import { Story, getStoryType } from "@/types/story";
import { ImageWithFallBack } from "@/components/image";
import { memo, useEffect, useRef } from "react";

export const SingleStory = memo(({ data, onLoad }: { data: Story; onLoad: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const type = getStoryType(data.url);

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
        {type === "video" ? (
          <video
            ref={videoRef}
            src={data.url}
            autoPlay
            loop
            muted
            playsInline
            className="w-auto object-contain max-h-full max-w-full"
          />
        ) : (
          <ImageWithFallBack
            src={data.url}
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
