from typing import List, Optional, Dict
from datetime import datetime
from .models import Product
from .schemas import ProductCreate, ProductUpdate

class ProductDatabase:
    def __init__(self):
        self._products: Dict[int, Product] = {}
        self._next_id = 1
        self._names = set()

    def create(self, product_data: ProductCreate) -> Product:
     
        if product_data.name in self._names:
            raise ValueError(f"Product with name '{product_data.name}' already exists")
        
        now = datetime.now()
        product = Product(
            id=self._next_id,
            name=product_data.name,
            price=product_data.price,
            in_stock=product_data.in_stock,
            created_at=now,
            updated_at=now
        )
        
        self._products[self._next_id] = product
        self._names.add(product_data.name)
        self._next_id += 1
        return product

    def get_all(self, filters: Optional[dict] = None) -> List[Product]:
        products = list(self._products.values())
        
        if filters:
            if filters.get('min_price') is not None:
                products = [p for p in products if p.price >= filters['min_price']]
            if filters.get('max_price') is not None:
                products = [p for p in products if p.price <= filters['max_price']]
            if filters.get('in_stock') is not None:
                products = [p for p in products if p.in_stock == filters['in_stock']]
        
        return products

    def get_by_id(self, product_id: int) -> Optional[Product]:
        return self._products.get(product_id)

    def update(self, product_id: int, update_data: ProductUpdate) -> Optional[Product]:
        product = self._products.get(product_id)
        if not product:
            return None
        

        if update_data.name and update_data.name != product.name:
            if update_data.name in self._names:
                raise ValueError(f"Product with name '{update_data.name}' already exists")
            self._names.remove(product.name)
            self._names.add(update_data.name)
            product.name = update_data.name
        
        if update_data.price is not None:
            product.price = update_data.price
        if update_data.in_stock is not None:
            product.in_stock = update_data.in_stock
        
        product.updated_at = datetime.now()
        self._products[product_id] = product
        return product

    def delete(self, product_id: int) -> bool:
        product = self._products.pop(product_id, None)
        if product:
            self._names.remove(product.name)
            return True
        return False


db = ProductDatabase()


def init_test_data():
    test_products = [
        {"name": "Ноутбук", "price": 75000, "in_stock": True},
        {"name": "Мышь", "price": 1500, "in_stock": True},
        {"name": "Клавиатура", "price": 3500, "in_stock": False},
        {"name": "Монитор", "price": 25000, "in_stock": True},
        {"name": "Наушники", "price": 5000, "in_stock": True},
    ]
    
    for product in test_products:
        try:
            db.create(ProductCreate(**product))
        except ValueError:
            pass  

init_test_data()