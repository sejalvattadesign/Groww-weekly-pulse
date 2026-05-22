import type { WeekSnapshot } from "@/lib/dashboard-data";

export type WeeklyBriefDraft = {
  title: string;
  headline: string;
  topMovers: string[];
  recommendedActions: string[];
  wins: string[];
  markdown: string;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function buildWeeklyBriefDraft(week: WeekSnapshot): WeeklyBriefDraft {
  const themeLine = (theme: WeekSnapshot["pulseThemes"][number]) =>
    `${theme.name} — ${formatNumber(theme.count)} mentions this week. ${theme.description}`;

  const topMovers = week.pulseThemes.map(themeLine);

  const recommendedActions = week.actions.map(
    (action, index) =>
      `${index + 1}. ${action.priority} — ${action.title} (${action.owner}) · ${formatNumber(action.reviewCount)} reviews`,
  );

  const positiveThemes = week.themes.filter((theme) => theme.sentiment > 0).slice(0, 2);
  const wins =
    positiveThemes.length > 0
      ? positiveThemes.map(
          (theme) =>
            `${theme.name} — ${formatNumber(theme.count)} mentions with relatively positive sentiment (${theme.sentiment > 0 ? "+" : ""}${theme.sentiment.toFixed(2)}).`,
        )
      : week.quotes
          .filter((quote) => quote.rating >= 4)
          .slice(0, 2)
          .map((quote) => `Positive signal on ${quote.theme.toLowerCase()}: "${quote.quote.slice(0, 100)}..."`);

  const headline = week.briefHeadline;

  const markdown = [
    `## ${week.weekLabel} Review Intelligence Brief`,
    "",
    headline,
    "",
    "### Top movers",
    ...topMovers.map((line) => `- ${line}`),
    "",
    "### Recommended actions",
    ...recommendedActions.map((line) => `- ${line}`),
    "",
    "### Wins",
    ...(wins.length ? wins.map((line) => `- ${line}`) : ["- No strong positive themes surfaced this week."]),
    "",
    `_${formatNumber(week.totalReviews)} reviews · ${week.dateRange} · No PII included_`,
  ].join("\n");

  return {
    title: `Weekly Brief Draft · ${week.weekLabel}`,
    headline,
    topMovers,
    recommendedActions,
    wins,
    markdown,
  };
}
