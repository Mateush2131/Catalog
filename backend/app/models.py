from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime

class Product(BaseModel):
    id: int
    name: str = Field(..., min_length=2, max_length=80)
    price: int = Field(..., ge=0)
    in_stock: bool = True
    created_at: datetime
    updated_at: datetime

    @validator('name')
    def validate_name(cls, v):
        if not v.strip():
            raise ValueError('Name cannot be empty')
        return v.strip()