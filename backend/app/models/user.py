from flask_login import UserMixin
from app import db, login_manager
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

class User(UserMixin, db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    role = db.Column(db.String(20), default='customer')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    orders = db.relationship('Order', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password, password)
    
    @staticmethod
    def get_by_id(user_id):
        return User.query.get(user_id)
    
    @staticmethod
    def get_by_username(username):
        return User.query.filter_by(username=username).first()
    
    @staticmethod
    def get_by_email(email):
        return User.query.filter_by(email=email).first()
    
    @staticmethod
    def create(username, email, password, full_name=None, phone=None, address=None, role='customer'):
        user = User(
            username=username,
            email=email,
            full_name=full_name,
            phone=phone,
            address=address,
            role=role
        )
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        return user
    
    def get_orders(self, limit=None):
        from app.models.order import Order
        query = Order.query.filter_by(user_id=self.id).order_by(Order.order_date.desc())
        if limit:
            query = query.limit(limit)
        return query.all()
    
    def get_cart_count(self):
        from app.models.cart import Cart
        return Cart.query.filter_by(user_id=self.id).count()
    
    def get_cart_items(self):
        from app.models.cart import Cart
        from app.models.product import Product
        return db.session.query(Cart, Product).join(Product).filter(Cart.user_id == self.id).all()
    
    def get_cart_total(self):
        from app.models.cart import Cart
        from app.models.product import Product
        result = db.session.query(db.func.sum(Cart.quantity * Product.price)).join(Product).filter(Cart.user_id == self.id).scalar()
        return result or 0