from fastapi import APIRouter, HTTPException, Query, status
from typing import List, Optional
from ..database import db
from ..schemas import ProductCreate, ProductUpdate, ProductResponse, ProductFilter

router = APIRouter(prefix="/products", tags=["products"])

@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product: ProductCreate):
    """Создать новый продукт"""
    try:
        return db.create(product)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[ProductResponse])
def get_products(
    min_price: Optional[int] = Query(None, ge=0),
    max_price: Optional[int] = Query(None, ge=0),
    in_stock: Optional[bool] = None
):
    """Получить список продуктов с фильтрацией"""

    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(
            status_code=400, 
            detail="min_price cannot be greater than max_price"
        )
    
    filters = {}
    if min_price is not None:
        filters['min_price'] = min_price
    if max_price is not None:
        filters['max_price'] = max_price
    if in_stock is not None:
        filters['in_stock'] = in_stock
    
    return db.get_all(filters)

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int):
    """Получить продукт по ID"""
    product = db.get_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, product: ProductUpdate):
    """Полностью обновить продукт"""
    try:
        updated = db.update(product_id, product)
        if not updated:
            raise HTTPException(status_code=404, detail="Product not found")
        return updated
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int):
    """Удалить продукт"""
    if not db.delete(product_id):
        raise HTTPException(status_code=404, detail="Product not found")