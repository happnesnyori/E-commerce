import os
import uuid
from werkzeug.utils import secure_filename

def allowed_file(filename, allowed_extensions={'png', 'jpg', 'jpeg', 'gif'}):
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions

def save_uploaded_file(file, upload_folder='uploads', allowed_extensions=None):
    """Save uploaded file and return filename"""
    if not file or not file.filename:
        return ''
    
    if allowed_extensions and not allowed_file(file.filename, allowed_extensions):
        return ''
    
    filename = secure_filename(file.filename)
    ext = filename.rsplit('.', 1)[1].lower()
    new_filename = f"{uuid.uuid4().hex}.{ext}"
    
    file.save(os.path.join(upload_folder, new_filename))
    return new_filename

def get_file_extension(filename):
    """Get file extension"""
    return filename.rsplit('.', 1)[1].lower() if '.' in filename else ''

def format_price(price):
    """Format price with 2 decimal places"""
    return f"${price:.2f}"

def get_order_status_badge(status):
    """Get badge class for order status"""
    badges = {
        'pending': 'warning',
        'confirmed': 'info',
        'shipped': 'primary',
        'delivered': 'success',
        'cancelled': 'danger'
    }
    return badges.get(status, 'secondary')