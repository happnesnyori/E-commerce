from flask import Blueprint, render_template, request, flash, redirect, url_for, session, jsonify
from app.models.product import Product

main_bp = Blueprint('main', __name__)

@main_bp.route('/')
def index():
    """Home page"""
    products = Product.get_all(limit=8)
    return render_template('index.html', products=products)

@main_bp.route('/products')
def products():
    """Products listing page with filters"""
    category = request.args.get('category', '')
    search = request.args.get('search', '')
    
    products = Product.get_all(category=category, search=search)
    categories = Product.get_categories()
    
    return render_template('customer/products.html', 
                         products=products, 
                         categories=categories,
                         selected_category=category,
                         search_query=search)

@main_bp.route('/product/<int:product_id>')
def product_detail(product_id):
    """Product detail page"""
    product = Product.get_by_id(product_id)
    
    if not product:
        flash('Product not found', 'danger')
        return redirect(url_for('main.products'))
    
    # Get related products from same category
    related_products = Product.query.filter_by(category=product.category).filter(Product.id != product.id).limit(4).all()
    
    # Get all product images
    product_images = product.get_all_images()
    
    return render_template('customer/product_detail.html', 
                         product=product, 
                         related_products=related_products,
                         product_images=product_images)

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
    if 'user_id' in session:
        from app.models.user import User
        user = User.get_by_id(session['user_id'])
        if user:
            return jsonify({'count': user.get_cart_count()})
    return jsonify({'count': 0})

@main_bp.route('/about')
def about():
    """About Us page"""
    return render_template('about.html')

@main_bp.route('/contact')
def contact():
    """Contact page"""
    return render_template('contact.html')