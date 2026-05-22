from google_play_scraper import Sort, reviews
import pandas as pd
from datetime import datetime, timedelta
import os

def download_groww_reviews(weeks=12):
    print(f"Downloading reviews for Groww (com.nextbillion.groww) for the last {weeks} weeks...")
    
    # Calculate cutoff date
    cutoff_date = datetime.now() - timedelta(weeks=weeks)
    
    all_reviews = []
    continuation_token = None
    
    # We fetch in batches until we hit the cutoff date or a reasonable limit
    # google-play-scraper's 'reviews' function returns a list and a continuation token
    
    max_batches = 50  # Increased to cover 8-12 weeks for high-volume apps
    for i in range(max_batches):
        result, continuation_token = reviews(
            'com.nextbillion.groww',
            lang='en',
            country='in',
            sort=Sort.NEWEST,
            count=200,  # Fetch 200 per batch for faster coverage
            continuation_token=continuation_token
        )
        
        all_reviews.extend(result)
        
        print(f"  Batch {i+1}: fetched {len(result)} reviews (total: {len(all_reviews)})")
        
        # Check if the last review in this batch is older than our cutoff
        if result and result[-1]['at'] < cutoff_date:
            print(f"  Reached cutoff date ({cutoff_date.strftime('%Y-%m-%d')}). Stopping.")
            break
            
        if not continuation_token:
            print(f"  No more reviews available. Stopping.")
            break
            
    # Convert to DataFrame for easy filtering and export
    df = pd.DataFrame(all_reviews)
    
    # Clean and filter
    df = df[df['at'] >= cutoff_date]
    
    # Map to our project schema: rating, title, text, date, store
    # Note: google-play-scraper doesn't provide a separate 'title' for reviews, 
    # we'll use a snippet of the text or 'None'.
    export_df = pd.DataFrame({
        'rating': df['score'],
        'title': df['userName'], # Using userName as title placeholder or empty
        'text': df['content'],
        'date': df['at'].dt.strftime('%Y-%m-%d'),
        'store': 'play_store'
    })
    
    # Save to CSV
    output_path = os.path.join(os.path.dirname(__file__), "data/reviews.csv")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    export_df.to_csv(output_path, index=False)
    
    print(f"Successfully downloaded {len(export_df)} reviews.")
    print(f"Saved to {output_path}")

if __name__ == "__main__":
    download_groww_reviews(weeks=12)
