from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager
from flask_cors import CORS
from config import Config
import os

# Initialize extensions
db = SQLAlchemy()
login_manager = LoginManager()

def create_app(config_class=Config):
    app = Flask(__name__, template_folder='templates', static_folder=os.path.join(os.path.dirname(__file__), '..', 'static'))
    app.config.from_object(config_class)
    
    # Initialize extensions with app
    db.init_app(app)
    login_manager.init_app(app)
    login_manager.login_message = 'Please login to access this page'
    
    # Enable CORS for API routes
    CORS(app)
    
    # Import models to ensure they are registered with SQLAlchemy
    from app import models
    # Explicitly import all models to ensure proper mapper initialization
    from app.models import User, Product, ProductImage, Order, OrderItem, Cart
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    # Import and register blueprints
    from app.views.main import main_bp
    from app.views.api import api_bp
    
    app.register_blueprint(main_bp)
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # Create upload folder if it doesn't exist
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    return app