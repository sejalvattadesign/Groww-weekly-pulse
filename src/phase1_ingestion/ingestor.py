import csv
import json
import os
import re
from scrubber import PIIScrubber
from langdetect import detect, DetectorFactory
from langdetect.lang_detect_exception import LangDetectException
import emoji

# Ensure consistent language detection
DetectorFactory.seed = 0

class ReviewIngestor:
    def __init__(self, data_path, output_path):
        self.data_path = data_path
        self.output_path = output_path
        self.scrubber = PIIScrubber()

    def is_english(self, text):
        try:
            return detect(text) == 'en'
        except LangDetectException:
            return False

    def has_emoji(self, text):
        return emoji.emoji_count(text) > 0

    def get_word_count(self, text):
        return len(re.findall(r'\w+', text))

    def run(self):
        print(f"Starting ingestion from {self.data_path}...")
        
        if not os.path.exists(self.data_path):
            print(f"Error: {self.data_path} not found.")
            return

        raw_count = 0
        normalized_count = 0
        reviews = []
        
        with open(self.data_path, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                raw_count += 1
                text = row['text']
                
                # Normalization Steps:
                # 1. At least 6 words
                if self.get_word_count(text) < 6:
                    continue
                
                # 2. No emojis
                if self.has_emoji(text):
                    continue
                
                # 3. English language only
                if not self.is_english(text):
                    continue

                # If all checks pass, scrub and add
                row['title'] = self.scrubber.scrub(row['title'])
                row['text'] = self.scrubber.scrub(row['text'])
                reviews.append(row)
                normalized_count += 1

        # Save to anonymized data
        os.makedirs(os.path.dirname(self.output_path), exist_ok=True)
        with open(self.output_path, mode='w', encoding='utf-8') as f:
            json.dump(reviews, f, indent=2)
        
        print(f"Total reviews found: {raw_count}")
        print(f"Reviews kept after normalization: {normalized_count}")
        print(f"Anonymized data saved to {self.output_path}")

if __name__ == "__main__":
    base_dir = os.path.dirname(os.path.abspath(__file__))
    input_csv = os.path.join(base_dir, "data/reviews.csv")
    output_json = os.path.join(base_dir, "anonymized_data/clean_reviews.json")
    
    ingestor = ReviewIngestor(input_csv, output_json)
    ingestor.run()
