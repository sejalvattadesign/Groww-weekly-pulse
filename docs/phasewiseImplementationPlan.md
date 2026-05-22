# Phase-wise Implementation Plan: Groww Weekly Pulse

## Phase 1: Review Ingestion & Privacy Guardrails (Weeks 1-2)
**Objective**: Build a robust, anonymized data pipeline for Groww feedback.
- **Task 1.1: Dynamic Play Store Scraper**:
  - Implement a Python-based scraper using `google-play-scraper`.
  - Automate the download of 1000+ recent reviews (8-12 weeks) for `com.nextbillion.groww`.
- **Task 1.2: PII Scrubber & Normalization Engine**:
  - Implement regex-based PII filtering (Emails, Phone, IDs).
  - **Normalization Logic**: Filter reviews to keep only English text, remove those with emojis, and enforce a minimum length of **6 words**.
  - Create a "Masking" utility to replace PII with anonymous tokens (e.g., `[Groww User]`).
- **Task 1.3: Compliance Audit**:
  - Run the scrubber against a 1000-review test batch to verify zero PII leakage.
- **Deliverable**: Anonymized Review Store ready for LLM consumption.

## Phase 2: AI Analysis & Pulse Distillation (Weeks 3-4)
**Objective**: Generate the Weekly Pulse using **Groq** (`llama-3.3-70b-versatile`) while staying within free-tier rate limits.

> **Rate Limits**: 30 req/min · 1K req/day · 12K tokens/min · 100K tokens/day

- **Task 2.1: Groq SDK Setup**:
  - Install `groq` Python SDK, configure API key via `.env`.
  - Implement a **rate limiter** with 3-second delays between calls to stay under 12K tokens/min.
- **Task 2.2: Batched Theme Clustering (10 Groq Calls)**:
  - Randomly sample 1,000 reviews from the 1,864 available in Phase 1.
  - Split the 1,000 reviews into **10 batches of 100**.
  - For each batch, send a single Groq call to extract themes.
  - Each call: ~4,500 input tokens + ~800 output tokens = ~5,300 tokens.
- **Task 2.3: Theme Consolidation (1 Groq Call)**:
  - Merge the 10 batch outputs into exactly **5 master themes**.
  - Themes tailored to Groww: *Stocks & Trading, App Performance, Payments, Fees, Customer Support*.
  - Call: ~10,000 input + ~1,000 output = ~11,000 tokens.
- **Task 2.4: Pulse Generation (1 Groq Call)**:
  - Generate the final Weekly Pulse with **Top 3 Themes**, **3 verbatim quotes**, and **3 action ideas**.
  - Enforce the **≤250 word** constraint in the prompt.
  - Call: ~4,500 input + ~1,000 output = ~5,500 tokens.
- **Total Budget**: ~12 Groq calls, ~70K tokens — within daily limits (1K reqs / 100K tokens).
- **Deliverable**: CLI tool that prints a perfect "Weekly Pulse" meeting all formatting rules.

## Phase 3: MCP Infrastructure - Google Docs (Weeks 5-6)
**Objective**: Establishing the first delivery channel via MCP.
- **Task 3.1: Environment Setup**:
  - Configure the MCP host environment (e.g., Cursor, Claude Desktop, or a custom host).
  - Register the **Google Docs MCP Server**.
- **Task 3.2: Tool Integration**:
  - Implement the `create_document` tool call within the Agent Orchestrator.
  - Map the "Weekly Pulse" Markdown output to Google Docs styling (Headings, Bullets).
- **Task 3.3: Integration Testing**:
  - Verify document creation and formatting via the MCP bridge without manual API calls.
- **Deliverable**: Agent that can persist a generated Pulse to a Google Doc.

## Phase 4: MCP Infrastructure - Gmail (Weeks 7-8)
**Objective**: Automating stakeholder notifications via MCP.
- **Task 4.1: Gmail Server Registration**:
  - Connect the **Gmail MCP Server** to the host environment.
- **Task 4.2: Draft Workflow Implementation**:
  - Develop the `create_draft` tool calling logic.
  - Ensure the draft body includes the pulse content and a clickable link to the Google Doc created in Phase 3.
- **Task 4.3: End-to-End Notification Test**:
  - Verify the draft appears in the user's "Drafts" folder with correct formatting and recipients.
- **Deliverable**: Agent that notifies the user once the Pulse is ready.

## Phase 5: Production Orchestration & UX (Weeks 9-10)
**Objective**: Finalizing the automated loop and polishing the experience.
- **Task 5.1: Master Orchestrator**:
  - Wrap all phases into a single executable command or cron-job ready script.
- **Task 5.2: UI/CLI Polish**:
  - Implement real-time status updates (e.g., "Scrubbing PII...", "Clustering Themes...", "Generating Draft...").
  - Create a dashboard view for tracking historical pulses.
- **Task 5.3: Final Quality Assurance**:
  - "Blind Test" with 12 weeks of fresh data.
  - Performance audit: Target < 60 seconds for total end-to-end execution.
- **Task 5.4: GitHub Actions Scheduler**:
  - Create a `.github/workflows/pulse_scheduler.yml` file.
  - Configure a cron trigger (`0 9 * * 1`) to run the master orchestrator every Monday at 9:00 AM.
  - Ensure secrets (GROQ_API_KEY, GOOGLE_DOC_ID, NOTIFICATION_EMAIL) are configured in GitHub Actions.
- **Deliverable**: Production-ready **Groww Weekly Pulse Agent** running automatically every Monday.
