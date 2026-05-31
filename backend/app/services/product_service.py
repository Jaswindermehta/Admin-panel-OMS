from sqlalchemy.orm import Session
from app.repositories.product_repository import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate
from app.models.product import Product
from app.core.exceptions import ResourceNotFoundException, ResourceAlreadyExistsException, AppException

class ProductService:
    def __init__(self, db: Session):
        self.repository = ProductRepository(db)

    def create_product(self, data: ProductCreate) -> Product:
        if data.price < 0:
            raise AppException("Price cannot be negative")
        if data.stock_quantity < 0:
            raise AppException("Stock quantity cannot be negative")
            
        existing = self.repository.get_product_by_sku(data.sku)
        if existing:
            raise ResourceAlreadyExistsException(f"Product with SKU '{data.sku}' already exists")
            
        product = Product(
            name=data.name,
            sku=data.sku,
            price=data.price,
            stock_quantity=data.stock_quantity
        )
        return self.repository.create_product(product)

    def list_products(
        self, 
        page: int = 1, 
        limit: int = 10, 
        search: str | None = None, 
        sort: str | None = None, 
        order: str | None = None
    ) -> dict:
        return self.repository.get_products_paginated(page, limit, search, sort, order)

    def get_product(self, product_id: int) -> Product:
        product = self.repository.get_product_by_id(product_id)
        if not product:
            raise ResourceNotFoundException("Product not found")
        return product

    def update_product(self, product_id: int, data: ProductUpdate) -> Product:
        product = self.repository.get_product_by_id(product_id)
        if not product:
            raise ResourceNotFoundException("Product not found")
            
        if data.price is not None and data.price < 0:
            raise AppException("Price cannot be negative")
        if data.stock_quantity is not None and data.stock_quantity < 0:
            raise AppException("Stock quantity cannot be negative")
            
        if data.sku is not None and data.sku != product.sku:
            existing = self.repository.get_product_by_sku(data.sku)
            if existing:
                raise ResourceAlreadyExistsException(f"Product with SKU '{data.sku}' already exists")
                
        if data.name is not None:
            product.name = data.name
        if data.sku is not None:
            product.sku = data.sku
        if data.price is not None:
            product.price = data.price
        if data.stock_quantity is not None:
            product.stock_quantity = data.stock_quantity
            
        return self.repository.update_product(product)

    def delete_product(self, product_id: int) -> None:
        product = self.repository.get_product_by_id(product_id)
        if not product:
            raise ResourceNotFoundException("Product not found")
        self.repository.delete_product(product)
