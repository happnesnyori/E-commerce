from flask import Blueprint, render_template, request, flash, redirect, url_for, session, jsonify
from app.utils.decorators import admin_required
from app.models.user import User
from app.models.product import Product
from app.models.order import Order
from app.models.message import Message
from app.forms.product_forms import ProductForm
from app.forms.order_forms import UpdateOrderForm
from app import db

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/dashboard')
@admin_required
def dashboard():
    """Admin dashboard with statistics"""
    # Get statistics
    total_orders = Order.query.count()
    total_products = Product.query.count()
    total_customers = User.query.filter_by(role='customer').count()
    
    # Total revenue from delivered orders
    from sqlalchemy import func
    result = db.session.query(func.sum(Order.total_amount)).filter(Order.status == 'delivered').scalar()
    total_revenue = result if result else 0
    
    # Get recent orders
    order_user_pairs = db.session.query(Order, User).join(User).order_by(Order.order_date.desc()).limit(5).all()
    
    # Create enhanced order objects with user info
    recent_orders = []
    for order, user in order_user_pairs:
        enhanced_order = type('EnhancedOrder', (), {
            'id': order.id,
            'order_number': order.order_number,
            'total_amount': order.total_amount,
            'status': order.status,
            'order_date': order.order_date,
            'full_name': user.full_name,
            'user_id': user.id
        })()
        recent_orders.append(enhanced_order)
    
    return render_template('admin/dashboard.html', 
                         total_orders=total_orders,
                         total_products=total_products,
                         total_customers=total_customers,
                         total_revenue=total_revenue,
                         recent_orders=recent_orders)

@admin_bp.route('/orders')
@admin_required
def orders():
    """List all orders"""
    status = request.args.get('status', '')
    orders = Order.get_all(status=status)
    
    # Enhance orders with customer info and item counts
    enhanced_orders = []
    for order in orders:
        user = User.get_by_id(order.user_id)
        customer_name = user.full_name if user else 'Unknown Customer'
        item_count = len(order.items) if hasattr(order, 'items') else 0
        
        enhanced_order = type('EnhancedOrder', (), {
            'id': order.id,
            'order_number': order.order_number,
            'total_amount': order.total_amount,
            'status': order.status,
            'order_date': order.order_date,
            'customer_name': customer_name,
            'item_count': item_count
        })()
        enhanced_orders.append(enhanced_order)
    
    return render_template('admin/orders.html', orders=enhanced_orders, selected_status=status)


@admin_bp.route('/order/<int:order_id>/set-status', methods=['POST'])
@admin_required
def order_set_status(order_id):
    status = request.form.get('status')
    admin_message = request.form.get('admin_message', '').strip()
    order = Order.get_by_id(order_id)

    if not order:
        flash('Order not found', 'danger')
        return redirect(url_for('admin.orders'))

    if status not in ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']:
        flash('Invalid status', 'danger')
        return redirect(url_for('admin.orders'))

    order.status = status

    if not admin_message:
        admin_message = f"Your order has been {status}."

    # Save visible admin message and store chat history
    order.admin_message = admin_message
    db.session.add(order)
    db.session.commit()

    Message.send(order.id, session['user_id'], admin_message)

    flash(f'Order #{order.order_number} set to {status} and customer notified.', 'success')
    return redirect(url_for('admin.orders'))

@admin_bp.route('/categories')
@admin_required
def categories():
    """List and manage product categories"""
    from app.models.category import Category
    categories = Category.get_all()
    return render_template('admin/categories.html', categories=categories)


@admin_bp.route('/categories/add', methods=['POST'])
@admin_required
def add_category():
    from app.models.category import Category
    name = request.form.get('name', '').strip()
    if not name:
        flash('Category name is required', 'danger')
    elif Category.get_by_name(name):
        flash('Category already exists', 'warning')
    else:
        Category.create(name)
        flash('Category added successfully', 'success')
    return redirect(url_for('admin.categories'))


@admin_bp.route('/categories/delete/<int:category_id>', methods=['POST'])
@admin_required
def delete_category(category_id):
    from app.models.category import Category
    if Category.delete(category_id):
        flash('Category deleted', 'success')
    else:
        flash('Category not found', 'danger')
    return redirect(url_for('admin.categories'))


@admin_bp.route('/order/<int:order_id>', methods=['GET', 'POST'])
@admin_required
def order_detail(order_id):
    """View and update order details"""
    # Get order with customer info
    order_tuple = db.session.query(Order, User).join(User).filter(Order.id == order_id).first()
    
    if not order_tuple:
        flash('Order not found', 'danger')
        return redirect(url_for('admin.orders'))
    
    order_data, user_data = order_tuple
    
    # Create enhanced order object with user info
    enhanced_order = type('EnhancedOrder', (), {
        'id': order_data.id,
        'order_number': order_data.order_number,
        'total_amount': order_data.total_amount,
        'status': order_data.status,
        'order_date': order_data.order_date,
        'payment_method': order_data.payment_method,
        'shipping_address': order_data.shipping_address,
        'admin_message': order_data.admin_message,
        'full_name': user_data.full_name,
        'email': user_data.email,
        'phone': user_data.phone
    })()
    
    # Get order items
    items = order_data.get_items()
    messages = Message.get_by_order(order_data.id)
    formatted_messages = [{'sender': sender.full_name, 'message': m.message, 'sent_date': m.sent_date} for m, sender in messages] if messages else []
    
    form = UpdateOrderForm()
    
    if form.validate_on_submit():
        order_data.status = form.status.data
        order_data.admin_message = form.admin_message.data
        db.session.commit()
        flash('Order updated successfully', 'success')
        return redirect(url_for('admin.orders'))
    
    # Pre-populate form
    if request.method == 'GET':
        form.status.data = order_data.status
        form.admin_message.data = order_data.admin_message
    
    return render_template('admin/order_detail.html', order=enhanced_order, items=items, form=form, messages=formatted_messages)

@admin_bp.route('/products')
@admin_required
def products():
    """List all products"""
    products = Product.query.order_by(Product.created_at.desc()).all()
    
    return render_template('admin/products.html', products=products)

@admin_bp.route('/products/add', methods=['GET', 'POST'])
@admin_required
def add_product():
    """Add new product"""
    form = ProductForm()
    
    if form.validate_on_submit():
        product = Product.create(
            name=form.name.data,
            description=form.description.data,
            price=form.price.data,
            category=form.category.data,
            size=form.size.data,
            color=form.color.data,
            stock=form.stock.data,
            image=form.image.data,
            upload_folder='static/uploads'
        )
        
        if product:
            # Handle additional images
            additional_images = request.files.getlist('additional_images')
            if additional_images:
                from app.models.product_image import ProductImage
                for i, img_file in enumerate(additional_images):
                    if img_file and img_file.filename:
                        ProductImage.create(
                            product_id=product.id,
                            image=img_file,
                            display_order=i + 1,  # Start from 1 since main image is 0
                            upload_folder='static/uploads'
                        )
            
            flash('Product added successfully!', 'success')
            return redirect(url_for('admin.products'))
        else:
            flash('Failed to add product', 'danger')
    
    return render_template('admin/add_product.html', form=form)

@admin_bp.route('/products/edit/<int:product_id>', methods=['GET', 'POST'])
@admin_required
def edit_product(product_id):
    """Edit existing product"""
    product = Product.get_by_id(product_id)
    
    if not product:
        flash('Product not found', 'danger')
        return redirect(url_for('admin.products'))
    
    form = ProductForm()
    
    if form.validate_on_submit():
        product.update(
            name=form.name.data,
            description=form.description.data,
            price=form.price.data,
            category=form.category.data,
            size=form.size.data,
            color=form.color.data,
            stock=form.stock.data,
            image=form.image.data,
            upload_folder='static/uploads'
        )
        
        # Handle additional images
        additional_images = request.files.getlist('additional_images')
        if additional_images:
            from app.models.product_image import ProductImage
            max_order = len(product.images) if product.images else 0
            for i, img_file in enumerate(additional_images):
                if img_file and img_file.filename:
                    ProductImage.create(
                        product_id=product.id,
                        image=img_file,
                        display_order=max_order + i,
                        upload_folder='static/uploads'
                    )
        
        flash('Product updated successfully!', 'success')
        return redirect(url_for('admin.products'))
    
    # Pre-populate form
    if request.method == 'GET':
        form.name.data = product.name
        form.description.data = product.description
        form.price.data = product.price
        form.category.data = product.category
        form.size.data = product.size
        form.color.data = product.color
        form.stock.data = product.stock
    
    return render_template('admin/edit_product.html', form=form, product=product)

@admin_bp.route('/products/images/delete/<int:image_id>', methods=['POST'])
@admin_required
def delete_product_image(image_id):
    """Delete a product image"""
    from app.models.product_image import ProductImage
    
    image = ProductImage.query.get(image_id)
    if not image:
        flash('Image not found', 'danger')
        return redirect(url_for('admin.products'))
    
    product_id = image.product_id
    image.delete()
    
    flash('Image deleted successfully', 'success')
    return redirect(url_for('admin.edit_product', product_id=product_id))

@admin_bp.route('/products/delete/<int:product_id>')
@admin_required
def delete_product(product_id):
    """Delete product"""
    product = Product.get_by_id(product_id)
    
    if product:
        product.delete(upload_folder='uploads')
        flash('Product deleted successfully', 'success')
    else:
        flash('Product not found', 'danger')
    
    return redirect(url_for('admin.products'))

@admin_bp.route('/customers')
@admin_required
def customers():
    """List all customers"""
    from sqlalchemy import func
    customer_rows = db.session.query(User, func.count(Order.id).label('order_count')).outerjoin(Order).filter(User.role == 'customer').group_by(User.id).order_by(User.created_at.desc()).all()

    customers = []
    for user, order_count in customer_rows:
        # attach order_count for template use
        user.total_orders = order_count
        customers.append(user)

    return render_template('admin/customers.html', customers=customers)

@admin_bp.route('/customer/<int:customer_id>')
@admin_required
def customer_detail(customer_id):
    """View customer details"""
    user = User.get_by_id(customer_id)
    
    if not user or user.role != 'customer':
        flash('Customer not found', 'danger')
        return redirect(url_for('admin.customers'))
    
    orders = user.get_orders()
    
    return render_template('admin/customer_detail.html', customer=user, orders=orders)

@admin_bp.route('/api/update-order-status', methods=['POST'])
@admin_required
def api_update_order_status():
    """API endpoint to update order status"""
    data = request.json
    order_id = data.get('order_id')
    status = data.get('status')
    
    order = Order.get_by_id(order_id)
    
    if order:
        order.update_status(status)
        return jsonify({'success': True})
    
    return jsonify({'success': False, 'error': 'Order not found'}), 404