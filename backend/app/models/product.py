from app import db
from datetime import datetime
from app.utils.helpers import save_uploaded_file

class Product(db.Model):
    __tablename__ = 'products'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50))
    size = db.Column(db.String(20))
    color = db.Column(db.String(30))
    stock = db.Column(db.Integer, default=0)
    image_url = db.Column(db.String(255))  # Main/primary image
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    order_items = db.relationship('OrderItem', backref='product', lazy=True)
    images = db.relationship('ProductImage', backref='product', lazy=True, cascade='all, delete-orphan')

    @staticmethod
    def get_all(category=None, search=None, limit=None):
        query = Product.query.filter(Product.stock > 0)
        if category:
            query = query.filter_by(category=category)
        if search:
            query = query.filter(
                db.or_(
                    Product.name.contains(search),
                    Product.description.contains(search),
                    Product.category.contains(search)
                )
            )
        query = query.order_by(Product.created_at.desc())
        if limit:
            query = query.limit(limit)
        return query.all()

    @staticmethod
    def get_categories():
        return [row[0] for row in db.session.query(Product.category).distinct().all() if row[0]]

    @staticmethod
    def get_by_id(product_id):
        return Product.query.get(product_id)

    @staticmethod
    def create(name, description, price, category, size, color, stock, image=None, image_url=None, upload_folder='static/uploads'):
        # Handle image upload
        final_image_url = image_url
        if image:
            saved_filename = save_uploaded_file(image, upload_folder)
            if saved_filename:
                final_image_url = saved_filename
        
        product = Product(
            name=name,
            description=description,
            price=price,
            category=category,
            size=size,
            color=color,
            stock=stock,
            image_url=final_image_url
        )
        db.session.add(product)
        db.session.commit()
        return product

    def get_primary_image(self):
        """Get the primary image URL (main image or first additional image)"""
        if self.image_url:
            return self.image_url
        if self.images:
            return self.images[0].image_url
        return None

    def get_all_images(self):
        """Get all images for this product including the main image"""
        images = []
        if self.image_url:
            images.append({
                'url': self.image_url,
                'alt': self.name,
                'is_primary': True
            })
        for img in self.images:
            images.append({
                'url': img.image_url,
                'alt': img.alt_text or self.name,
                'is_primary': False
            })
        return images

    def update(self, name, description, price, category, size, color, stock, image=None, image_url=None, upload_folder='static/uploads'):
        self.name = name
        self.description = description
        self.price = price
        self.category = category
        self.size = size
        self.color = color
        self.stock = stock
        
        if image:
            saved_filename = save_uploaded_file(image, upload_folder)
            if saved_filename:
                self.image_url = saved_filename
        elif image_url is not None:
            self.image_url = image_url
        
        db.session.commit()

    def set_stock(self, new_stock):
        self.stock = max(0, int(new_stock))
        db.session.commit()

    def update_stock(self, quantity):
        self.stock = max(0, self.stock - quantity)
        db.session.commit()

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'category': self.category,
            'size': self.size,
            'color': self.color,
            'stock': self.stock,
            'image_url': self.image_url,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
