import csv
import random
from datetime import datetime, timedelta

# Themes and corresponding snippets for Groww
themes = {
    "UI/UX": [
        "Love the clean interface! Very intuitive for a beginner.",
        "Smooth navigation, best investing app UI in India.",
        "Everything is easy to find, great design.",
        "UI is great but sometimes the fonts are too small on my screen.",
        "Dark mode looks amazing. Best UI for stocks."
    ],
    "Support": [
        "Customer support is very slow, took 3 days to reply.",
        "Support team didn't understand my issue regarding DP charges.",
        "No one picks up the call. Very frustrating support.",
        "Helpful support team, resolved my KYC issue in 2 days.",
        "Support is purely automated, can't reach a human."
    ],
    "KYC": [
        "KYC process is stuck for a week, help me!",
        "My KYC was rejected without a clear reason.",
        "Onboarding and KYC was very smooth and fast.",
        "Digital KYC is failing every time I upload my PAN.",
        "KYC was done in just 2 hours. Super fast!"
    ],
    "Performance": [
        "App crashed during market opening. Lost money.",
        "Too much lag during high volatility sessions.",
        "Fast and reliable most of the time.",
        "App freezes when I try to exit a position.",
        "Great performance, no crashes on my Pixel."
    ],
    "Fees": [
        "Too many hidden charges, 20rs per order is high for beginners.",
        "Brokerage is reasonable, but DP charges were unexpected.",
        "Transparent fee structure, I like it.",
        "Hidden charges for MFT trades.",
        "Best low-cost brokerage for long term investors."
    ]
}

# Generate 60 reviews over 12 weeks
start_date = datetime(2024, 2, 1)
reviews = []

for i in range(60):
    theme_name = random.choice(list(themes.keys()))
    text = random.choice(themes[theme_name])
    
    # Randomly add some "PII" to some reviews for scrubber testing
    if random.random() < 0.2:
        pii_type = random.choice(["email", "phone", "id"])
        if pii_type == "email":
            text += f" Contact me at user{i}@example.com."
        elif pii_type == "phone":
            text += f" Call me: +91 {random.randint(7000000000, 9999999999)}."
        else:
            text += f" (ID: {random.randint(100000, 999999)})"

    rating = random.randint(1, 5) if theme_name in ["Support", "Performance", "KYC"] else random.randint(4, 5)
    date = (start_date + timedelta(days=random.randint(0, 84))).strftime("%Y-%m-%d")
    
    reviews.append({
        "rating": rating,
        "title": theme_name,
        "text": text,
        "date": date,
        "store": "play_store"
    })

# Write to CSV
with open('/Users/sejalvatta/Documents/AI_Agent/src/phase1_ingestion/data/reviews.csv', 'w', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=["rating", "title", "text", "date", "store"])
    writer.writeheader()
    writer.writerows(reviews)

print(f"Generated {len(reviews)} Play Store reviews for Groww.")
