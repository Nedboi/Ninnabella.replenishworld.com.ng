"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import useUserStore from "@/global-store/user";
import { staffStoryService } from "@/services/staff-story";
import { Story } from "@/types/story";
import { Button } from "@/components/button";
import Link from "next/link";
import Image from "next/image";
import { error, success } from "@/components/alert";

export default function StaffStoriesPage() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [myStories, setMyStories] = useState<Story[]>([]);
  const [errorState, setErrorState] = useState("");

  const fetchMyStories = useCallback(async () => {
    try {
      const stories = await staffStoryService.index();
      setMyStories(stories);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchMyStories();
  }, [fetchMyStories]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(e.target.files || []));
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const isVideo = (file: File) => file.type.startsWith("video/");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || files.length === 0) {
      setErrorState("Please select at least one file.");
      return;
    }

    setUploading(true);
    setErrorState("");

    try {
      const fileUrls = await staffStoryService.uploadFiles(files);

      await staffStoryService.create({
        model_id: user.id,
        model_type: "staff",
        active: true,
        file_urls: fileUrls,
      });

      success("Story published successfully");
      setFiles([]);
      await fetchMyStories();
    } catch (err: any) {
      setErrorState(err.message || "An error occurred while uploading the story.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!window.confirm("Are you sure you want to delete this story?")) return;
    try {
      await staffStoryService.destroy(id);
      await fetchMyStories();
    } catch {
      setErrorState("Failed to delete story.");
    }
  };

  return (
    <div className="min-h-screen bg-surface px-4 py-6">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/provider/masseuse" className="text-text-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold text-text-heading">My Stories</h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft">
              <h3 className="text-lg font-semibold mb-6">Upload Story</h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <span className="block text-sm font-medium text-text-muted mb-2">Files</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => document.getElementById("staff-file-input")?.click()}
                      className="px-4 py-2 border rounded-lg bg-surface text-text-body hover:bg-surface-muted transition-colors"
                    >
                      Select Files
                    </button>
                    <input
                      id="staff-file-input"
                      type="file"
                      multiple
                      accept="image/*,video/mp4,video/webm,video/ogg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {files.length > 0 && (
                      <span className="text-sm text-emerald-600 font-medium">
                        {files.length} file(s) selected
                      </span>
                    )}
                  </div>
                  {files.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {files.map((file, idx) => (
                        <div key={`${file.name}-${file.size}`} className="flex items-center gap-3 p-2 bg-surface-muted rounded-lg">
                          <span className="text-sm truncate w-2/3">{file.name}</span>
                          <span className="text-xs font-medium">
                            {isVideo(file) ? "Video" : "Image"}
                          </span>
                          <button type="button" onClick={() => removeFile(idx)} className="text-red-500 hover:text-red-700">
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {errorState && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                    {errorState}
                  </div>
                )}

                <div className="pt-4">
                  <Button type="submit" loading={uploading} className="w-full py-3" disabled={files.length === 0}>
                    Publish Story
                  </Button>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-border-soft">
              <h3 className="text-lg font-semibold mb-6">My Stories</h3>
              {myStories.length === 0 ? (
                <p className="text-text-muted text-center py-8">No stories yet</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {myStories.map((story) => (
                    <div key={story.id} className="flex items-center gap-3 p-3 bg-surface-muted rounded-lg border border-border-soft">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-text-muted truncate">
                          {story.file_urls?.length || 0} file(s)
                        </p>
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-blue-100 text-blue-600">
                          {story.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <button type="button" onClick={() => handleDelete(story.id)} className="text-text-muted hover:text-red-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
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
