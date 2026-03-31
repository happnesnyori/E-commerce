from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager
from config import Config
import os

# Initialize extensions
db = SQLAlchemy()
login_manager = LoginManager()

def create_app(config_class=Config):
    app = Flask(__name__, template_folder='../templates', static_folder='../static')
    app.config.from_object(config_class)
    
    # Initialize extensions with app
    db.init_app(app)
    login_manager.init_app(app)
    login_manager.login_view = 'auth.login'
    login_manager.login_message = 'Please login to access this page'
    
    # Import models to ensure they are registered with SQLAlchemy
    from app import models
    # Explicitly import all models to ensure proper mapper initialization
    from app.models import User, Product, ProductImage, Order, OrderItem, Cart, Message
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    # Import and register blueprints
    from app.views.main import main_bp
    from app.views.auth import auth_bp
    from app.views.customer import customer_bp
    from app.views.admin import admin_bp
    
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(customer_bp, url_prefix='/customer')
    app.register_blueprint(admin_bp, url_prefix='/admin')
    
    # Create upload folder if it doesn't exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    return app