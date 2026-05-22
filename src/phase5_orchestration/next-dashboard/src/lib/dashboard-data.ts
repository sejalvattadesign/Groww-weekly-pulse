import fs from "node:fs";
import path from "node:path";

export type Review = {
  rating: string;
  title: string;
  text: string;
  date: string;
  store: string;
};

export type WeekSnapshot = {
  weekKey: string;
  weekLabel: string;
  weekNumber: number;
  dateRange: string;
  totalReviews: number;
  negativeShare: number;
  positiveShare: number;
  neutralShare: number;
  briefHeadline: string;
  hasPulseBrief: boolean;
  sentimentSplit: Array<{ name: string; value: number; color: string; percent: number }>;
  themes: Array<{
    rank: number;
    name: string;
    count: number;
    sentiment: number;
    severity: "High" | "Med" | "Low";
    averageRating: number;
    description: string;
  }>;
  pulseThemes: Array<{
    name: string;
    description: string;
    count: number;
    severity: "High" | "Med" | "Low";
  }>;
  quotes: Array<{
    quote: string;
    rating: number;
    date: string;
    theme: string;
    store: string;
  }>;
  voiceOfCustomer: Array<{
    quote: string;
    rating: number;
    date: string;
    theme: string;
    store: string;
  }>;
  actions: Array<{
    title: string;
    body: string;
    priority: "P0" | "P1" | "P2";
    theme: string;
    reviewCount: number;
    owner: string;
    status: "triage" | "in_progress" | "shipped";
  }>;
  ratingDistribution: Array<{ stars: number; count: number }>;
};

export type WeekSelectorSlot = {
  weekKey: string | null;
  weekLabel: string;
  weekNumber: number;
  hasData: boolean;
};

export type PlatformOption = {
  id: "all" | "android" | "ios";
  label: string;
  description: string;
  available: boolean;
  reviewCount: number;
};

export type DashboardData = {
  defaultWeekKey: string | null;
  selectorWeeks: WeekSelectorSlot[];
  weeksByKey: Record<string, WeekSnapshot>;
  weeklyTrend: Array<{
    weekKey: string;
    weekLabel: string;
    reviews: number;
  }>;
  platforms: PlatformOption[];
  datasetRange: string;
  totalReviewsInDataset: number;
  primaryWeekKey: string | null;
};

const repoRoot = path.resolve(process.cwd(), "../../..");
const reviewsPath = path.join(
  repoRoot,
  "src/phase1_ingestion/anonymized_data/clean_reviews.json",
);
const pulsePath = path.join(repoRoot, "src/phase2_analysis/output/weekly_pulse.md");
const rawCsvPath = path.join(repoRoot, "src/phase1_ingestion/data/reviews.csv");

function readRawScrapeStats() {
  if (!fs.existsSync(rawCsvPath)) {
    return { count: 0, average: 0 };
  }

  const lines = fs.readFileSync(rawCsvPath, "utf8").trim().split("\n");
  let sum = 0;
  let count = 0;

  for (let index = 1; index < lines.length; index += 1) {
    const rating = Number(lines[index].split(",")[0]);
    if (!Number.isNaN(rating)) {
      sum += rating;
      count += 1;
    }
  }

  return {
    count,
    average: count ? Number((sum / count).toFixed(2)) : 0,
  };
}

const themeDefinitions = [
  {
    name: "Stocks & Trading",
    description: "Order execution, charts, portfolio state, and active trading workflows.",
    keywords: [
      "stock",
      "stocks",
      "trading",
      "trade",
      "order",
      "orders",
      "buy",
      "sell",
      "portfolio",
      "chart",
      "charts",
      "brokerage",
      "f&o",
      "intraday",
    ],
  },
  {
    name: "UI/UX",
    description: "Dashboard usability, navigation, feature discoverability, and screen flow.",
    keywords: [
      "interface",
      "ui",
      "ux",
      "dashboard",
      "feature",
      "features",
      "design",
      "screen",
      "navigation",
      "option",
    ],
  },
  {
    name: "Mutual Funds",
    description: "SIP, holdings, fund visibility, demat migration, and portfolio accuracy.",
    keywords: ["mutual fund", "mutual funds", "mf", "sip", "fund", "funds"],
  },
  {
    name: "Payments & Withdrawal",
    description: "Money movement, bank linking, withdrawals, UPI, and balance concerns.",
    keywords: ["withdraw", "withdrawal", "payment", "upi", "bank", "money", "amount", "deposit"],
  },
  {
    name: "Customer Support",
    description: "Help channels, response quality, call availability, and issue resolution.",
    keywords: [
      "support",
      "customer care",
      "customer service",
      "help",
      "helpline",
      "call",
      "agent",
      "response",
    ],
  },
  {
    name: "Fees & Charges",
    description: "Brokerage, charges, perceived pricing fairness, and fee transparency.",
    keywords: ["fee", "fees", "charge", "charges", "brokerage", "charged"],
  },
  {
    name: "Slow / Loading",
    description: "Latency, loading failures, hangs, and sluggish app behavior.",
    keywords: ["slow", "loading", "load", "lag", "hang", "stuck", "unresponsive"],
  },
  {
    name: "Crashes & Bugs",
    description: "Crashes, errors, glitches, and reliability defects.",
    keywords: ["crash", "crashes", "crashed", "bug", "bugs", "glitch", "glitches", "error"],
  },
  {
    name: "KYC & Login",
    description: "Account access, OTP, verification, KYC, and login/logout flows.",
    keywords: ["kyc", "login", "log in", "logout", "otp", "verification", "account"],
  },
];

const actionTitles = [
  "Improve order execution & portfolio flows",
  "Fix crash & responsiveness regressions",
  "Raise support response quality",
];

const ownerByTheme: Record<string, string> = {
  "Stocks & Trading": "Trading Eng",
  "App Performance": "Mobile Eng",
  "Customer Support": "Support Eng",
  "Crashes & Bugs": "Mobile Eng",
  "Slow / Loading": "Mobile Eng",
  "Payments & Withdrawal": "Payments",
  "Fees & Charges": "Product",
  "UI/UX": "Product",
  "Mutual Funds": "Product",
  "KYC & Login": "Ops",
};

function readReviews(): Review[] {
  return JSON.parse(fs.readFileSync(reviewsPath, "utf8")) as Review[];
}

function readPulse(): string {
  return fs.existsSync(pulsePath) ? fs.readFileSync(pulsePath, "utf8") : "";
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

/** ISO week key (YYYY-Www) from review date string YYYY-MM-DD */
function getISOWeekKey(dateStr: string) {
  const date = new Date(`${dateStr}T12:00:00Z`);
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const year = utc.getUTCFullYear();
  return {
    weekKey: `${year}-W${String(weekNumber).padStart(2, "0")}`,
    weekNumber,
  };
}

function formatDisplayDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(parsed);
}

function formatWeekDateRange(dates: string[]) {
  const sorted = [...dates].sort();
  const start = formatDisplayDate(sorted[0]);
  const end = formatDisplayDate(sorted.at(-1) ?? sorted[0]);
  return start === end ? start : `${start} – ${end}`;
}

function getPulseList(markdown: string, heading: string) {
  const section = markdown.match(new RegExp(`#### ${heading}\\n([\\s\\S]*?)(?=\\n#### |$)`));
  if (!section) return [];

  return section[1]
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line
        .replace(/^\d+\.\s*/, "")
        .replace(/^\*\s*/, "")
        .replace(/^"|"$/g, "")
        .replace(/\*/g, "")
        .trim(),
    );
}

function splitPulseTheme(line: string) {
  const [name, ...descriptionParts] = line.split(":");
  return {
    name: name.trim(),
    description: descriptionParts.join(":").trim(),
  };
}

function matchingTheme(text: string) {
  const lower = text.toLowerCase();
  return (
    themeDefinitions.find((theme) => theme.keywords.some((keyword) => lower.includes(keyword)))
      ?.name ?? "General Feedback"
  );
}

function themeSeverity(count: number, averageRating: number): "High" | "Med" | "Low" {
  if (averageRating <= 2.4 || count >= 80) return "High";
  if (averageRating <= 3.1 || count >= 35) return "Med";
  return "Low";
}

function sentimentScore(averageRating: number) {
  return Number(((averageRating - 3) / 2).toFixed(2));
}

function priorityFor(theme: string, index: number): "P0" | "P1" | "P2" {
  if (theme === "Stocks & Trading" || theme === "Crashes & Bugs" || theme === "App Performance") {
    return "P0";
  }
  if (index < 2) return "P1";
  return "P2";
}

function reviewToQuote(review: Review) {
  const text = review.text.trim();
  const quote = text.length > 220 ? `${text.slice(0, 217)}...` : text;
  return {
    quote,
    rating: Number(review.rating),
    date: formatDisplayDate(review.date),
    theme: matchingTheme(review.text),
    store: review.store === "play_store" ? "Play Store" : review.store,
  };
}

function buildSentimentSplit(reviews: Review[]) {
  const positive = reviews.filter((review) => Number(review.rating) >= 4).length;
  const neutral = reviews.filter((review) => Number(review.rating) === 3).length;
  const negative = reviews.filter((review) => Number(review.rating) <= 2).length;
  const total = reviews.length || 1;

  return [
    { name: "Positive", value: positive, color: "#00d09c", percent: Math.round((positive / total) * 1000) / 10 },
    { name: "Neutral", value: neutral, color: "#fbbf24", percent: Math.round((neutral / total) * 1000) / 10 },
    { name: "Negative", value: negative, color: "#f87171", percent: Math.round((negative / total) * 1000) / 10 },
  ];
}

function computeThemesForReviews(reviews: Review[]) {
  return themeDefinitions
    .map((theme) => {
      const matches = reviews.filter((review) => {
        const text = review.text.toLowerCase();
        return theme.keywords.some((keyword) => text.includes(keyword));
      });
      const averageRating = Number(average(matches.map((review) => Number(review.rating))).toFixed(2));

      return {
        ...theme,
        count: matches.length,
        averageRating,
      };
    })
    .filter((theme) => theme.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((theme, index) => ({
      rank: index + 1,
      name: theme.name,
      count: theme.count,
      sentiment: sentimentScore(theme.averageRating),
      severity: themeSeverity(theme.count, theme.averageRating),
      averageRating: theme.averageRating,
      description: theme.description,
    }));
}

function buildTopPulseThemesFromReviews(reviews: Review[]) {
  const themes = computeThemesForReviews(reviews);
  return themes.slice(0, 3).map((theme) => ({
    name: theme.name,
    description: theme.description,
    count: theme.count,
    severity: theme.severity,
  }));
}

function ratingDistributionFor(reviews: Review[]) {
  return [1, 2, 3, 4, 5].map((stars) => ({
    stars,
    count: reviews.filter((review) => Number(review.rating) === stars).length,
  }));
}

/** Pick reviews across star ratings so the UI reflects the week's actual mix */
function pickBalancedReviews(reviews: Review[], limit: number, used: Set<string>) {
  const buckets: Record<number, Review[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  for (const review of reviews) {
    const stars = Number(review.rating);
    if (used.has(review.text) || !buckets[stars]) continue;
    buckets[stars].push(review);
  }

  for (const stars of [1, 2, 3, 4, 5]) {
    buckets[stars].sort((a, b) => b.text.length - a.text.length);
  }

  const selected: Review[] = [];
  const starsWithData = [1, 2, 3, 4, 5].filter((stars) => buckets[stars].length > 0);
  let cursor = 0;

  while (selected.length < limit && starsWithData.length > 0) {
    const stars = starsWithData[cursor % starsWithData.length];
    const next = buckets[stars].shift();
    if (next) {
      selected.push(next);
      used.add(next.text);
    } else {
      starsWithData.splice(cursor % starsWithData.length, 1);
      continue;
    }
    cursor += 1;
  }

  return selected;
}

function buildQuotesFromReviews(reviews: Review[], limit = 3) {
  const used = new Set<string>();
  const targets = [
    reviews.filter((review) => Number(review.rating) <= 2),
    reviews.filter((review) => Number(review.rating) === 3),
    reviews.filter((review) => Number(review.rating) >= 4),
  ];

  const selected: Review[] = [];
  for (const pool of targets) {
    if (selected.length >= limit) break;
    const sorted = [...pool].sort((a, b) => b.text.length - a.text.length);
    const pick = sorted.find((review) => !used.has(review.text));
    if (pick) {
      used.add(pick.text);
      selected.push(pick);
    }
  }

  if (selected.length < limit) {
    selected.push(...pickBalancedReviews(reviews, limit - selected.length, used));
  }

  return selected.slice(0, limit).map(reviewToQuote);
}

function buildVoiceOfCustomer(reviews: Review[], pulseQuotes: string[] = []) {
  const used = new Set<string>();
  const selected: ReturnType<typeof reviewToQuote>[] = [];

  for (const pulseQuote of pulseQuotes) {
    const match = reviews.find((review) => review.text.includes(pulseQuote.slice(0, 48)));
    if (match && !used.has(match.text)) {
      used.add(match.text);
      selected.push(reviewToQuote(match));
    }
  }

  const balanced = pickBalancedReviews(reviews, 12, used);
  for (const review of balanced) {
    selected.push(reviewToQuote(review));
  }

  return selected.slice(0, 12);
}

function buildBriefHeadline(
  topThemes: Array<{ name: string; count: number }>,
  totalReviews: number,
  negativeShare: number,
) {
  const lead = topThemes[0]?.name ?? "product issues";
  const second = topThemes[1]?.name;
  const themePhrase = second ? `${lead}, ${second}, and related gaps` : lead;
  return `${themePhrase} dominated ${new Intl.NumberFormat("en-IN").format(totalReviews)} Play Store reviews this week. Negative share is ${negativeShare}%.`;
}

function weekKeyForNumber(weeksByKey: Record<string, WeekSnapshot>, weekNumber: number) {
  return Object.values(weeksByKey).find((week) => week.weekNumber === weekNumber)?.weekKey ?? null;
}

function buildPulseThemes(pulse: string, weekReviews: Review[], rawThemes: ReturnType<typeof computeThemesForReviews>) {
  const pulseLines = getPulseList(pulse, "Top 3 Themes");
  if (pulseLines.length === 0) {
    return buildTopPulseThemesFromReviews(weekReviews);
  }

  return pulseLines.map((line) => {
    const parsed = splitPulseTheme(line);
    const matchingThemeNames =
      parsed.name === "App Performance"
        ? ["Slow / Loading", "Crashes & Bugs"]
        : parsed.name === "Customer Support"
          ? ["Customer Support"]
          : [parsed.name];

    const weekThemeCounts = themeDefinitions
      .map((theme) => {
        const matches = weekReviews.filter((review) =>
          theme.keywords.some((keyword) => review.text.toLowerCase().includes(keyword)),
        );
        return { name: theme.name, count: matches.length, description: theme.description };
      })
      .filter((theme) => matchingThemeNames.includes(theme.name));

    const count = weekThemeCounts.reduce((sum, theme) => sum + theme.count, 0);
    const avgRating = average(
      rawThemes
        .filter((theme) => matchingThemeNames.includes(theme.name))
        .map((theme) => theme.averageRating),
    );

    return {
      ...parsed,
      count,
      severity: themeSeverity(count, avgRating || 3),
    };
  });
}

function buildActions(
  pulse: string,
  pulseThemes: WeekSnapshot["pulseThemes"],
  themes: WeekSnapshot["themes"],
  hasPulseBrief: boolean,
) {
  if (hasPulseBrief) {
    const actionBodies = getPulseList(pulse, "Actionable Ideas");
    return actionBodies.map((body, index) => {
      const theme = pulseThemes[index]?.name ?? themes[index]?.name ?? "Product Experience";
      const reviewCount = pulseThemes[index]?.count ?? themes[index]?.count ?? 0;
      return {
        title: actionTitles[index] ?? `Address ${theme}`,
        body,
        priority: priorityFor(theme, index),
        theme,
        reviewCount,
        owner: ownerByTheme[theme] ?? "Product",
        status: "triage" as const,
      };
    });
  }

  return themes.slice(0, 3).map((theme, index) => ({
    title: `Address ${theme.name.toLowerCase()} feedback`,
    body: `${theme.count} reviews this week mention ${theme.name.toLowerCase()}.`,
    priority: priorityFor(theme.name, index),
    theme: theme.name,
    reviewCount: theme.count,
    owner: ownerByTheme[theme.name] ?? "Product",
    status: "triage" as const,
  }));
}

export function getDashboardData(): DashboardData {
  const reviews = readReviews();
  const pulse = readPulse();
  const sortedDates = reviews.map((review) => review.date).sort();

  const weekBuckets = new Map<string, Review[]>();
  for (const review of reviews) {
    const { weekKey } = getISOWeekKey(review.date);
    weekBuckets.set(weekKey, [...(weekBuckets.get(weekKey) ?? []), review]);
  }

  const sortedWeekKeys = [...weekBuckets.keys()].sort();
  const latestWeekKey = sortedWeekKeys.at(-1) ?? "";

  const weeklyTrend = sortedWeekKeys.map((weekKey) => {
    const weekReviews = weekBuckets.get(weekKey) ?? [];
    const { weekNumber } = getISOWeekKey(weekReviews[0].date);
    return {
      weekKey,
      weekLabel: `Week ${weekNumber}`,
      reviews: weekReviews.length,
    };
  });

  const weeksByKey: Record<string, WeekSnapshot> = {};

  sortedWeekKeys.forEach((weekKey) => {
    const weekReviews = weekBuckets.get(weekKey) ?? [];
    const { weekNumber } = getISOWeekKey(weekReviews[0].date);
    const themes = computeThemesForReviews(weekReviews);
    const hasPulseBrief = weekKey === latestWeekKey && pulse.length > 0;
    const pulseThemes = hasPulseBrief
      ? buildPulseThemes(pulse, weekReviews, themes)
      : buildTopPulseThemesFromReviews(weekReviews);

    const pulseQuotes = hasPulseBrief ? getPulseList(pulse, "User Quotes") : [];
    const quotes = hasPulseBrief
      ? pulseQuotes.map((quote) => {
          const matchingReview = weekReviews.find((review) => review.text.includes(quote.slice(0, 48)));
          return {
            quote,
            rating: matchingReview ? Number(matchingReview.rating) : 1,
            date: matchingReview
              ? formatDisplayDate(matchingReview.date)
              : formatDisplayDate(weekReviews[0]?.date ?? sortedDates[0]),
            theme: matchingTheme(quote),
            store: "Play Store",
          };
        })
      : buildQuotesFromReviews(weekReviews, 3);

    const negative = weekReviews.filter((review) => Number(review.rating) <= 2).length;
    const positive = weekReviews.filter((review) => Number(review.rating) >= 4).length;
    const neutral = weekReviews.filter((review) => Number(review.rating) === 3).length;

    weeksByKey[weekKey] = {
      weekKey,
      weekLabel: `Week ${weekNumber}`,
      weekNumber,
      dateRange: formatWeekDateRange(weekReviews.map((review) => review.date)),
      totalReviews: weekReviews.length,
      negativeShare: Math.round((negative / weekReviews.length) * 100),
      positiveShare: Math.round((positive / weekReviews.length) * 100),
      neutralShare: Math.round((neutral / weekReviews.length) * 100),
      briefHeadline: buildBriefHeadline(pulseThemes, weekReviews.length, Math.round((negative / weekReviews.length) * 100)),
      hasPulseBrief,
      sentimentSplit: buildSentimentSplit(weekReviews),
      themes,
      pulseThemes,
      quotes,
      voiceOfCustomer: buildVoiceOfCustomer(weekReviews, pulseQuotes),
      actions: buildActions(pulse, pulseThemes, themes, hasPulseBrief),
      ratingDistribution: ratingDistributionFor(weekReviews),
    };
  });

  const latestWeekNumber = latestWeekKey ? weeksByKey[latestWeekKey].weekNumber : 0;
  const selectorWeeks: WeekSelectorSlot[] = [0, 1, 2].map((offset) => {
    const weekNumber = latestWeekNumber + 1 - offset;
    const weekKey = weekKeyForNumber(weeksByKey, weekNumber);
    return {
      weekKey,
      weekLabel: `Week ${weekNumber}`,
      weekNumber,
      hasData: Boolean(weekKey),
    };
  });

  const androidCount = reviews.filter((review) => review.store === "play_store").length;

  return {
    defaultWeekKey: latestWeekKey || null,
    primaryWeekKey: latestWeekKey || null,
    selectorWeeks,
    weeksByKey,
    weeklyTrend,
    platforms: [
      {
        id: "all",
        label: "All",
        description: "Combined view (Android Play Store data only today)",
        available: androidCount > 0,
        reviewCount: androidCount,
      },
      {
        id: "android",
        label: "Android",
        description: "Google Play Store reviews",
        available: androidCount > 0,
        reviewCount: androidCount,
      },
      {
        id: "ios",
        label: "iOS",
        description: "App Store reviews (not collected yet)",
        available: false,
        reviewCount: 0,
      },
    ],
    datasetRange: `${sortedDates[0]} to ${sortedDates.at(-1)}`,
    totalReviewsInDataset: reviews.length,
  };
}
