import json
import os
import uuid
from flask import Blueprint, request, jsonify
from app.models.product import Product
from app.models.product_image import ProductImage
from app.models.user import User
from app.models.cart import Cart
from app.models.order import Order
from app.utils.helpers import save_uploaded_file
from app import db

api_bp = Blueprint('api', __name__)

# Helper to check admin role
def require_admin():
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return None, jsonify({'error': 'Unauthorized'}), 401
    user = User.get_by_id(user_id)
    if not user or user.role != 'admin':
        return None, jsonify({'error': 'Admin access required'}), 403
    return user, None, None

def serialize_product(p):
    return {
        'id': p.id,
        'name': p.name,
        'description': p.description or '',
        'price': float(p.price) if p.price is not None else 0.0,
        'category': p.category or '',
        'size': p.size or '',
        'color': p.color or '',
        'stock': p.stock if p.stock is not None else 0,
        'image_url': p.get_primary_image(),
        'images': [img['url'] for img in p.get_all_images()],
        'gallery': [{'id': img.id, 'image_url': img.image_url, 'alt_text': img.alt_text} for img in p.images],
        'created_at': p.created_at.isoformat() if p.created_at else None
    }

# Products
@api_bp.route('/products')
def api_products():
    category = request.args.get('category', '')
    search = request.args.get('search', '')
    limit = request.args.get('limit', type=int)
    products = Product.get_all(category=category, search=search, limit=limit)
    return jsonify([serialize_product(p) for p in products])

@api_bp.route('/products/<int:product_id>')
def api_product_detail(product_id):
    product = Product.get_by_id(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    return jsonify(serialize_product(product))

@api_bp.route('/products/categories')
def api_product_categories():
    categories = Product.get_categories()
    return jsonify(categories)

# Admin - Products
@api_bp.route('/admin/products', methods=['GET'])
def api_admin_list_products():
    user, error, code = require_admin()
    if error: return error, code
    
    search = request.args.get('search', '').strip()
    category = request.args.get('category', '').strip()
    stock_status = request.args.get('stock_status', '').strip()
    sort_by = request.args.get('sort_by', 'newest').strip()
    
    products = Product.query
    
    if search:
        products = products.filter(
            db.or_(
                Product.name.ilike(f'%{search}%'),
                Product.description.ilike(f'%{search}%'),
                Product.category.ilike(f'%{search}%')
            )
        )
    
    if category:
        products = products.filter(Product.category == category)
        
    if stock_status == 'in_stock':
        products = products.filter(Product.stock > 5)
    elif stock_status == 'low_stock':
        products = products.filter(Product.stock > 0, Product.stock <= 5)
    elif stock_status == 'out_of_stock':
        products = products.filter(Product.stock == 0)
        
    if sort_by == 'price_asc':
        products = products.order_by(Product.price.asc())
    elif sort_by == 'price_desc':
        products = products.order_by(Product.price.desc())
    elif sort_by == 'stock_asc':
        products = products.order_by(Product.stock.asc())
    elif sort_by == 'stock_desc':
        products = products.order_by(Product.stock.desc())
    elif sort_by == 'name_asc':
        products = products.order_by(Product.name.asc())
    else:
        products = products.order_by(Product.created_at.desc())
        
    product_list = products.all()
    return jsonify([serialize_product(p) for p in product_list])

@api_bp.route('/admin/products', methods=['POST'])
def api_admin_create_product():
    user, error, code = require_admin()
    if error: return error, code
    
    # Support both JSON and multipart/form-data
    if request.is_json:
        data = request.get_json() or {}
        image_file = None
        gallery_files = []
        gallery_urls = data.get('gallery_urls', [])
    else:
        data = request.form.to_dict()
        image_file = request.files.get('image') or request.files.get('file')
        gallery_files = request.files.getlist('gallery_images')
        gallery_urls_raw = data.get('gallery_urls', '[]')
        try:
            gallery_urls = json.loads(gallery_urls_raw) if isinstance(gallery_urls_raw, str) else gallery_urls_raw
        except:
            gallery_urls = [u.strip() for u in gallery_urls_raw.split(',') if u.strip()]

    name = (data.get('name') or '').strip()
    if not name:
        return jsonify({'error': 'Product name is required'}), 400

    try:
        price = float(data.get('price', 0))
    except (ValueError, TypeError):
        return jsonify({'error': 'Valid price is required'}), 400

    try:
        stock = int(data.get('stock', 0))
    except (ValueError, TypeError):
        stock = 0

    description = data.get('description', '')
    category = data.get('category', '')
    size = data.get('size', '')
    color = data.get('color', '')
    image_url = data.get('image_url')

    product = Product.create(
        name=name,
        description=description,
        price=price,
        category=category,
        size=size,
        color=color,
        stock=stock,
        image=image_file,
        image_url=image_url
    )

    # Process additional gallery image files
    for idx, g_file in enumerate(gallery_files):
        ProductImage.create(product_id=product.id, image=g_file, display_order=idx + 1)

    # Process additional gallery image URLs
    if isinstance(gallery_urls, list):
        for idx, g_url in enumerate(gallery_urls):
            if g_url and isinstance(g_url, str) and g_url.strip():
                ProductImage.create(product_id=product.id, image_url=g_url.strip(), display_order=len(gallery_files) + idx + 1)

    return jsonify(serialize_product(product)), 201

@api_bp.route('/admin/products/<int:product_id>', methods=['PUT'])
def api_admin_update_product(product_id):
    user, error, code = require_admin()
    if error: return error, code
    
    product = Product.get_by_id(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404

    # Support both JSON and multipart/form-data
    if request.is_json:
        data = request.get_json() or {}
        image_file = None
        gallery_files = []
        gallery_urls = data.get('gallery_urls', [])
        delete_image_ids = data.get('delete_image_ids', [])
    else:
        data = request.form.to_dict()
        image_file = request.files.get('image') or request.files.get('file')
        gallery_files = request.files.getlist('gallery_images')
        gallery_urls_raw = data.get('gallery_urls', '[]')
        delete_ids_raw = data.get('delete_image_ids', '[]')
        try:
            gallery_urls = json.loads(gallery_urls_raw) if isinstance(gallery_urls_raw, str) else gallery_urls_raw
        except:
            gallery_urls = [u.strip() for u in gallery_urls_raw.split(',') if u.strip()]
        try:
            delete_image_ids = json.loads(delete_ids_raw) if isinstance(delete_ids_raw, str) else delete_ids_raw
        except:
            delete_image_ids = [int(i.strip()) for i in delete_ids_raw.split(',') if i.strip().isdigit()]

    name = data.get('name', product.name)
    description = data.get('description', product.description)
    category = data.get('category', product.category)
    size = data.get('size', product.size)
    color = data.get('color', product.color)
    image_url = data.get('image_url', product.image_url)

    try:
        price = float(data.get('price', product.price))
    except (ValueError, TypeError):
        price = product.price

    try:
        stock = int(data.get('stock', product.stock))
    except (ValueError, TypeError):
        stock = product.stock

    product.update(
        name=name,
        description=description,
        price=price,
        category=category,
        size=size,
        color=color,
        stock=stock,
        image=image_file,
        image_url=image_url
    )

    # Delete requested gallery images
    if delete_image_ids and isinstance(delete_image_ids, list):
        for img_id in delete_image_ids:
            img = ProductImage.query.get(img_id)
            if img and img.product_id == product.id:
                img.delete()

    # Process additional gallery image files
    for idx, g_file in enumerate(gallery_files):
        ProductImage.create(product_id=product.id, image=g_file, display_order=idx + 1)

    # Process additional gallery image URLs
    if isinstance(gallery_urls, list):
        for idx, g_url in enumerate(gallery_urls):
            if g_url and isinstance(g_url, str) and g_url.strip():
                ProductImage.create(product_id=product.id, image_url=g_url.strip(), display_order=len(gallery_files) + idx + 1)

    return jsonify(serialize_product(product))

@api_bp.route('/admin/products/<int:product_id>', methods=['DELETE'])
def api_admin_delete_product(product_id):
    user, error, code = require_admin()
    if error: return error, code
    product = Product.get_by_id(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    # Clean up uploaded main image file if local
    if product.image_url and not product.image_url.startswith('http'):
        local_path = os.path.join('static', 'uploads', product.image_url)
        if os.path.exists(local_path):
            try:
                os.remove(local_path)
            except Exception:
                pass

    db.session.delete(product)
    db.session.commit()
    return jsonify({'success': True})

@api_bp.route('/admin/products/bulk-delete', methods=['POST'])
def api_admin_bulk_delete_products():
    user, error, code = require_admin()
    if error: return error, code
    data = request.get_json() or {}
    ids = data.get('ids', [])
    if not ids or not isinstance(ids, list):
        return jsonify({'error': 'Valid ids array is required'}), 400
    
    products = Product.query.filter(Product.id.in_(ids)).all()
    deleted_count = len(products)
    for p in products:
        if p.image_url and not p.image_url.startswith('http'):
            local_path = os.path.join('static', 'uploads', p.image_url)
            if os.path.exists(local_path):
                try:
                    os.remove(local_path)
                except Exception:
                    pass
        db.session.delete(p)
    db.session.commit()
    return jsonify({'success': True, 'deleted_count': deleted_count})

@api_bp.route('/admin/products/<int:product_id>/stock', methods=['PATCH'])
def api_admin_patch_product_stock(product_id):
    user, error, code = require_admin()
    if error: return error, code
    product = Product.get_by_id(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    data = request.get_json() or {}
    if 'stock' in data:
        product.set_stock(data['stock'])
    elif 'delta' in data:
        product.set_stock(product.stock + int(data['delta']))
    else:
        return jsonify({'error': 'stock or delta required'}), 400
    return jsonify({'success': True, 'id': product.id, 'stock': product.stock})

@api_bp.route('/admin/upload', methods=['POST'])
def api_admin_upload_image():
    user, error, code = require_admin()
    if error: return error, code
    file = request.files.get('file') or request.files.get('image')
    if not file:
        return jsonify({'error': 'No file provided'}), 400
    saved_filename = save_uploaded_file(file, 'static/uploads')
    if not saved_filename:
        return jsonify({'error': 'Invalid file format. Allowed: png, jpg, jpeg, gif'}), 400
    return jsonify({'success': True, 'filename': saved_filename, 'image_url': saved_filename}), 201

@api_bp.route('/admin/stats')
def api_admin_stats():
    user, error, code = require_admin()
    if error: return error, code
    
    total_products = Product.query.count()
    in_stock_count = Product.query.filter(Product.stock > 5).count()
    low_stock_count = Product.query.filter(Product.stock > 0, Product.stock <= 5).count()
    out_of_stock_count = Product.query.filter(Product.stock == 0).count()
    
    categories = Product.get_categories()
    orders = Order.get_all()
    customers = User.query.filter_by(role='customer').all()
    
    revenue = sum(float(o.total_amount or 0) for o in orders if o.status != 'cancelled')
    
    low_stock_products = Product.query.filter(Product.stock <= 5).order_by(Product.stock.asc()).limit(5).all()
    recent_orders = Order.query.order_by(Order.order_date.desc()).limit(5).all()
    
    recent_orders_data = []
    for o in recent_orders:
        customer = User.get_by_id(o.user_id)
        recent_orders_data.append({
            'id': o.id,
            'order_number': o.order_number,
            'customer_name': (customer.full_name or customer.username) if customer else f'User #{o.user_id}',
            'customer_email': customer.email if customer else '',
            'order_date': o.order_date.isoformat() if o.order_date else None,
            'status': o.status,
            'total_amount': o.total_amount,
            'payment_method': o.payment_method,
            'items_count': len(o.items) if o.items else 0
        })
    
    return jsonify({
        'total_products': total_products,
        'in_stock_count': in_stock_count,
        'low_stock_count': low_stock_count,
        'out_of_stock_count': out_of_stock_count,
        'total_categories': len(categories),
        'categories': categories,
        'total_orders': len(orders),
        'total_customers': len(customers),
        'total_revenue': revenue,
        'low_stock_products': [serialize_product(p) for p in low_stock_products],
        'recent_orders': recent_orders_data
    })

@api_bp.route('/admin/reports/sales')
def api_admin_reports_sales():
    user, error, code = require_admin()
    if error: return error, code
    
    start_date_str = request.args.get('start_date')
    end_date_str = request.args.get('end_date')
    
    orders_query = Order.query
    if start_date_str:
        try:
            start_date = datetime.fromisoformat(start_date_str.replace('Z', ''))
            orders_query = orders_query.filter(Order.order_date >= start_date)
        except Exception:
            pass
    if end_date_str:
        try:
            end_date = datetime.fromisoformat(end_date_str.replace('Z', ''))
            orders_query = orders_query.filter(Order.order_date <= end_date)
        except Exception:
            pass
            
    orders = orders_query.order_by(Order.order_date.asc()).all()
    completed_orders = [o for o in orders if o.status in ['delivered', 'confirmed', 'shipped']]
    total_sales = sum(float(o.total_amount or 0) for o in orders if o.status != 'cancelled')
    avg_order_value = (total_sales / len(completed_orders)) if completed_orders else (total_sales / len(orders) if orders else 0.0)
    
    # Status breakdown
    orders_by_status = {
        'delivered': 0,
        'shipped': 0,
        'confirmed': 0,
        'pending': 0,
        'cancelled': 0
    }
    for o in orders:
        st = (o.status or 'pending').lower()
        if st in orders_by_status:
            orders_by_status[st] += 1
        else:
            orders_by_status[st] = 1
            
    # Trend grouping
    sales_by_date = {}
    for o in orders:
        if o.status == 'cancelled':
            continue
        d_str = o.order_date.strftime('%Y-%m-%d') if o.order_date else '2025-10-14'
        if d_str not in sales_by_date:
            sales_by_date[d_str] = {'date': d_str, 'amount': 0.0, 'orders': 0}
        sales_by_date[d_str]['amount'] += float(o.total_amount or 0)
        sales_by_date[d_str]['orders'] += 1
        
    sales_trend = list(sales_by_date.values())
    
    customers_count = User.query.filter_by(role='customer').count()
    
    return jsonify({
        'total_sales': total_sales,
        'total_orders': len(orders),
        'completed_orders': len(completed_orders),
        'avg_order_value': avg_order_value,
        'new_customers': customers_count,
        'orders_by_status': orders_by_status,
        'sales_trend': sales_trend
    })

@api_bp.route('/admin/reports/inventory')
def api_admin_reports_inventory():
    user, error, code = require_admin()
    if error: return error, code
    
    products = Product.query.all()
    total_products = len(products)
    total_stock_units = sum(p.stock for p in products)
    inventory_valuation = sum(float(p.price) * p.stock for p in products)
    
    categories = Product.get_categories()
    category_breakdown = []
    for cat in categories:
        cat_prods = [p for p in products if p.category == cat]
        cat_stock = sum(p.stock for p in cat_prods)
        cat_val = sum(float(p.price) * p.stock for p in cat_prods)
        category_breakdown.append({
            'category': cat,
            'product_count': len(cat_prods),
            'total_stock': cat_stock,
            'valuation': cat_val
        })
        
    low_stock_items = [serialize_product(p) for p in products if 0 < p.stock <= 5]
    out_of_stock_items = [serialize_product(p) for p in products if p.stock == 0]
    
    return jsonify({
        'total_products': total_products,
        'total_stock_units': total_stock_units,
        'inventory_valuation': inventory_valuation,
        'category_breakdown': category_breakdown,
        'low_stock_items': low_stock_items,
        'out_of_stock_items': out_of_stock_items
    })

@api_bp.route('/admin/categories', methods=['GET'])
def api_admin_categories_list():
    user, error, code = require_admin()
    if error: return error, code
    
    categories = Product.get_categories()
    result = []
    for cat in categories:
        prods = Product.query.filter_by(category=cat).all()
        result.append({
            'name': cat,
            'product_count': len(prods),
            'total_stock': sum(p.stock for p in prods),
            'avg_price': sum(p.price for p in prods) / len(prods) if prods else 0
        })
    return jsonify(result)


# Auth
@api_bp.route('/auth/register', methods=['POST'])
def api_register():
    data = request.get_json()
    if not data or not data.get('username') or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing required fields'}), 400
    if User.get_by_username(data['username']):
        return jsonify({'error': 'Username already exists'}), 400
    if User.get_by_email(data['email']):
        return jsonify({'error': 'Email already exists'}), 400
    user = User.create(
        username=data['username'],
        email=data['email'],
        password=data['password'],
        full_name=data.get('full_name', ''),
        phone=data.get('phone', ''),
        address=data.get('address', '')
    )
    return jsonify({'id': user.id, 'username': user.username, 'email': user.email, 'full_name': user.full_name}), 201

@api_bp.route('/auth/login', methods=['POST'])
def api_login():
    data = request.get_json()
    user = User.get_by_username(data.get('username', ''))
    if user and user.check_password(data.get('password', '')):
        return jsonify({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'full_name': user.full_name,
            'role': user.role
        })
    return jsonify({'error': 'Invalid credentials'}), 401

@api_bp.route('/auth/me')
def api_current_user():
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    user = User.get_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'id': user.id, 'username': user.username, 'email': user.email, 'full_name': user.full_name, 'role': user.role})

# Cart
@api_bp.route('/cart', methods=['GET'])
def api_get_cart():
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    items = Cart.get_items(user_id)
    total = Cart.get_total(user_id)
    return jsonify({'items': items, 'total': total, 'count': len(items)})

@api_bp.route('/cart', methods=['POST'])
def api_add_to_cart():
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)
    if not product_id:
        return jsonify({'error': 'product_id required'}), 400
    product = Product.get_by_id(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    if product.stock < quantity:
        return jsonify({'error': 'Insufficient stock'}), 400
    Cart.add_item(user_id, product_id, quantity)
    return jsonify({'success': True, 'count': Cart.get_count(user_id)})

@api_bp.route('/cart/<int:item_id>', methods=['PUT'])
def api_update_cart(item_id):
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    data = request.get_json()
    quantity = data.get('quantity', 1)
    Cart.update_quantity(item_id, user_id, quantity)
    return jsonify({'success': True, 'total': Cart.get_total(user_id)})

@api_bp.route('/cart/<int:item_id>', methods=['DELETE'])
def api_remove_from_cart(item_id):
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    Cart.remove_item(item_id, user_id)
    return jsonify({'success': True, 'count': Cart.get_count(user_id)})

@api_bp.route('/cart/clear', methods=['POST'])
def api_clear_cart():
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    Cart.clear_cart(user_id)
    return jsonify({'success': True})

# Orders - Customer
@api_bp.route('/orders', methods=['GET'])
def api_get_orders():
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    orders = Order.get_by_user(user_id)
    return jsonify([{
        'id': o.id,
        'order_number': o.order_number,
        'total_amount': o.total_amount,
        'status': o.status,
        'payment_method': o.payment_method,
        'shipping_address': o.shipping_address,
        'order_date': o.order_date.isoformat() if o.order_date else None,
        'items': o.get_items()
    } for o in orders])

@api_bp.route('/orders', methods=['POST'])
def api_create_order():
    try:
        user_id = request.headers.get('X-User-ID', type=int)
        data = request.get_json()
        payment_method = data.get('payment_method', 'card')
        shipping_address = data.get('shipping_address', '')
        guest_name = data.get('guest_name', '')
        guest_phone = data.get('guest_phone', '')
        guest_email = data.get('guest_email', '')

        if not user_id:
            guest_user = None
            try:
                guest_user = User.create(
                    username='guest_' + str(uuid.uuid4())[:8],
                    email=f'guest_{uuid.uuid4().hex[:8]}@example.com',
                    password=uuid.uuid4().hex,
                    full_name=guest_name or 'Guest',
                    phone=guest_phone,
                    role='guest'
                )
            except Exception:
                pass
            if not guest_user:
                guest_user = User.get_by_username('guest')
                if not guest_user:
                    return jsonify({'error': 'Failed to create guest account. Please try again or contact support.'}), 500
            user_id = guest_user.id
            cart_items = data.get('cart_items', [])
        else:
            cart_items = Cart.get_items(user_id)

        if not cart_items:
            return jsonify({'error': 'Cart is empty'}), 400
        items = [{'product_id': item['product_id'], 'quantity': item['quantity'], 'price': item['price']} for item in cart_items]
        order = Order.create(user_id=user_id, items=items, payment_method=payment_method, shipping_address=shipping_address)
        if not data.get('guest_name'):
            Cart.clear_cart(user_id)
        return jsonify({'id': order.id, 'order_number': order.order_number, 'total_amount': order.total_amount, 'status': order.status}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/orders/<int:order_id>')
def api_get_order(order_id):
    user_id = request.headers.get('X-User-ID', type=int)
    if not user_id:
        return jsonify({'error': 'Unauthorized'}), 401
    order = Order.get_by_id(order_id)
    if not order or order.user_id != user_id:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify({
        'id': order.id,
        'order_number': order.order_number,
        'total_amount': order.total_amount,
        'status': order.status,
        'payment_method': order.payment_method,
        'shipping_address': order.shipping_address,
        'order_date': order.order_date.isoformat() if order.order_date else None,
        'items': order.get_items()
    })

# Admin - Orders
@api_bp.route('/admin/orders')
def api_admin_orders():
    user, error, code = require_admin()
    if error: return error, code
    orders = Order.get_all()
    result = []
    for o in orders:
        result.append({
            'id': o.id,
            'order_number': o.order_number,
            'total_amount': o.total_amount,
            'status': o.status,
            'payment_method': o.payment_method,
            'shipping_address': o.shipping_address,
            'order_date': o.order_date.isoformat() if o.order_date else None,
            'user_id': o.user_id,
            'items': o.get_items()
        })
    return jsonify(result)

@api_bp.route('/admin/orders/<int:order_id>/status', methods=['POST'])
def api_admin_update_order_status(order_id):
    user, error, code = require_admin()
    if error: return error, code
    order = Order.get_by_id(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    data = request.get_json()
    status = data.get('status')
    if status not in ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']:
        return jsonify({'error': 'Invalid status'}), 400
    order.status = status
    if data.get('admin_message'):
        order.admin_message = data.get('admin_message')
    db.session.commit()
    return jsonify({'success': True, 'status': order.status})

# Admin - Customers
@api_bp.route('/admin/customers')
def api_admin_customers():
    user, error, code = require_admin()
    if error: return error, code
    customers = User.query.filter_by(role='customer').all()
    result = []
    for c in customers:
        result.append({
            'id': c.id,
            'username': c.username,
            'email': c.email,
            'full_name': c.full_name,
            'phone': c.phone,
            'address': c.address,
            'created_at': c.created_at.isoformat() if c.created_at else None
        })
    return jsonify(result)

@api_bp.route('/admin/create-admin', methods=['POST'])
def api_admin_create_admin():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    full_name = data.get('full_name', '')
    
    if not username or not email or not password:
        return jsonify({'error': 'Missing required fields'}), 400
    
    if User.get_by_username(username):
        return jsonify({'error': 'Username already exists'}), 400
    if User.get_by_email(email):
        return jsonify({'error': 'Email already exists'}), 400
    
    admin = User.create(
        username=username,
        email=email,
        password=password,
        full_name=full_name,
        role='admin'
    )
    return jsonify({'id': admin.id, 'username': admin.username, 'email': admin.email, 'role': admin.role}), 201
