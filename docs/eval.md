# Phase Evaluation & Exit Criteria: Groww Weekly Pulse

## Phase 1: Review Ingestion
- **Exit Criteria**:
  - Successfully imports 8-12 weeks of data exclusively from **Google Play Store and Apple App Store** public exports.
  - **100% PII Removal**: Zero usernames or emails found in the processed dataset.
- **Testing**:
  - Run a regex-based PII scanner on the ingested JSON/CSV.

## Phase 2: Analysis & Summarization [COMPLETE]
- **Exit Criteria**:
  - Reviews are clustered into no more than 5 themes. (Verified: 10 batches merged to 5)
  - The "Pulse" highlights exactly 3 themes. (Verified)
  - The final note is **≤250 words**. (Verified: 195 words)
  - Includes 3 verbatim user quotes and 3 action ideas. (Verified)
- **Testing**:
  - Generated pulse matches constraints perfectly.

## Phase 3: Google Docs (MCP)
- **Exit Criteria**:
  - Agent calls `create_document` or `update_document` via MCP successfully.
  - Formatting in the Doc is consistent (headings for themes, bullets for quotes).
- **Testing**:
  - Verify document exists in Google Drive after agent execution.

## Phase 4: Gmail (MCP)
- **Exit Criteria**:
  - Agent calls `create_draft` via MCP successfully.
  - Draft recipient is correctly set (self or alias).
  - Draft body contains the pulse or a direct link to the Doc.
- **Testing**:
  - Check the "Drafts" folder in Gmail for the generated message.

## Phase 5: Full Orchestration
- **Exit Criteria**:
  - End-to-end execution (Pull -> Analyze -> Doc -> Email) takes < 2 minutes.
  - No manual API credentials (OAuth client IDs) are handled in the application code.
- **Testing**:
  - "Blind Test": Provide a new set of raw reviews and verify the agent delivers a perfect pulse without intervention.
