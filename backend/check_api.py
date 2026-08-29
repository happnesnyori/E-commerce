import sys
sys.path.insert(0, '.')
import requests

# Check products API
resp = requests.get('http://localhost:5000/api/products?limit=8')
print('Products status:', resp.status_code)
if resp.status_code == 200:
    data = resp.json()
    print('Products count:', len(data))
    if data:
        print('First product:', data[0].get('name'), '-', data[0].get('price'))
else:
    print('Error:', resp.text)

# Check categories API
resp2 = requests.get('http://localhost:5000/api/products/categories')
print('Categories status:', resp2.status_code)
if resp2.status_code == 200:
    print('Categories:', resp2.json())
