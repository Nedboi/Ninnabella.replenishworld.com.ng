"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import storyService from "@/services/story";
import { Story, getStoryType } from "@/types/story";

export default function StoriesPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["stories"],
    queryFn: () => storyService.getAll({ lang: "en" }),
  });

  const groups: Story[][] = (data as Story[][]) || [];
  const stories: Story[] = groups.flat();

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="text-text-muted">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-text-heading">Stories</h1>
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[3/4] rounded-2xl bg-surface-muted animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-border-soft bg-white p-6 text-center text-sm text-text-muted">
            Failed to load stories. Please try again.
          </div>
        )}

        {!isLoading && !isError && stories.length === 0 && (
          <div className="rounded-2xl border border-border-soft bg-white p-10 text-center">
            <p className="text-text-heading font-medium mb-2">No stories yet</p>
            <p className="text-sm text-text-muted">Stories from providers will appear here.</p>
          </div>
        )}

        {!isLoading && !isError && stories.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {stories.map((story) => {
              const type = story.type || getStoryType(story.file_urls?.[0] || story.url || "");
              return (
                <div
                  key={`${story.shop_id}-${story.url}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-border-soft bg-surface-muted"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={story.url}
                    alt={story.title || "Story"}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                  {type === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-primary">
                        ▶
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <p className="truncate text-xs font-medium text-white">
                      {story.title || story.product_title || "Story"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
