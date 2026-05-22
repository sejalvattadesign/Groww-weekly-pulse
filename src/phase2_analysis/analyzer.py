import json
import os
import random
import time
from groq import Groq
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class PulseAnalyzer:
    def __init__(self, data_path, output_path):
        self.data_path = data_path
        self.output_path = output_path
        
        # Check for API key
        api_key = os.environ.get("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY not found in environment variables. Please set it in a .env file.")
            
        self.client = Groq(api_key=api_key)
        self.model = "llama-3.3-70b-versatile"
        
        # Groq free tier rate limits: 12k tokens/min. We'll use 3s delays between batched calls.
        self.delay_between_calls = 3 

    def load_reviews(self, sample_size=1000):
        with open(self.data_path, 'r', encoding='utf-8') as f:
            reviews = json.load(f)
        
        print(f"Loaded {len(reviews)} reviews. Sampling {sample_size} for analysis.")
        
        # Ensure we don't try to sample more than we have
        actual_sample_size = min(sample_size, len(reviews))
        
        # Seed for reproducibility during testing
        random.seed(42)
        return random.sample(reviews, actual_sample_size)

    def extract_themes_batch(self, batch_reviews):
        reviews_text = "\n".join([f"- [{r['rating']}★] {r['text']}" for r in batch_reviews])
        
        prompt = f"""
        You are a product data analyst for the Groww mobile app. 
        Analyze the following user reviews and extract the main themes. 
        For each theme, provide:
        1. The name of the theme.
        2. A brief summary of the sentiment/issues.
        3. 1-2 verbatim quotes from the reviews that best represent this theme.
        
        Reviews:
        {reviews_text}
        
        Return ONLY the analysis in markdown format, nothing else.
        """
        
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are a concise and analytical product manager."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=800
        )
        return completion.choices[0].message.content

    def consolidate_themes(self, batch_analyses):
        combined_text = "\n\n---\n\n".join(batch_analyses)
        
        prompt = f"""
        You are a Lead Product Manager for the Groww mobile app.
        Below are 10 separate batch analyses of user reviews. 
        Synthesize these into EXACTLY 5 master themes tailored to Groww (e.g., Stocks & Trading, App Performance, Payments & Fees, Mutual Funds, Customer Support).
        
        For each master theme:
        - Provide the Theme Name.
        - Describe the core user sentiment.
        - Select the most representative verbatim quotes from the provided analyses.
        
        Batch Analyses:
        {combined_text}
        
        Return ONLY the consolidated 5 master themes in markdown format.
        """
        
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are a concise and analytical product manager."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=1500
        )
        return completion.choices[0].message.content

    def generate_pulse(self, master_themes):
        prompt = f"""
        You are a Lead Product Manager for the Groww mobile app.
        Based on the following 5 master themes, generate a "Weekly Pulse" report for the leadership team.
        
        REQUIREMENTS:
        1. Select the TOP 3 themes to highlight.
        2. Include EXACTLY 3 verbatim user quotes in total (spread across the themes or in a dedicated section).
        3. Provide EXACTLY 3 actionable ideas for the product team based on the feedback.
        4. STRICT LENGTH LIMIT: The entire report MUST BE 250 words or less. Make it highly scannable.
        
        Master Themes:
        {master_themes}
        
        Output format: Markdown. DO NOT include any introductory or concluding pleasantries.
        """
        
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": "You are a concise and analytical product manager. You adhere strictly to word count limits."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.4,
            max_tokens=1000
        )
        return completion.choices[0].message.content

    def run(self):
        print("Starting Phase 2: AI Analysis & Pulse Distillation")
        
        # 1. Load Data
        sampled_reviews = self.load_reviews(1000)
        
        # 2. Batched Clustering (Pass 1)
        batch_size = 100
        batches = [sampled_reviews[i:i + batch_size] for i in range(0, len(sampled_reviews), batch_size)]
        
        print(f"Split into {len(batches)} batches of {batch_size} reviews. Extracting themes...")
        
        batch_analyses = []
        for i, batch in enumerate(batches):
            print(f"  Processing batch {i+1}/{len(batches)}...")
            try:
                analysis = self.extract_themes_batch(batch)
                batch_analyses.append(analysis)
                
                # Rate limiting delay
                if i < len(batches) - 1:
                    time.sleep(self.delay_between_calls)
            except Exception as e:
                print(f"  Error processing batch {i+1}: {e}")
                # We can continue even if a batch fails, to be robust
                
        if not batch_analyses:
            print("Failed to extract themes from any batch.")
            return
            
        # 3. Consolidate Themes (Pass 2)
        print("Consolidating batch analyses into 5 master themes...")
        try:
            master_themes = self.consolidate_themes(batch_analyses)
            print("Master themes consolidated successfully.")
        except Exception as e:
            print(f"Error during consolidation: {e}")
            return
            
        # 4. Generate Weekly Pulse (Pass 3)
        print("Generating final Weekly Pulse (<250 words)...")
        try:
            pulse = self.generate_pulse(master_themes)
            
            # Save the pulse
            os.makedirs(os.path.dirname(self.output_path), exist_ok=True)
            with open(self.output_path, 'w', encoding='utf-8') as f:
                f.write(pulse)
                
            print("\n" + "="*50)
            print("WEEKLY PULSE GENERATED SUCCESSFULLY")
            print("="*50 + "\n")
            print(pulse)
            print("\n" + "="*50)
            print(f"Saved to: {self.output_path}")
            
        except Exception as e:
            print(f"Error during pulse generation: {e}")

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    input_json = os.path.join(base_dir, "phase1_ingestion/anonymized_data/clean_reviews.json")
    output_md = os.path.join(base_dir, "phase2_analysis/output/weekly_pulse.md")
    
    analyzer = PulseAnalyzer(input_json, output_md)
    analyzer.run()
