import os
import sys
import subprocess
from dotenv import load_dotenv

def run_phase(command, phase_name):
    print(f"\n{'='*80}")
    print(f"🚀 Starting {phase_name}")
    print(f"{'='*80}")
    
    try:
        # Run the command and stream output
        result = subprocess.run(
            command,
            check=True,
            text=True
        )
        print(f"\n✅ {phase_name} completed successfully.")
        return True
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Error in {phase_name}: Process exited with code {e.returncode}")
        return False
    except Exception as e:
        print(f"\n❌ Unexpected error in {phase_name}: {e}")
        return False

def main():
    print("🌟 Starting Groww Weekly Pulse Master Orchestrator 🌟")
    
    # Ensure environment variables are loaded
    load_dotenv()
    
    # Check for required environment variables
    doc_id = os.environ.get("GOOGLE_DOC_ID")
    if not doc_id:
        print("❌ Error: GOOGLE_DOC_ID is missing from the environment variables.")
        print("Please set it in your .env file or GitHub Actions secrets.")
        sys.exit(1)
        
    groq_api_key = os.environ.get("GROQ_API_KEY")
    if not groq_api_key:
        print("❌ Error: GROQ_API_KEY is missing from the environment variables.")
        sys.exit(1)
        
    notification_email = os.environ.get("NOTIFICATION_EMAIL")
    if not notification_email:
        print("❌ Error: NOTIFICATION_EMAIL is missing from the environment variables.")
        sys.exit(1)

    # Get absolute paths to ensure it works from any working directory
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    # Phase 1a: Scraper
    p1_scraper = os.path.join(base_dir, "phase1_ingestion", "scraper.py")
    if not run_phase([sys.executable, p1_scraper], "Phase 1a: Scraping Reviews"):
        sys.exit(1)

    # Phase 1b: Ingestor & Scrubber
    p1_script = os.path.join(base_dir, "phase1_ingestion", "ingestor.py")
    if not run_phase([sys.executable, p1_script], "Phase 1b: Ingestion & Scrubbing"):
        sys.exit(1)
        
    # Phase 2
    p2_script = os.path.join(base_dir, "phase2_analysis", "analyzer.py")
    if not run_phase([sys.executable, p2_script], "Phase 2: LLM Analysis & Pulse Generation"):
        sys.exit(1)
        
    # Phase 3
    p3_script = os.path.join(base_dir, "phase3_docs_mcp", "docs_publisher.py")
    if not run_phase([sys.executable, p3_script, doc_id], "Phase 3: Google Docs MCP Publishing"):
        sys.exit(1)
        
    # Phase 4
    p4_script = os.path.join(base_dir, "phase4_gmail_mcp", "gmail_notifier.py")
    if not run_phase([sys.executable, p4_script], "Phase 4: Gmail MCP Notification"):
        sys.exit(1)
        
    print(f"\n{'='*80}")
    print("🎉 All phases completed successfully! Weekly Pulse is ready and stakeholders are notified.")
    print(f"{'='*80}\n")

if __name__ == "__main__":
    main()
