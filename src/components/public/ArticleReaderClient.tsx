"use client";

import { useState, type ReactNode } from "react";
import { BookOpen, X } from "lucide-react";

export function ArticleReaderClient({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  const [distractionFree, setDistractionFree] = useState(false);

  return (
    <>
      <div className="mb-8 flex justify-end">
        <button
          type="button"
          onClick={() => setDistractionFree(true)}
          className="inline-flex items-center gap-2 border border-[#292929] bg-[#121212] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#A0A0A0] transition-colors hover:border-white hover:text-white"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Distraction-Free Reading</span>
        </button>
      </div>

      {distractionFree ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#080808] px-6 py-12">
          <div className="mx-auto max-w-3xl">
            <div className="mb-10 flex items-center justify-between border-b border-[#292929] pb-4">
              <span className="text-xs uppercase tracking-[0.2em] text-[#686868]">
                {title}
              </span>
              <button
                type="button"
                onClick={() => setDistractionFree(false)}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#A0A0A0] hover:text-white"
              >
                <X className="h-4 w-4" />
                <span>Exit Reader</span>
              </button>
            </div>
            {children}
          </div>
        </div>
      ) : (
        children
      )}
    </>
  );
}
