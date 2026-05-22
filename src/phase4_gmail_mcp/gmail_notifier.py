"""
Phase 4: MCP Infrastructure - Gmail Notifier
=====================================================
Reads the Weekly Pulse from Phase 2 output, constructs an email draft
with a link to the Google Doc (Phase 3), and creates the draft
via the deployed MCP server at:
  https://mcp-server-8gqk.onrender.com/create_email_draft

Endpoint contract:
  POST /create_email_draft
  Body: { "to": str, "subject": str, "body": str }
"""

import os
import sys
import json
import requests
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# ─────────────────────────────────────────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────────────────────────────────────────

MCP_SERVER_URL = "https://mcp-server-8gqk.onrender.com"
CREATE_DRAFT_ENDPOINT = f"{MCP_SERVER_URL}/create_email_draft"

# Resolve paths relative to this file
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PULSE_MD_PATH = os.path.join(_BASE_DIR, "phase2_analysis", "output", "weekly_pulse.md")
OUTPUT_LOG_PATH = os.path.join(_BASE_DIR, "phase4_gmail_mcp", "output", "notification_log.json")

# ─────────────────────────────────────────────────────────────────────────────
# MCP TOOL CALL: create_email_draft
# ─────────────────────────────────────────────────────────────────────────────

def call_create_email_draft(to_email: str, subject: str, body: str) -> dict:
    """
    Sends the formatted email draft to the MCP server's /create_email_draft endpoint.
    Returns the server's JSON response.
    """
    payload = {
        "to": to_email,
        "subject": subject,
        "body": body
    }

    print(f"\n[MCP] → POST {CREATE_DRAFT_ENDPOINT}")
    print(f"[MCP]   to      : {to_email}")
    print(f"[MCP]   subject : {subject}")
    print(f"[MCP]   body    : {len(body)} chars\n")

    try:
        response = requests.post(
            CREATE_DRAFT_ENDPOINT,
            json=payload,
            timeout=60
        )
        response.raise_for_status()
        return response.json()

    except requests.exceptions.ConnectionError:
        raise RuntimeError(
            f"Cannot reach MCP server at {MCP_SERVER_URL}. "
            "Check your internet connection or server status."
        )
    except requests.exceptions.Timeout:
        raise RuntimeError(
            "MCP server timed out. The server may be starting up (Render cold start). "
            "Please try again in 30 seconds."
        )
    except requests.exceptions.HTTPError as e:
        raise RuntimeError(
            f"MCP server returned an error: {e.response.status_code} – {e.response.text}"
        )


# ─────────────────────────────────────────────────────────────────────────────
# FORMAT EMAIL BODY
# ─────────────────────────────────────────────────────────────────────────────

def format_email_body(doc_id: str, pulse_content: str) -> str:
    """
    Constructs the body of the email draft, including the Google Doc link
    and the text of the weekly pulse.
    """
    doc_link = f"https://docs.google.com/document/d/{doc_id}/edit"
    
    body = (
        "Hello Team,\n\n"
        "The latest Groww Weekly Pulse report has been generated.\n\n"
        f"📄 View the full report in Google Docs: {doc_link}\n\n"
        "Summary:\n"
        "------------------------------------------------------------\n"
        f"{pulse_content}\n"
        "------------------------------------------------------------\n\n"
        "Best,\n"
        "Groww Pulse Agent"
    )
    return body

# ─────────────────────────────────────────────────────────────────────────────
# SAVE PUBLISH LOG
# ─────────────────────────────────────────────────────────────────────────────

def save_log(to_email: str, subject: str, server_response: dict):
    """Saves a JSON log of the notification event for auditing."""
    os.makedirs(os.path.dirname(OUTPUT_LOG_PATH), exist_ok=True)

    log_entry = {
        "timestamp": datetime.now().isoformat(),
        "to": to_email,
        "subject": subject,
        "mcp_endpoint": CREATE_DRAFT_ENDPOINT,
        "server_response": server_response,
        "status": "success"
    }

    existing_logs = []
    if os.path.exists(OUTPUT_LOG_PATH):
        try:
            with open(OUTPUT_LOG_PATH, "r") as f:
                existing_logs = json.load(f)
        except json.JSONDecodeError:
            existing_logs = []

    existing_logs.append(log_entry)

    with open(OUTPUT_LOG_PATH, "w") as f:
        json.dump(existing_logs, f, indent=2)

    print(f"[Log] Notification log saved → {OUTPUT_LOG_PATH}")

# ─────────────────────────────────────────────────────────────────────────────
# MAIN ORCHESTRATOR
# ─────────────────────────────────────────────────────────────────────────────

class GmailNotifier:
    """
    Phase 4 Agent: Drafts an email with the Weekly Pulse and Google Doc link.
    """
    
    def __init__(self):
        self.doc_id = os.environ.get("GOOGLE_DOC_ID")
        self.notification_email = os.environ.get("NOTIFICATION_EMAIL")

        if not self.doc_id:
            raise ValueError("GOOGLE_DOC_ID is missing in .env file.")
        
        if not self.notification_email:
            raise ValueError(
                "NOTIFICATION_EMAIL is missing in .env file.\n"
                "Please add NOTIFICATION_EMAIL=your_email@example.com to .env"
            )

    def run(self):
        print("=" * 60)
        print("  Phase 4: MCP Infrastructure – Gmail Notifier")
        print("=" * 60)

        # ── Step 1: Load Pulse ────────────────────────────────────────────
        print(f"\n[Step 1/3] Loading Weekly Pulse from Phase 2 output...")
        if not os.path.exists(PULSE_MD_PATH):
            raise FileNotFoundError(
                f"Weekly Pulse not found at: {PULSE_MD_PATH}\n"
                "Run Phase 2 (analyzer.py) first to generate the pulse."
            )

        with open(PULSE_MD_PATH, "r", encoding="utf-8") as f:
            pulse_markdown = f.read()

        print(f"           Loaded {len(pulse_markdown)} chars from weekly_pulse.md ✅")

        # ── Step 2: Format Email ──────────────────────────────────────────
        print("\n[Step 2/3] Formatting email draft...")
        now = datetime.now().strftime("%Y-%m-%d")
        subject = f"Groww Weekly Pulse Report - {now}"
        body = format_email_body(self.doc_id, pulse_markdown)
        
        print(f"           Subject: {subject}")
        print(f"           Body length: {len(body)} chars ✅")

        # ── Step 3: MCP Tool Call → create_email_draft ────────────────────
        print(f"\n[Step 3/3] Requesting MCP server to create Gmail draft...")
        server_response = call_create_email_draft(self.notification_email, subject, body)

        print(f"\n[MCP] Response: {json.dumps(server_response, indent=2)}")

        # ── Save Audit Log ─────────────────────────────────────────────────
        save_log(self.notification_email, subject, server_response)

        print("\n" + "=" * 60)
        print("  ✅ Phase 4 Complete: Gmail draft created successfully!")
        print(f"  📧 Draft created for: {self.notification_email}")
        print("=" * 60 + "\n")

        return server_response

if __name__ == "__main__":
    try:
        notifier = GmailNotifier()
        notifier.run()
    except (FileNotFoundError, ValueError, RuntimeError) as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)
