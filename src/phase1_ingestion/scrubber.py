import re

class PIIScrubber:
    """
    A multi-stage regex engine to strip PII from review text.
    """
    def __init__(self):
        # Define patterns for PII
        self.patterns = {
            'email': r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}',
            'phone': r'\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}',
            'device_id': r'[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}',
            'username': r'@[a-zA-Z0-9_]+|username\s*is\s*([a-zA-Z0-9_]+)', # Simple username pattern
        }

    def scrub(self, text):
        if not isinstance(text, str):
            return text
        
        scrubbed_text = text
        
        # 1. Scrub Device IDs (UUIDs) - High specificity first
        scrubbed_text = re.sub(self.patterns['device_id'], '[DEVICE_ID REDACTED]', scrubbed_text)
        
        # 2. Scrub emails
        scrubbed_text = re.sub(self.patterns['email'], '[EMAIL REDACTED]', scrubbed_text)
        
        # 3. Scrub Usernames
        scrubbed_text = re.sub(self.patterns['username'], '[USER REDACTED]', scrubbed_text)
        
        # 4. Scrub phone numbers - Refined to avoid catching parts of IDs
        # Look for numbers with spaces, dashes, or dots that look like phone numbers
        scrubbed_text = re.sub(self.patterns['phone'], '[PHONE REDACTED]', scrubbed_text)
        
        return scrubbed_text

if __name__ == "__main__":
    scrubber = PIIScrubber()
    test_text = "My email is test@test.com and phone is +91 1234567890. Device: 550e8400-e29b-41d4-a716-446655440000"
    print(f"Original: {test_text}")
    print(f"Scrubbed: {scrubber.scrub(test_text)}")
