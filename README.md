# 📈 Groww Weekly Pulse Agent

An autonomous, multi-agent AI system designed to scrape, anonymize, and analyze mobile app reviews. It automatically synthesizes thousands of weekly customer data points into a high-signal "Weekly Pulse" report, updates a beautiful Next.js dashboard, writes the report to Google Docs, and drafts an email to stakeholders using Model Context Protocol (MCP) servers.

## 🏗️ Architecture & Phases

The pipeline is structured into 5 distinct phases:

* **Phase 1: Ingestion & Scrubbing** (`src/phase1_ingestion/`)
  * Scrapes recent reviews from the Google Play Store.
  * Normalizes the data (removes emojis, translates, filters short reviews).
  * Scrubs all Personally Identifiable Information (PII) before storage.
* **Phase 2: AI Analysis** (`src/phase2_analysis/`)
  * Uses the **Groq LLaMA 3.3 70B** model to process batches of reviews.
  * Clusters them into core themes (e.g., Stocks & Trading, Performance, etc.).
  * Distills the highest signal quotes and actionable P0/P1 items.
* **Phase 3: Google Docs Publisher (MCP)** (`src/phase3_docs_mcp/`)
  * Uses an MCP server to dynamically append the generated Markdown report directly into a live Google Doc.
* **Phase 4: Gmail Notifier (MCP)** (`src/phase4_gmail_mcp/`)
  * Uses the same MCP server to draft a formatted email with a link to the Google Doc for stakeholders.
* **Phase 5: Orchestration & Dashboard** (`src/phase5_orchestration/`)
  * **Master Orchestrator**: A single Python script tying all phases together sequentially.
  * **Next.js Dashboard**: A stunning, data-dense client dashboard that visualizes the scrubbed JSON and pulse markdown.

## 🚀 Getting Started

### Prerequisites
1. Python 3.10+
2. Node.js 18+ (for the dashboard)
3. Groq API Key
4. An active Render MCP Server (for Google API integration)

### Installation
1. Clone this repository.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Install Dashboard dependencies:
   ```bash
   cd src/phase5_orchestration/next-dashboard
   npm install
   ```

### Configuration
Create a `.env` file in the root directory and add the following:
```env
GROQ_API_KEY=your_groq_api_key_here
GOOGLE_DOC_ID=your_google_doc_id_here
NOTIFICATION_EMAIL=stakeholder@example.com
```

## 📊 Viewing the Dashboard

The dashboard dynamically reads the localized outputs from Phase 1 and Phase 2. To view it:
```bash
cd src/phase5_orchestration/next-dashboard
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (or `3001` if `3000` is busy) in your browser.

---

## 🔄 How to Re-Run for a New Week

This system is fully automated. To pull the latest reviews, run the analysis, update the UI, and draft the notification, you just need to run the Master Orchestrator.

### Option 1: Manual Run (Command Line)
From the root of the repository, simply execute:
```bash
python3 src/phase5_orchestration/master_orchestrator.py
```
*What happens:*
1. It will scrape fresh reviews and merge/overwrite the anonymized dataset.
2. It will overwrite the `weekly_pulse.md`.
3. The Next.js dashboard will reflect the new week **instantly** (just refresh your browser).
4. A new section is appended to your Google Doc, and a new Email is drafted.

### Option 2: Fully Automated (GitHub Actions)
The repository includes a GitHub Actions workflow (`.github/workflows/pulse_scheduler.yml`) that is scheduled to run the Master Orchestrator **every Monday at 9:00 AM UTC**. 

To enable this:
1. Go to your GitHub Repository **Settings > Secrets and variables > Actions**.
2. Add your three `.env` variables as **Repository Secrets**:
   * `GROQ_API_KEY`
   * `GOOGLE_DOC_ID`
   * `NOTIFICATION_EMAIL`
3. That's it! Every Monday, the pipeline will run automatically. You can also trigger it manually from the "Actions" tab in GitHub by clicking **Run workflow**.
