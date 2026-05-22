"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChevronDown } from "lucide-react";
import BriefModal from "@/components/brief-modal";
import { buildWeeklyBriefDraft } from "@/lib/brief-draft";
import type { DashboardData } from "@/lib/dashboard-data";

type Props = {
  data: DashboardData;
};



const SEVERITY_TAG = {
  High: "tag-high",
  Med: "tag-med",
  Low: "tag-low",
} as const;

const STAR_FILTERS = ["all", "1", "2", "3", "4", "5"] as const;

const CHART_COLORS = {
  groww: "#00d09c",
  grid: "#f3f4f6",
  positive: "#00d09c",
  neutral: "#fbbf24",
  negative: "#f87171",
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function SectionHeader({ kicker, title, subtitle }: { kicker: string; title: string; subtitle?: string }) {
  return (
    <div>
      <div className="kicker">{kicker}</div>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111] md:text-3xl">{title}</h2>
      {subtitle ? <p className="mt-1.5 text-sm text-[#6b7280]">{subtitle}</p> : null}
    </div>
  );
}

function EmptyWeekPanel({ weekLabel, platformLabel }: { weekLabel: string; platformLabel: string }) {
  return (
    <div className="empty-state mt-10">
      <p className="text-lg font-semibold text-[#111]">No data for {weekLabel}</p>
      <p className="mt-2 text-sm text-[#6b7280]">
        We have not collected {platformLabel} reviews for this week yet. Select a week with data or run the
        ingestion pipeline.
      </p>
    </div>
  );
}

export default function DashboardClient({ data }: Props) {
  const defaultSlot =
    data.selectorWeeks.find((slot) => slot.hasData) ?? data.selectorWeeks[0] ?? null;

  const [activeWeekKey, setActiveWeekKey] = useState<string | null>(defaultSlot?.weekKey ?? null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [starFilter, setStarFilter] = useState<(typeof STAR_FILTERS)[number]>("all");

  const week = activeWeekKey ? data.weeksByKey[activeWeekKey] : null;

  const filteredVoices = useMemo(() => {
    if (!week) return [];
    if (starFilter === "all") return week.voiceOfCustomer;
    return week.voiceOfCustomer.filter((item) => item.rating === Number(starFilter));
  }, [week, starFilter]);

  const briefDraft = useMemo(() => (week ? buildWeeklyBriefDraft(week) : null), [week]);

  const trendData = useMemo(
    () => data.weeklyTrend.filter((point) => point.reviews > 0),
    [data.weeklyTrend],
  );

  const activeSlot = data.selectorWeeks.find(
    (slot) => slot.weekKey === activeWeekKey || (!slot.weekKey && slot.weekLabel && !activeWeekKey),
  );

  // suppress unused warning - useEffect removed with platform
  void activeSlot;

  return (
    <main className="min-h-screen bg-white text-[#111]">
      <header className="sticky top-0 z-20 border-b border-[#e5e7eb] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#00d09c]" />
            <span className="text-[15px] font-semibold">Groww</span>
            <span className="text-[15px] text-[#9ca3af]">/ Review Intelligence</span>
          </div>

          <nav className="hidden items-center gap-7 md:flex">
            <a href="#brief" className="nav-link nav-link-active">
              Weekly Brief
            </a>
            <a href="#themes-table" className="nav-link">
              Themes
            </a>
            <a href="#actions-board" className="nav-link">
              Actions
            </a>
            <a href="#voc" className="nav-link">
              Voice of Customer
            </a>
          </nav>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <div className="relative">
              <select
                value={activeWeekKey ?? ""}
                onChange={(e) => setActiveWeekKey(e.target.value || null)}
                className="appearance-none rounded-full border border-[#e5e7eb] bg-white py-1.5 pl-4 pr-8 text-sm font-medium text-[#111] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00d09c]/40 cursor-pointer"
              >
                {data.selectorWeeks.map((slot) => (
                  <option
                    key={slot.weekLabel}
                    value={slot.weekKey ?? ""}
                    disabled={!slot.hasData}
                  >
                    {slot.weekLabel}{!slot.hasData ? " (no data)" : ""}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
            </div>

            <button
              type="button"
              className="btn-primary"
              disabled={!week}
              onClick={() => setBriefOpen(true)}
            >
              Generate Brief
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-6 py-10 md:py-12">
        {!week ? (
          <EmptyWeekPanel
            weekLabel={data.selectorWeeks.find(s => s.weekKey === activeWeekKey)?.weekLabel ?? "this week"}
            platformLabel="Play Store"
          />
        ) : (
          <>
            <section id="brief">
              <p className="kicker">Weekly Review Brief · {week.weekLabel}</p>
              <h1 className="mt-4 max-w-[900px] text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-[1.2] tracking-tight text-[#111]">
                {week.briefHeadline}
              </h1>
              <p className="mt-4 text-sm text-[#9ca3af]">
                {week.dateRange} · {formatNumber(week.totalReviews)} reviews analyzed
              </p>
            </section>

            <section className="section-card mt-10">
              <div className="flex items-center justify-between border-b border-[#e5e7eb] px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00d09c]" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                    Weekly Pulse
                  </span>
                </div>
                <span className="text-sm text-[#9ca3af]">The 9 things to know · {week.weekLabel}</span>
              </div>

              <div className="grid lg:grid-cols-3">
                <div id="themes" className="border-b border-[#e5e7eb] px-6 py-6 lg:border-b-0 lg:border-r">
                  <h3 className="pulse-col-header">Top 3 Themes</h3>
                  <ul className="mt-5 space-y-6">
                    {week.pulseThemes.map((theme, index) => (
                      <li key={theme.name}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex gap-4">
                            <span className="text-sm font-medium text-[#d1d5db]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <div>
                              <p className="font-semibold text-[#111]">{theme.name}</p>
                              <p className="mt-1 text-sm text-[#6b7280]">
                                {formatNumber(theme.count)} mentions this week
                              </p>
                            </div>
                          </div>
                          <span className={SEVERITY_TAG[theme.severity]}>
                            {theme.severity === "High" ? "HIGH" : theme.severity === "Med" ? "MED" : "LOW"}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-b border-[#e5e7eb] px-6 py-6 lg:border-b-0 lg:border-r">
                  <h3 className="pulse-col-header">3 Voices</h3>
                  <ul className="mt-5 space-y-6">
                    {week.quotes.slice(0, 3).map((quote) => (
                      <li key={quote.quote}>
                        <p className="text-[15px] leading-relaxed text-[#374151]">&ldquo;{quote.quote}&rdquo;</p>
                        <p className="mt-2 text-[11px] font-medium uppercase tracking-wide text-[#9ca3af]">
                          {quote.rating}★ · {quote.store.toUpperCase()} · {quote.theme.toUpperCase()}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div id="actions" className="px-6 py-6">
                  <h3 className="pulse-col-header">3 Actions</h3>
                  <ul className="mt-5 space-y-6">
                    {week.actions.slice(0, 3).map((action) => (
                      <li key={action.title} className="flex gap-3">
                        <span className="priority-badge shrink-0">{action.priority}</span>
                        <div>
                          <p className="font-semibold text-[#111]">{action.title}</p>
                          <p className="mt-1 text-sm text-[#9ca3af]">
                            {action.owner} · {formatNumber(action.reviewCount)} reviews
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Review Volume", value: formatNumber(week.totalReviews) },
                { label: "Negative Share", value: `${week.negativeShare}%` },
                { label: "Positive Share", value: `${week.positiveShare}%` },
              ].map((stat) => (
                <div key={stat.label} className="card px-5 py-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-[#9ca3af]">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-[#111]">{stat.value}</p>
                  <p className="mt-1 text-xs text-[#9ca3af]">{week.weekLabel}</p>
                </div>
              ))}
            </section>

            <section className="card mt-4 p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[#9ca3af]">
                Star distribution · {week.weekLabel}
              </p>
              <div className="mt-4 space-y-2">
                {week.ratingDistribution.map((row) => {
                  const pct = week.totalReviews ? Math.round((row.count / week.totalReviews) * 100) : 0;
                  return (
                    <div key={row.stars} className="flex items-center gap-3 text-sm">
                      <span className="w-8 font-semibold text-[#111]">{row.stars}★</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f3f4f6]">
                        <div
                          className="h-full rounded-full bg-[#00d09c]"
                          style={{
                            width: `${pct}%`,
                            opacity: row.stars <= 2 ? 0.35 : row.stars === 3 ? 0.6 : 1,
                          }}
                        />
                      </div>
                      <span className="w-16 text-right text-[#6b7280]">
                        {formatNumber(row.count)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="card p-6">
                <SectionHeader
                  kicker="Review Volume"
                  title="Weekly trend"
                  subtitle={`Only weeks with collected reviews (${data.datasetRange})`}
                />
                <div className="mt-6 h-72">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={288}>
                    <BarChart data={trendData} margin={{ left: -8, right: 8, top: 8 }}>
                      <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                      <XAxis dataKey="weekLabel" tickLine={false} axisLine={false} stroke="#9ca3af" fontSize={11} />
                      <YAxis tickLine={false} axisLine={false} stroke="#9ca3af" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 8,
                          fontSize: 13,
                        }}
                      />
                      <Bar dataKey="reviews" fill={CHART_COLORS.groww} radius={[4, 4, 0, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-6">
                <SectionHeader
                  kicker="Sentiment Mix"
                  title={week.weekLabel}
                  subtitle="Share of 1–2★, 3★, and 4–5★ reviews"
                />
                <div className="mt-4 h-44">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={176}>
                    <PieChart>
                      <Pie
                        data={week.sentimentSplit}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={72}
                        paddingAngle={2}
                        stroke="none"
                      >
                        {week.sentimentSplit.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={
                              entry.name === "Positive"
                                ? CHART_COLORS.positive
                                : entry.name === "Neutral"
                                  ? CHART_COLORS.neutral
                                  : CHART_COLORS.negative
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          border: "1px solid #e5e7eb",
                          borderRadius: 8,
                          fontSize: 13,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {week.sentimentSplit.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-[#6b7280]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{
                            background:
                              item.name === "Positive"
                                ? CHART_COLORS.positive
                                : item.name === "Neutral"
                                  ? CHART_COLORS.neutral
                                  : CHART_COLORS.negative,
                          }}
                        />
                        {item.name}
                      </span>
                      <span className="font-semibold text-[#111]">{item.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section id="themes-table" className="section-card mt-10 overflow-hidden">
              <div className="border-b border-[#e5e7eb] px-6 py-5">
                <SectionHeader
                  kicker="Top Themes"
                  title={`${week.weekLabel} · ranked by mentions`}
                  subtitle="Themes mentioned in reviews collected this week"
                />
              </div>
              <div className="overflow-x-auto">
                {week.themes.length === 0 ? (
                  <p className="px-6 py-8 text-sm text-[#9ca3af]">No themed mentions found for this week.</p>
                ) : (
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e5e7eb] bg-[#f9fafb]">
                        {["#", "Theme", "Mentions", "Sentiment", "Severity"].map((col) => (
                          <th key={col} className="table-head px-6 py-3 first:pl-6">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {week.themes.map((theme) => (
                        <tr key={theme.name} className="border-b border-[#f3f4f6] last:border-0">
                          <td className="px-6 py-4 font-medium text-[#d1d5db]">
                            {String(theme.rank).padStart(2, "0")}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-[#111]">{theme.name}</p>
                            <p className="mt-0.5 text-xs text-[#9ca3af]">{theme.description}</p>
                          </td>
                          <td className="px-6 py-4 font-semibold">{formatNumber(theme.count)}</td>
                          <td className="px-6 py-4 font-semibold">
                            {theme.sentiment > 0 ? "+" : ""}
                            {theme.sentiment.toFixed(2)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={SEVERITY_TAG[theme.severity]}>
                              {theme.severity === "High" ? "HIGH" : theme.severity === "Med" ? "MED" : "LOW"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            <section id="voc" className="mt-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <SectionHeader
                  kicker="Voice of Customer"
                  title={`${week.weekLabel} reviews`}
                  subtitle={`${week.voiceOfCustomer.length} reviews from ${week.dateRange}`}
                />
                <div className="flex flex-wrap gap-2">
                  {STAR_FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStarFilter(filter)}
                      className={`filter-pill ${starFilter === filter ? "filter-pill-active" : ""}`}
                    >
                      {filter === "all" ? "All" : `${filter}★`}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm text-[#9ca3af]">
                {filteredVoices.length} of {week.voiceOfCustomer.length} reviews shown · includes 4★ and 5★
              </p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {filteredVoices.map((review) => (
                  <article key={`${review.quote}-${review.date}`} className="card p-5">
                    <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                      <span>
                        {review.store} · {review.date}
                      </span>
                      <span className="font-semibold text-[#111]">{review.rating}★</span>
                    </div>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#374151]">&ldquo;{review.quote}&rdquo;</p>
                    <span className="mt-3 inline-block rounded bg-[#f3f4f6] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-[#6b7280]">
                      {review.theme}
                    </span>
                  </article>
                ))}
              </div>
            </section>

            <section id="actions-board" className="mt-10">
              <SectionHeader
                kicker="Action Board"
                title={`${week.weekLabel} actions`}
                subtitle={week.hasPulseBrief ? "From weekly LLM pulse" : "Derived from this week's top themes"}
              />
              <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#111]">Triage</h3>
                    <span className="rounded-full bg-[#111] px-2 py-0.5 text-xs font-semibold text-white">
                      {week.actions.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {week.actions.map((action) => (
                      <article key={action.title} className="card p-4">
                        <div className="flex items-center gap-2">
                          <span className="priority-badge">{action.priority}</span>
                        </div>
                        <h4 className="mt-3 text-sm font-semibold text-[#111]">{action.title}</h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#6b7280]">{action.body}</p>
                        <p className="mt-2 text-xs text-[#9ca3af]">
                          {formatNumber(action.reviewCount)} reviews · {action.owner}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-dashed border-[#e5e7eb] bg-[#fafafa] p-4">
                  <h3 className="text-sm font-semibold text-[#9ca3af]">In Progress</h3>
                  <p className="mt-3 text-sm text-[#9ca3af]">No tracked items for this week.</p>
                </div>
                <div className="rounded-xl border border-dashed border-[#e5e7eb] bg-[#fafafa] p-4">
                  <h3 className="text-sm font-semibold text-[#9ca3af]">Shipped</h3>
                  <p className="mt-3 text-sm text-[#9ca3af]">No tracked items for this week.</p>
                </div>
              </div>
            </section>
          </>
        )}

        <footer className="mt-14 border-t border-[#e5e7eb] pt-6 text-xs text-[#9ca3af]">
          {formatNumber(data.totalReviewsInDataset)} analyzed reviews · {data.datasetRange} · Google Play Store
        </footer>
      </div>

      {briefOpen && briefDraft ? <BriefModal draft={briefDraft} onClose={() => setBriefOpen(false)} /> : null}
    </main>
  );
}
