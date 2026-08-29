from flask import Blueprint, request, jsonify, send_from_directory
from app.models.product import Product
import os

main_bp = Blueprint('main', __name__)

@main_bp.route('/')
def index():
    """Serve React app"""
    frontend_dist = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'frontend', 'dist')
    return send_from_directory(frontend_dist, 'index.html')

@main_bp.route('/<path:path>')
def serve_react(path):
    """Serve React app static files, but let Flask handle /static/ uploads"""
    static_dir = os.path.join(os.path.dirname(__file__), '..', '..', 'static')
    uploads_dir = os.path.join(static_dir, 'uploads')
    
    if path.startswith('static/'):
        return send_from_directory(static_dir, path[len('static/'):])
    elif path.startswith('uploads/'):
        return send_from_directory(uploads_dir, path[len('uploads/'):])
    
    frontend_dist = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'frontend', 'dist')
    if os.path.exists(os.path.join(frontend_dist, path)):
        return send_from_directory(frontend_dist, path)
    return send_from_directory(frontend_dist, 'index.html')

@main_bp.route('/api/search-products')
def search_products():
    """API endpoint for product search"""
    query = request.args.get('q', '')
    if len(query) >= 3:
        products = Product.get_all(search=query, limit=5)
        results = [{'id': p.id, 'name': p.name, 'price': p.price} for p in products]
        return jsonify(results)
    return jsonify([])

@main_bp.route('/api/cart-count')
def cart_count():
    """API endpoint to get cart count"""
    return jsonify({'count': 0})
