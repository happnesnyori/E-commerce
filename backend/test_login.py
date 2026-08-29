import requests
import json

try:
    resp = requests.post('http://localhost:5000/api/auth/login', json={
        'username': 'admin',
        'password': 'admin123'
    })
    print('Status:', resp.status_code)
    print('Response:', resp.text)
except Exception as e:
    print('Error:', e)
