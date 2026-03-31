from app import db
import uuid
from datetime import datetime

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    order_number = db.Column(db.String(50), unique=True, nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')
    payment_method = db.Column(db.String(50))
    shipping_address = db.Column(db.Text)
    order_date = db.Column(db.DateTime, default=datetime.utcnow)
    admin_message = db.Column(db.Text)
    
    # Relationships
    items = db.relationship('OrderItem', backref='order', lazy=True)
    
    @staticmethod
    def create(user_id, items, payment_method, shipping_address):
        order_number = str(uuid.uuid4())[:8].upper()
        total_amount = sum(item['price'] * item['quantity'] for item in items)
        
        order = Order(
            user_id=user_id,
            order_number=order_number,
            total_amount=total_amount,
            payment_method=payment_method,
            shipping_address=shipping_address
        )
        
        db.session.add(order)
        db.session.flush()  # Get order.id
        
        # Create order items
        for item in items:
            order_item = OrderItem(
                order_id=order.id,
                product_id=item['product_id'],
                quantity=item['quantity'],
                price=item['price']
            )
            db.session.add(order_item)
            
            # Update product stock
            from app.models.product import Product
            product = Product.query.get(item['product_id'])
            if product:
                product.update_stock(item['quantity'])
        
        db.session.commit()
        return order
    
    @staticmethod
    def get_by_user(user_id, status=None):
        query = Order.query.filter_by(user_id=user_id)
        if status:
            query = query.filter_by(status=status)
        return query.order_by(Order.order_date.desc()).all()
    
    @staticmethod
    def get_all(status=None):
        query = Order.query
        if status:
            query = query.filter_by(status=status)
        return query.order_by(Order.order_date.desc()).all()
    
    @staticmethod
    def get_by_id(order_id):
        return Order.query.get(order_id)
    
    def get_items(self):
        from app.models.product import Product
        results = db.session.query(OrderItem, Product).join(Product).filter(OrderItem.order_id == self.id).all()

        items = []
        for order_item, product in results:
            items.append({
                'id': order_item.id,
                'product_id': product.id,
                'name': product.name,
                'quantity': order_item.quantity,
                'price': order_item.price,
                'image_url': product.image_url,
            })

        return items

class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)