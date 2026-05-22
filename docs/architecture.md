# System Architecture: Groww Weekly Pulse Agent

## 1. System Philosophy
The Groww Weekly Pulse Agent is built on three core pillars:
1. **Intelligence Isolation**: The LLM handles only reasoning and text processing; it has no direct knowledge of API keys or REST endpoints.
2. **Standardized Tooling (MCP)**: All side effects (creating docs, sending emails) are handled via the Model Context Protocol, ensuring a consistent interface regardless of the underlying service.
3. **Privacy by Design**: PII is scrubbed at the ingestion layer, ensuring the LLM never sees sensitive user data.

## 2. High-Level Architecture
```mermaid
graph TD
    User([User/Stakeholder]) <--> UI[Agent Interface/CLI]
    UI <--> AgentCore[Agent Orchestrator / Groq LLM]
    
    subgraph "Privacy & Ingestion"
        PlayStore[Google Play Store] --> Scraper[Dynamic Play Store Scraper]
        Scraper --> Ingestor[Review Ingestor]
        Ingestor --> Normalizer[Normalization Engine: 6+ words, English, No Emojis]
        Normalizer --> Scrubber[PII Regex Scrubber]
        Scrubber --> CleanStore[(Anonymized Review Store)]
    end
    
    subgraph "Reasoning Loop (Groww-Specific)"
        AgentCore --> |1. Analyze| Clusterer[Theme Clusterer: Max 5 themes]
        Clusterer --> |2. Rank| Ranker[Theme Ranker: Top 3 selection]
        Ranker --> |3. Summarize| Pulsar[Pulse Generator: <250 words]
    end
    
    subgraph "MCP Ecosystem"
        AgentCore <--> MCPClient[MCP Client]
        MCPClient <--> DocsServer[Google Docs MCP Server]
        MCPClient <--> GmailServer[Gmail MCP Server]
        
        DocsServer --- DocsAPI[Google Docs API]
        GmailServer --- GmailAPI[Google Gmail API]
    end
```

## 3. Data Schemas

### 3.1 Raw Review Schema
```json
{
  "rating": "integer (1-5)",
  "title": "string",
  "text": "string",
  "date": "ISO8601",
  "store": "enum [play_store, app_store]"
}
```

### 3.2 Weekly Pulse Schema (The Deliverable)
```json
{
  "week_range": "string",
  "themes": [
    {
      "name": "string (e.g., KYC, Payments)",
      "volume": "percentage",
      "sentiment": "enum [positive, negative, neutral]"
    }
  ],
  "top_3_themes": ["string"],
  "quotes": ["string"],
  "action_ideas": ["string"],
  "word_count": "integer (≤250)"
}
```

## 4. Component Details

### 4.1 PII Scrubber
- **Logic**: Uses a multi-stage regex engine to strip:
  - Emails: `[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}`
  - Usernames: Custom patterns for common mobile store naming conventions.
  - Device IDs: Hex/UUID strings.
- **Anonymization**: Replaces usernames with generic labels like `[Groww User]`.

### 4.2 LLM Provider: Groq
- **Provider**: [Groq](https://groq.com/) — Ultra-low-latency inference for LLMs.
- **Model**: `llama-3.3-70b-versatile`
- **Why Groq**: Groq's LPU inference engine delivers sub-second response times, ideal for batch processing reviews.

#### Rate Limits (Free Tier)
| Limit | Value |
|---|---|
| Requests per minute | 30 |
| Requests per day | 1,000 |
| Tokens per minute | 12,000 |
| Tokens per day | 100,000 |

#### Token Budget for Weekly Pulse (~12 Groq Calls)
| Call | Purpose | Est. Input Tokens | Est. Output Tokens |
|------|---------|-------------------|--------------------|
| 1-10 | Cluster 10 Batches (100 reviews each) | ~45,000 (total) | ~8,000 (total) |
| 11 | Consolidate themes (merge 10 batch results → 5 themes) | ~10,000 | ~1,000 |
| 12 | Generate Weekly Pulse (top 3 themes, quotes, actions) | ~4,500 | ~1,000 |
| **Total** | | **~59,500** | **~10,000** |

> **~70K tokens/run — within the 100K daily cap. 12 calls/run — well within the 1K daily cap.**

### 4.3 Theme Clusterer (Groq LLM — Batched Strategy)
- **Strategy**: Three-pass batched prompting via Groq API to stay within rate limits.
  - **Pass 1 (10 calls)**: Randomly sample 1,000 reviews from the Phase 1 output. Split into 10 batches of 100. Each call extracts themes from its batch. A 3-second delay is added between calls to respect the 12K tokens/minute limit.
  - **Pass 2 (1 call)**: Consolidate the 10 batch outputs into exactly 5 master themes.
  - **Pass 3 (1 call)**: Generate the final Weekly Pulse — top 3 themes, 3 verbatim quotes, 3 action ideas (≤250 words).

### 4.4 MCP Tool Mapping
The Agent Orchestrator utilizes the following tools via the MCP Client:
- **Docs Server**:
  - `create_document(title, content)`: Creates the weekly note.
  - `append_text(doc_id, text)`: Updates existing logs.
- **Gmail Server**:
  - `create_draft(to, subject, body)`: Generates the notification email.

## 5. Security & Error Handling
- **Isolation**: Each MCP server runs in its own process.
- **Credential Proxy**: The MCP environment handles token refreshes; the Agent only sees the `mcp://` interface.
- **Retry Logic**: Exponential backoff for MCP tool calls to handle transient network issues or Google API rate limits.
