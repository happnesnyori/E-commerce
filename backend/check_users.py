import sys
sys.path.insert(0, '.')
from app import create_app, db
from app.models.user import User

app = create_app()
with app.app_context():
    users = User.query.all()
    if not users:
        print('No users found in database')
    else:
        for u in users:
            print(f'ID: {u.id}, Username: {u.username}, Role: {u.role}, Email: {u.email}')
