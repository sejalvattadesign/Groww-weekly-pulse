"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { WeeklyBriefDraft } from "@/lib/brief-draft";

type Props = {
  draft: WeeklyBriefDraft;
  onClose: () => void;
};

export default function BriefModal({ draft, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyMarkdown() {
    await navigator.clipboard.writeText(draft.markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-labelledby="brief-modal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e5e7eb] bg-white shadow-2xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-[#e5e7eb] bg-white px-6 py-4">
          <h2 id="brief-modal-title" className="text-lg font-bold text-[#111]">
            {draft.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6b7280] hover:bg-[#f3f4f6]"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6 text-sm leading-relaxed text-[#374151]">
          <p className="text-base font-semibold text-[#111]">{draft.headline}</p>

          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9ca3af]">Top movers</h3>
            <ul className="list-disc space-y-2 pl-5">
              {draft.topMovers.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9ca3af]">
              Recommended actions
            </h3>
            <ol className="list-decimal space-y-2 pl-5">
              {draft.recommendedActions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#9ca3af]">Wins</h3>
            <ul className="list-disc space-y-2 pl-5">
              {draft.wins.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <p className="text-xs text-[#9ca3af]">No PII included in this draft.</p>
        </div>

        <div className="flex flex-wrap gap-3 border-t border-[#e5e7eb] px-6 py-4">
          <button type="button" className="btn-primary" disabled title="Connect Slack in a later phase">
            Send to Slack
          </button>
          <button type="button" onClick={copyMarkdown} className="btn-secondary">
            {copied ? "Copied" : "Copy markdown"}
          </button>
        </div>
      </div>
    </div>
  );
}
