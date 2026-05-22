# Dashboard Feature Mapping: Lovable vs. Our Backend

## Your Lovable Dashboard Sections
Your Lovable app at `growth-view-lab.lovable.app` has these sections:

| # | Lovable Section | What It Shows |
|---|----------------|---------------|
| 1 | **Hero headline** | "Rating slipped 4.40 → 4.32" + one-line narrative |
| 2 | **Top Themes** | Ranked list with mention count, WoW delta, severity tag |
| 3 | **Voice of Customer** | 12 verbatim quotes with ★ rating, platform, theme tag |
| 4 | **Competitive Landscape** | Groww vs Zerodha/Upstox/Angel One ratings |
| 5 | **Action Board** | P0/P1 items linked to review evidence + owner team |

---

## What Our Backend Actually Has

| Data Point | Source File | Available? | Details |
|-----------|------------|-----------|---------|
| **1,864 clean reviews** | `clean_reviews.json` | ✅ | Fields: `rating`, `title`, `text`, `date`, `store` |
| **Date range** | reviews | ✅ | Feb 27 → May 9, 2026 (~10 weeks) |
| **Rating distribution** | reviews | ✅ | 1★: 708, 2★: 95, 3★: 128, 4★: 171, 5★: 762 |
| **Average rating** | reviews | ✅ | 3.1 overall |
| **Monthly avg rating** | reviews | ✅ | Feb: 3.06, Mar: 3.24, Apr: 3.0, **May: 2.6** (declining!) |
| **Monthly volume** | reviews | ✅ | Feb: 51, Mar: 983, Apr: 689, May: 141 |
| **Theme counts** | keyword analysis | ✅ | Stocks: 498, UI/UX: 410, Fees: 230, MF: 195, Support: 184, Slow: 140, Crashes: 112, Orders: 112, Withdrawal: 67, KYC: 17 |
| **Sentiment split** | rating-based | ✅ | Positive (4-5★): 933, Neutral (3★): 128, Negative (1-2★): 803 |
| **Top 3 Themes (LLM)** | `weekly_pulse.md` | ✅ | Stocks & Trading, App Performance, Customer Support |
| **3 User Quotes (LLM)** | `weekly_pulse.md` | ✅ | Curated verbatim quotes |
| **3 Action Ideas (LLM)** | `weekly_pulse.md` | ✅ | Concrete next steps |
| **MCP delivery log** | `notification_log.json` | ✅ | Timestamp, email, draft_id, status |
| **Platform field** | reviews | ✅ | All are `play_store` (single source) |
| **Competitor data** | — | ❌ | Not collected |
| **App version** | — | ❌ | Not in review fields |
| **WoW delta per theme** | — | ❌ | Calculable from dates but not pre-computed |

---

## Recommendation: What to Keep in Our Dashboard

### ✅ CAN power with real data (keep these)

| Feature | Maps To | Notes |
|---------|---------|-------|
| **Hero stat: Avg Rating + trend** | Monthly avg shows 3.24→3.0→2.6 | Real declining trend — very compelling |
| **Hero stat: Total reviews + volume** | 1,864 total, monthly breakdown | Show volume bar chart |
| **Hero stat: Sentiment split** | 933 positive / 803 negative | Donut or pill chart |
| **Top Themes (ranked)** | 10 themes with real mention counts | Use our keyword analysis, show as sorted bars |
| **Voice of Customer** | 3 LLM-curated quotes + can pull more from raw reviews | Filter by rating/theme from `clean_reviews.json` |
| **Action Board** | 3 LLM-generated action items | Show with priority tags |
| **Monthly Sentiment Trend** | Feb→May avg rating data | Area chart showing the decline |
| **MCP Pipeline Status** | `notification_log.json` | Show last run timestamp + delivery status |

### ❌ CANNOT power (drop or mock these)

| Feature | Why |
|---------|-----|
| **Competitive Landscape** | We only scraped Groww reviews, no competitor data |
| **App Version cohort** | Not captured in review fields |
| **Platform breakdown** | All reviews are `play_store` only |
| **WoW % change per theme** | Would need weekly bucketing — calculable but adds complexity |

---

## Proposed Final Dashboard Layout

```
┌─────────────────────────────────────────────────────────┐
│  SIDEBAR                │  MAIN CONTENT                 │
│                         │                               │
│  📊 Overview            │  [Hero Cards Row]             │
│  🏷️ Top Themes          │  Avg Rating  │ Total │ Sent.  │
│  💬 Voice of Customer   │  2.6 (↓0.4)  │ 1,864 │ 53%neg │
│  🎯 Action Board        │                               │
│  ⚙️ Pipeline Status     │  [Sentiment Over Time Chart]  │
│                         │  Feb ──── Mar ──── Apr ── May │
│                         │                               │
│  ─────────────────      │  [Theme Distribution Bars]    │
│  ✅ MCP Pipeline Active │  Stocks ██████████ 498        │
│                         │  UI/UX  ████████   410        │
│                         │  Fees   █████      230        │
└─────────────────────────┴───────────────────────────────┘
```

> [!IMPORTANT]
> The **declining sentiment trend** (3.24 → 3.0 → 2.6) is the most powerful story our data tells. This should be the hero of the dashboard, not just a stat card.
