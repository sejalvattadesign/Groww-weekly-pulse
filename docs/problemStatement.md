# Problem Statement: Groww Weekly Pulse Agent

## 1. Vision
To transform raw, fragmented user feedback from the Play Store and App Store into actionable insights for the **Groww** product and leadership teams. The goal is to deliver a high-signal "Weekly Pulse" that highlights what users care about most, what they actually said, and what the next steps should be—all delivered through a seamless, automated workflow.

## 2. The Challenge
For a high-growth platform like Groww, monitoring thousands of mobile store reviews is a massive manual effort. Information is scattered, and the "signal" (recurring bugs, feature requests) is often drowned out by the "noise." 

Manually extracting this data and formatting it for stakeholders is inefficient and delays critical decision-making for Product, Growth, and Support teams.

## 3. The Solution: MCP-Driven Intelligence
The **Groww Weekly Pulse Agent** will automate the entire feedback lifecycle using the **Model Context Protocol (MCP)**. By leveraging MCP servers for Google Docs and Gmail, the agent avoids the complexity of manual OAuth/REST wiring and ensures a consistent, tool-first integration pattern.

### The "Done" State:
1. **Aggregate**: Pull recent reviews (last 8–12 weeks) from public exports.
2. **Analyze**: Cluster reviews into max 5 themes (e.g., Onboarding, KYC, Payments, etc.).
3. **Summarize**: Distill findings into a one-page "Weekly Pulse" note (<250 words).
4. **Deliver**:
   - Create/Update a **Google Doc** with the written pulse.
   - Create a **Gmail Draft** containing the pulse (or a pointer to it) for immediate sharing.

## 4. Deliverables: The Weekly Pulse
Each automated report must contain:
- **Top 3 Themes**: The most discussed topics from the feedback cluster.
- **3 Real User Quotes**: Verbatim snippets from reviews (anonymous).
- **3 Action Ideas**: Concrete, grounded next steps for the product team.

## 5. Audience & Value
- **Product / Growth**: Prioritize fixes based on real user signals.
- **Support**: Align messaging with actual user pain points.
- **Leadership**: A quick health check without drowning in raw data.

## 6. Key Constraints
- **Data Integrity**: Use **public review exports only from the Google Play Store** (minimum 8-12 weeks of data). No other sources or unauthorized scraping is permitted.
- **Analytical Depth**: Maximum **5 themes** for clustering; highlight **top 3** in the pulse.
- **Brevity**: The note must be scannable and **≤250 words**.
- **Privacy & Anonymity**: Strictly **no PII** (usernames, emails, device IDs). All quotes must be anonymized.
- **Integration**: **MCP-First**. No bespoke OAuth or manual REST client code for Google Docs or Gmail.
