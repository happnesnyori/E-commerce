from app import db
from app.models.product import Product

class Cart(db.Model):
    __tablename__ = 'cart'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantity = db.Column(db.Integer, default=1)

    @staticmethod
    def add_item(user_id, product_id, quantity=1):
        cart_item = Cart.query.filter_by(user_id=user_id, product_id=product_id).first()
        if cart_item:
            cart_item.quantity += quantity
        else:
            cart_item = Cart(user_id=user_id, product_id=product_id, quantity=quantity)
            db.session.add(cart_item)
        db.session.commit()
        return True

    @staticmethod
    def get_items(user_id):
        results = db.session.query(Cart, Product).join(Product).filter(Cart.user_id == user_id).all()
        
        # Convert to list of dictionaries for easier template access
        cart_items = []
        for cart_item, product in results:
            cart_items.append({
                'id': cart_item.id,
                'quantity': cart_item.quantity,
                'name': product.name,
                'price': product.price,
                'image_url': product.image_url,
                'stock': product.stock,
                'product_id': product.id
            })
        
        return cart_items

    @staticmethod
    def update_quantity(cart_id, user_id, quantity):
        cart_item = Cart.query.filter_by(id=cart_id, user_id=user_id).first()
        if not cart_item:
            return False
        if quantity <= 0:
            db.session.delete(cart_item)
        else:
            cart_item.quantity = quantity
        db.session.commit()
        return True

    @staticmethod
    def remove_item(cart_id, user_id):
        cart_item = Cart.query.filter_by(id=cart_id, user_id=user_id).first()
        if not cart_item:
            return False
        db.session.delete(cart_item)
        db.session.commit()
        return True

    @staticmethod
    def clear_cart(user_id):
        Cart.query.filter_by(user_id=user_id).delete()
        db.session.commit()

    @staticmethod
    def get_count(user_id):
        return Cart.query.filter_by(user_id=user_id).count()

    @staticmethod
    def get_total(user_id):
        total = db.session.query(db.func.sum(Cart.quantity * Product.price)).join(Product).filter(Cart.user_id == user_id).scalar()
        return total or 0