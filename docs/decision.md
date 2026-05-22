# Technical & Business Decisions: Groww Weekly Pulse

## [2026-05-10] - Target Product: Groww
- **Status**: Accepted
- **Decision**: Focus the agent's logic on the Groww investment platform.
- **Rationale**: Groww has a high volume of mobile store feedback (Play Store/App Store) making it an ideal candidate for automated pulse generation. Themes will be tailored to FinTech (e.g., KYC, Stocks, MF, Payments).

## [2026-05-10] - MCP-First Integration Pattern
- **Status**: Accepted
- **Decision**: Strictly use MCP servers for Google Docs and Gmail.
- **Rationale**: 
  - To avoid manual OAuth/REST plumbing.
  - To align with the modular, tool-calling pattern of modern AI applications.
  - To ensure consistency across the development environment.

## [2026-05-10] - Analytical Constraints
- **Status**: Accepted
- **Decision**: Hard limit of 5 themes per cluster and 250 words per report.
- **Rationale**: Stakeholders (Leadership, Product) require brevity. A "Weekly Pulse" loses value if it exceeds one page or becomes too complex to scan in minutes.

## [2026-05-10] - Privacy & Compliance
- **Status**: Accepted
- **Decision**: Use only public review exports from the Google Play Store (covering 8-12 weeks); strip all PII.
- **Rationale**: To ensure the project is legally compliant and focused on the highest volume feedback channel while protecting user identity.

## [2026-05-10] - PII Scrubbing: Regex-First Approach
- **Status**: Accepted
- **Decision**: Use a multi-stage regex engine for PII removal rather than heavy NLP models.
- **Rationale**: 
  - **Performance**: Regex is significantly faster for large batches of reviews.
  - **Reliability**: Known patterns (emails, IDs) are more reliably caught by regex in structured mobile-store text.
  - **Complexity**: Keeps the Phase 1 implementation lightweight.

## [2026-05-10] - Theme Distillation: Two-Pass Prompting
- **Status**: Accepted
- **Decision**: Implement a two-pass LLM prompting strategy for theme clustering.
- **Rationale**: Single-pass clustering often exceeds the "Max 5" theme constraint. Pass 1 will identify all raw topics, and Pass 2 will intelligently consolidate them into Groww-specific categories.

## [2026-05-10] - Orchestration UX: Tool-Process Visibility
- **Status**: Accepted
- **Decision**: The UI/CLI must display the internal "Thought Process" and MCP tool calls in real-time.
- **Rationale**: To build trust with stakeholders (Leadership/Support) by showing exactly how the AI moved from "Raw Reviews" to "Draft Email."

## [2026-05-10] - Document Delivery: Create vs. Overwrite
- **Status**: Accepted
- **Decision**: The agent will create a *new* document for each Weekly Pulse rather than overwriting a single master file.
- **Rationale**: Provides a historical record of "Pulses" that can be audited and compared over time.

## [2026-05-10] - LLM Model: Groq `llama-3.3-70b-versatile`
- **Status**: Accepted
- **Decision**: Use `llama-3.3-70b-versatile` on Groq's free tier as the sole LLM for theme clustering and pulse generation.
- **Rationale**: 70B parameter model provides high-quality reasoning at zero cost. Groq's LPU delivers sub-second inference, making batch processing feasible within rate windows.

## [2026-05-10] - Batched Call Strategy (Rate-Limit-Aware)
- **Status**: Accepted
- **Decision**: Process exactly 1,000 reviews in ~12 Groq API calls using a 10-batch clustering approach with 3-second delays between calls.
- **Rationale**: 
  - We have 1,864 normalized reviews covering 10 weeks. Randomly sampling 1,000 ensures high statistical significance while preventing token bloat.
  - Free-tier limits are 30 req/min, 12K tokens/min, 100K tokens/day.
  - Each batch of 100 reviews uses ~5,300 tokens per call.
  - Total run: ~70K tokens across 12 calls — safely under the 100K/day limit.
  - This avoids throttling while maximizing the quality of theme extraction.
