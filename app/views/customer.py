from flask import Blueprint, render_template, request, flash, redirect, url_for, session
from app.utils.decorators import login_required, customer_required
from app.models.user import User
from app.models.product import Product
from app.models.cart import Cart
from app.models.order import Order
from app.models.message import Message
from app.forms.order_forms import CheckoutForm

customer_bp = Blueprint('customer', __name__)

@customer_bp.route('/dashboard')
@login_required
@customer_required
def dashboard():
    """Customer dashboard"""
    user = User.get_by_id(session['user_id'])
    recent_orders = user.get_orders(limit=5)
    cart_count = user.get_cart_count()
    
    return render_template('customer/dashboard.html', 
                         customer=user, 
                         recent_orders=recent_orders,
                         cart_count=cart_count)

@customer_bp.route('/add-to-cart/<int:product_id>', methods=['POST'])
@login_required
@customer_required
def add_to_cart(product_id):
    """Add product to cart"""
    quantity = int(request.form.get('quantity', 1))
    
    product = Product.get_by_id(product_id)
    
    if not product:
        flash('Product not found', 'danger')
        return redirect(url_for('main.products'))
    
    if product.stock < quantity:
        flash('Insufficient stock', 'danger')
        return redirect(url_for('main.products'))
    
    Cart.add_item(session['user_id'], product_id, quantity)
    
    flash('Product added to cart!', 'success')
    
    # Check if AJAX request
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return {'success': True}
    
    return redirect(url_for('customer.view_cart'))

@customer_bp.route('/cart')
@login_required
@customer_required
def view_cart():
    """View shopping cart"""
    cart_items = Cart.get_items(session['user_id'])
    total = Cart.get_total(session['user_id'])
    
    return render_template('customer/cart.html', cart_items=cart_items, total=total)

@customer_bp.route('/update-cart/<int:item_id>', methods=['POST'])
@login_required
@customer_required
def update_cart(item_id):
    """Update cart item quantity"""
    quantity = int(request.form.get('quantity', 1))
    
    Cart.update_quantity(item_id, session['user_id'], quantity)
    
    return redirect(url_for('customer.view_cart'))

@customer_bp.route('/remove-from-cart/<int:item_id>')
@login_required
@customer_required
def remove_from_cart(item_id):
    """Remove item from cart"""
    Cart.remove_item(item_id, session['user_id'])
    flash('Item removed from cart', 'success')
    return redirect(url_for('customer.view_cart'))

@customer_bp.route('/checkout', methods=['GET', 'POST'])
@login_required
@customer_required
def checkout():
    """Checkout process"""
    form = CheckoutForm()
    user = User.get_by_id(session['user_id'])
    total = Cart.get_total(session['user_id'])
    
    if Cart.get_count(session['user_id']) == 0:
        flash('Your cart is empty', 'danger')
        return redirect(url_for('customer.view_cart'))
    
    if form.validate_on_submit():
        order = Order.create_from_cart(
            user_id=session['user_id'],
            payment_method=form.payment_method.data,
            shipping_address=form.shipping_address.data
        )
        
        if order:
            flash('Order placed successfully!', 'success')
            return redirect(url_for('customer.order_confirmation', order_id=order.id))
        else:
            flash('Order failed. Please try again.', 'danger')
    
    return render_template('customer/checkout.html', user=user, total=total, form=form)

@customer_bp.route('/order-confirmation/<int:order_id>')
@login_required
@customer_required
def order_confirmation(order_id):
    """Order confirmation page"""
    order = Order.get_by_id(order_id)
    
    if not order or order.user_id != session['user_id']:
        flash('Order not found', 'danger')
        return redirect(url_for('customer.dashboard'))
    
    items = order.get_items()
    
    return render_template('customer/order_confirmation.html', order=order, items=items)

@customer_bp.route('/orders')
@login_required
@customer_required
def orders():
    """Customer order history"""
    user = User.get_by_id(session['user_id'])
    orders = user.get_orders()
    
    return render_template('customer/orders.html', orders=orders)

@customer_bp.route('/order/<int:order_id>')
@login_required
@customer_required
def order_detail(order_id):
    """View specific order details"""
    order = Order.get_by_id(order_id)
    
    if not order or order.user_id != session['user_id']:
        flash('Order not found', 'danger')
        return redirect(url_for('customer.orders'))
    
    items = order.get_items()
    messages = Message.get_by_order(order.id)
    formatted_messages = [{'sender': sender.full_name, 'message': m.message, 'sent_date': m.sent_date} for m, sender in messages] if messages else []

    return render_template('customer/order_detail.html', order=order, items=items, messages=formatted_messages)