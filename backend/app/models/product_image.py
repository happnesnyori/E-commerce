from app import db
from datetime import datetime
from app.utils.helpers import save_uploaded_file

class ProductImage(db.Model):
    __tablename__ = 'product_images'

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    image_url = db.Column(db.String(255), nullable=False)
    display_order = db.Column(db.Integer, default=0)
    alt_text = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    @staticmethod
    def create(product_id, image=None, image_url=None, alt_text='', display_order=0, upload_folder='static/uploads'):
        """Create a new product image"""
        final_image_url = image_url
        if image:
            saved_filename = save_uploaded_file(image, upload_folder)
            if saved_filename:
                final_image_url = saved_filename

        if final_image_url:
            product_image = ProductImage(
                product_id=product_id,
                image_url=final_image_url,
                alt_text=alt_text,
                display_order=display_order
            )
            db.session.add(product_image)
            db.session.commit()
            return product_image
        return None

    @staticmethod
    def get_by_product_id(product_id):
        """Get all images for a product ordered by display_order"""
        return ProductImage.query.filter_by(product_id=product_id).order_by(ProductImage.display_order).all()

    def delete(self):
        """Delete the image file and database record"""
        import os
        # Delete the actual file
        if self.image_url:
            file_path = os.path.join('static', 'uploads', self.image_url)
            if os.path.exists(file_path):
                os.remove(file_path)

        db.session.delete(self)
        db.session.commit()