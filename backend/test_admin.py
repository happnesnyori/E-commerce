import sys
sys.path.insert(0, '.')
import requests

# Test admin login
resp = requests.post('http://localhost:5000/api/auth/login', json={
    'username': 'admin',
    'password': 'admin123'
})
print('Login status:', resp.status_code)
print('Login response:', resp.json())

# Test admin products list
if resp.status_code == 200:
    token = resp.json()['id']
    headers = {'X-User-ID': str(token)}
    resp2 = requests.get('http://localhost:5000/api/admin/products', headers=headers)
    print('Admin products status:', resp2.status_code)
    print('Admin products count:', len(resp2.json()) if resp2.status_code == 200 else 'N/A')
