import re

def validate_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_phone(phone):
    """Validate phone number (simple validation)"""
    # Remove any non-digit characters
    digits = re.sub(r'\D', '', phone)
    
    # Check if it has between 10 and 15 digits
    return 10 <= len(digits) <= 15

def validate_username(username):
    """Validate username (alphanumeric and underscore only)"""
    pattern = r'^[a-zA-Z0-9_]{3,50}$'
    return re.match(pattern, username) is not None

def validate_password_strength(password):
    """Check password strength (returns score 0-5)"""
    score = 0
    
    if len(password) >= 8:
        score += 1
    if re.search(r'[a-z]', password):
        score += 1
    if re.search(r'[A-Z]', password):
        score += 1
    if re.search(r'[0-9]', password):
        score += 1
    if re.search(r'[$@#&!]', password):
        score += 1
    
    return score