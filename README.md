# Clothes Store E-Commerce Platform

A full-featured e-commerce web application built with Flask for managing an online clothing store. The application supports user authentication, product management, shopping cart functionality, order processing, and an admin dashboard.

## Features

### Customer Features
- User registration and authentication
- Browse products by category
- Search products
- Add products to cart
- Checkout and order placement
- Order history and tracking
- Product reviews and ratings

### Admin Features
- Admin dashboard with analytics
- Product management (add, edit, delete)
- Category management
- Order management and status updates
- Customer management
- Inventory management

### General Features
- Responsive design with Bootstrap
- Secure user authentication
- SQLite database with SQLAlchemy ORM
- File upload for product images
- Email notifications (configurable)
- Session-based shopping cart

## Technologies Used

- **Backend**: Python Flask
- **Database**: SQLite with SQLAlchemy
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **Authentication**: Flask-Login
- **Forms**: Flask-WTF
- **File Handling**: Werkzeug
- **Environment**: Python virtual environment

## Project Structure

```
clothes_store/
├── app/                          # Main application package
│   ├── __init__.py              # Flask app factory
│   ├── models/                  # Database models
│   │   ├── __init__.py
│   │   ├── user.py              # User model
│   │   ├── product.py           # Product model
│   │   ├── product_image.py     # Product image model
│   │   ├── category.py          # Category model
│   │   ├── order.py             # Order and OrderItem models
│   │   ├── cart.py              # Shopping cart model
│   │   └── message.py           # Message model
│   ├── views/                   # Route handlers (Blueprints)
│   │   ├── __init__.py
│   │   ├── main.py              # Main routes (home, products)
│   │   ├── auth.py              # Authentication routes
│   │   ├── customer.py          # Customer dashboard routes
│   │   └── admin.py             # Admin panel routes
│   ├── forms/                   # WTForms classes
│   │   ├── __init__.py
│   │   ├── auth_forms.py        # Login/Register forms
│   │   ├── product_forms.py     # Product management forms
│   │   └── order_forms.py       # Order forms
│   └── utils/                   # Utility functions
│       ├── __init__.py
│       ├── decorators.py        # Custom decorators
│       ├── helpers.py           # Helper functions
│       └── validators.py        # Custom validators
├── templates/                   # Jinja2 templates
│   ├── base.html                # Base template
│   ├── index.html               # Home page
│   ├── login.html               # Login page
│   ├── register.html            # Registration page
│   ├── contact.html             # Contact page
│   ├── about.html               # About page
│   ├── admin/                   # Admin templates
│   │   ├── dashboard.html
│   │   ├── products.html
│   │   ├── add_product.html
│   │   ├── edit_product.html
│   │   ├── categories.html
│   │   ├── orders.html
│   │   ├── order_detail.html
│   │   ├── customers.html
│   │   └── customer_detail.html
│   └── customer/                # Customer templates
│       ├── dashboard.html
│       ├── products.html
│       ├── product_detail.html
│       ├── cart.html
│       ├── checkout.html
│       ├── orders.html
│       ├── order_detail.html
│       └── order_confirmation.html
├── static/                      # Static files
│   ├── css/
│   │   └── style.css            # Custom styles
│   ├── js/
│   │   └── main.js              # Custom JavaScript
│   └── uploads/                 # Uploaded product images
├── instance/                    # Instance-specific data
│   └── db.sqlite3               # SQLite database
├── myvenv/                      # Python virtual environment
├── config.py                    # Configuration settings
├── run.py                       # Application entry point
├── init_db.py                   # Database initialization script
├── requirements.txt             # Python dependencies
└── README.md                    # This file
```

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package installer)

### Setup Instructions

1. **Clone the repository** (if applicable):
   ```bash
   git clone <repository-url>
   cd clothes_store
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv myvenv
   ```

3. **Activate the virtual environment**:
   - Windows:
     ```bash
     myvenv\Scripts\activate
     ```
   - macOS/Linux:
     ```bash
     source myvenv/bin/activate
     ```

4. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure the application**:
   - Update `config.py` with your settings (database URL, secret key, etc.)
   - Create a `.env` file for sensitive configuration if needed

6. **Initialize the database**:
   ```bash
   python init_db.py
   ```
   This will create the database tables and populate with sample data including an admin user.

7. **Run the application**:
   ```bash
   python run.py
   ```

8. **Access the application**:
   Open your browser and go to `http://localhost:5000`

### Default Admin Credentials
- Username: `admin`
- Password: `admin123`

## Usage

### For Customers
1. Register a new account or login
2. Browse products on the home page
3. Use search and category filters
4. View product details
5. Add items to cart
6. Proceed to checkout
7. Complete order and track status

### For Admins
1. Login with admin credentials
2. Access admin dashboard at `/admin`
3. Manage products, categories, orders, and customers
4. View analytics and reports

## Configuration

The application uses `config.py` for configuration. Key settings include:

- `SECRET_KEY`: Flask secret key for sessions
- `SQLALCHEMY_DATABASE_URI`: Database connection string
- `UPLOAD_FOLDER`: Directory for uploaded images
- `ALLOWED_EXTENSIONS`: Permitted file types for uploads
- `MAIL_*`: Email configuration for notifications

## Database Schema

The application uses the following main entities:
- **Users**: Customer and admin accounts
- **Products**: Clothing items with details, pricing, inventory
- **Categories**: Product categorization
- **Orders**: Purchase records with order items
- **Cart**: Shopping cart items (session-based)
- **Messages**: Customer support messages

## API Endpoints

The application provides RESTful endpoints for:
- User authentication
- Product browsing and search
- Cart management
- Order processing
- Admin operations

## Development

### Running in Debug Mode
Set `DEBUG = True` in `config.py` for development features.

### Database Migrations
For schema changes, update the models and run:
```bash
python init_db.py
```

### Adding New Features
1. Create models in `app/models/`
2. Add forms in `app/forms/`
3. Implement routes in appropriate blueprint
4. Create templates in `templates/`

## Testing

Run tests with:
```bash
python -m pytest
```

## Deployment

### Production Considerations
- Set `DEBUG = False`
- Use a production WSGI server (gunicorn, uwsgi)
- Configure proper database (PostgreSQL recommended)
- Set up proper file storage for images
- Configure email service
- Use environment variables for secrets

### Docker Deployment
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "run.py"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@clothesstore.com or create an issue in the repository.

## Changelog

### Version 1.0.0
- Initial release
- Basic e-commerce functionality
- User authentication
- Admin panel
- Shopping cart and checkout</content>
<parameter name="filePath">f:\clothes_store\README.md