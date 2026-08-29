import requests
import json

url = 'http://localhost:5000/api/orders'
headers = {'Content-Type': 'application/json'}
data = {
    'payment_method': 'mpesa',
    'shipping_address': 'Test Address, Test City, 12345',
    'guest_name': 'Test User',
    'guest_email': 'test@example.com',
    'guest_phone': '255712345678',
    'cart_items': [
        {'product_id': 1, 'quantity': 1, 'price': 89.00}
    ]
}

try:
    response = requests.post(url, headers=headers, json=data)
    print(f'Status: {response.status_code}')
    print(f'Response: {response.text}')
except Exception as e:
    print(f'Error: {e}')
