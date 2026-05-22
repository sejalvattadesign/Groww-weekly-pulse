import json
import os
import re
from collections import Counter

def analyze_reviews():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "anonymized_data/clean_reviews.json")
    
    with open(data_path, 'r', encoding='utf-8') as f:
        reviews = json.load(f)
    
    print("=" * 60)
    print("PHASE 1 DATA ANALYSIS: Groww Play Store Reviews")
    print("=" * 60)
    
    # --- Basic Stats ---
    print(f"\nTotal Clean Reviews: {len(reviews)}")
    
    # --- Rating Distribution ---
    ratings = [int(r['rating']) for r in reviews]
    rating_counts = Counter(ratings)
    print("\n--- Rating Distribution ---")
    for star in sorted(rating_counts.keys()):
        bar = "█" * (rating_counts[star] // 2)
        print(f"  {star}★: {rating_counts[star]:>4}  {bar}")
    
    avg_rating = sum(ratings) / len(ratings) if ratings else 0
    print(f"  Average Rating: {avg_rating:.2f}")
    
    # --- Date Range ---
    dates = sorted([r['date'] for r in reviews])
    print(f"\n--- Date Range ---")
    print(f"  Earliest: {dates[0]}")
    print(f"  Latest:   {dates[-1]}")
    
    # --- Word Count Stats ---
    word_counts = [len(re.findall(r'\w+', r['text'])) for r in reviews]
    print(f"\n--- Review Length (words) ---")
    print(f"  Min:     {min(word_counts)}")
    print(f"  Max:     {max(word_counts)}")
    print(f"  Average: {sum(word_counts)/len(word_counts):.1f}")
    
    # --- Keyword-Based Theme Discovery ---
    # Simple keyword matching to understand what users talk about
    theme_keywords = {
        "KYC / Verification": ["kyc", "verification", "verify", "pan", "aadhaar", "aadhar", "identity", "document"],
        "App Performance / Crashes": ["crash", "hang", "lag", "slow", "freeze", "bug", "glitch", "stuck", "loading", "not working", "not opening"],
        "Customer Support": ["support", "customer care", "helpline", "response", "resolve", "complaint", "ticket", "reply"],
        "Payments / Transactions": ["payment", "transaction", "withdraw", "withdrawal", "deposit", "transfer", "money", "upi", "bank"],
        "UI / User Experience": ["ui", "interface", "design", "easy", "simple", "user friendly", "smooth", "navigation", "clean"],
        "Fees / Charges": ["charge", "fee", "brokerage", "commission", "hidden charge", "dp charge", "cost"],
        "Stocks / Trading": ["stock", "trade", "trading", "share", "buy", "sell", "order", "market", "nifty", "sensex", "f&o", "option"],
        "Mutual Funds": ["mutual fund", "mf", "sip", "nav", "fund", "redemption", "amc"],
        "Onboarding": ["onboard", "signup", "sign up", "register", "registration", "account open", "demat"],
    }
    
    theme_counts = {}
    theme_examples = {}
    
    for theme, keywords in theme_keywords.items():
        matches = []
        for r in reviews:
            text_lower = r['text'].lower()
            if any(kw in text_lower for kw in keywords):
                matches.append(r)
        theme_counts[theme] = len(matches)
        # Store top 3 examples sorted by shortest (most focused)
        theme_examples[theme] = sorted(matches, key=lambda x: len(x['text']))[:3]
    
    print(f"\n--- Keyword-Based Theme Discovery ---")
    sorted_themes = sorted(theme_counts.items(), key=lambda x: x[1], reverse=True)
    for theme, count in sorted_themes:
        pct = (count / len(reviews)) * 100
        bar = "█" * (count // 2)
        print(f"  {theme:<30} {count:>4} ({pct:>5.1f}%)  {bar}")
    
    # --- Top 3 Themes with Sample Quotes ---
    print(f"\n--- Top 3 Themes with Sample Quotes ---")
    for i, (theme, count) in enumerate(sorted_themes[:3], 1):
        print(f"\n  {i}. {theme} ({count} mentions)")
        for j, example in enumerate(theme_examples[theme], 1):
            text_preview = example['text'][:120] + "..." if len(example['text']) > 120 else example['text']
            print(f"     Quote {j} ({example['rating']}★): \"{text_preview}\"")
    
    # --- Sentiment Breakdown (by rating) ---
    positive = [r for r in reviews if int(r['rating']) >= 4]
    neutral = [r for r in reviews if int(r['rating']) == 3]
    negative = [r for r in reviews if int(r['rating']) <= 2]
    
    print(f"\n--- Sentiment Breakdown ---")
    print(f"  Positive (4-5★): {len(positive):>4} ({len(positive)/len(reviews)*100:.1f}%)")
    print(f"  Neutral  (3★):   {len(neutral):>4} ({len(neutral)/len(reviews)*100:.1f}%)")
    print(f"  Negative (1-2★): {len(negative):>4} ({len(negative)/len(reviews)*100:.1f}%)")
    
    # --- Negative Reviews: What are people complaining about? ---
    print(f"\n--- Top Pain Points (from 1-2★ reviews) ---")
    neg_theme_counts = {}
    for theme, keywords in theme_keywords.items():
        count = sum(1 for r in negative if any(kw in r['text'].lower() for kw in keywords))
        if count > 0:
            neg_theme_counts[theme] = count
    
    for theme, count in sorted(neg_theme_counts.items(), key=lambda x: x[1], reverse=True):
        pct = (count / len(negative)) * 100 if negative else 0
        print(f"  {theme:<30} {count:>4} ({pct:>5.1f}% of negative)")
    
    print("\n" + "=" * 60)

if __name__ == "__main__":
    analyze_reviews()
