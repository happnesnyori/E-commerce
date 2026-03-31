from app import create_app, db
from app.models.user import User
from app.models.product import Product
from app.models.category import Category

app = create_app()

with app.app_context():
    # Create tables
    db.create_all()
    
    # Create admin user
    if not User.query.filter_by(username='admin').first():
        admin = User.create(
            username='admin',
            email='admin@clothesstore.com',
            password='admin123',
            full_name='Administrator',
            role='admin'
        )
        print("Admin user created")
    
    # Create sample categories
    if Category.query.count() == 0:
        default_categories = ['T-Shirts', 'Jeans', 'Hoodies', 'Dresses', 'Jackets', 'Pants', 'Shirts', 'Shoes', 'Accessories']
        for cat in default_categories:
            Category.create(cat)
        print('Default categories created')

    # Create sample products
    if Product.query.count() == 0:
        products = [
            Product(name='Classic T-Shirt', description='Comfortable cotton t-shirt', price=19.99, category='T-Shirts', size='M', color='White', stock=50, image_url='tshirt1.jpg'),
            Product(name='Denim Jeans', description='High-quality denim jeans', price=79.99, category='Pants', size='32', color='Blue', stock=30, image_url='jeans1.jpg'),
            Product(name='Running Shoes', description='Comfortable running shoes', price=129.99, category='Shoes', size='10', color='Black', stock=20, image_url='shoes1.jpg'),
            Product(name='Winter Jacket', description='Warm winter jacket', price=149.99, category='Jackets', size='L', color='Black', stock=15, image_url='jacket1.jpg'),
            Product(name='Casual Hoodie', description='Comfortable casual hoodie', price=49.99, category='Hoodies', size='M', color='Gray', stock=25, image_url='hoodie1.jpg'),
            Product(name='Summer Dress', description='Light summer dress', price=39.99, category='Dresses', size='S', color='Floral', stock=40, image_url='dress1.jpg'),
            Product(name='Leather Boots', description='Stylish leather boots', price=199.99, category='Shoes', size='9', color='Brown', stock=10, image_url='boots1.jpg'),
            Product(name='Baseball Cap', description='Classic baseball cap', price=24.99, category='Accessories', size='One Size', color='Navy', stock=60, image_url='cap1.jpg'),
        ]
        
        for product in products:
            db.session.add(product)
        
        db.session.commit()
        print("Sample products created")
    
    print("Database initialized successfully!")