from sqlalchemy import desc, or_, asc
from sqlalchemy.orm import Session
from app.models.product import Product
from app.utils.pagination import paginate

class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_product_by_id(self, product_id: int) -> Product | None:
        return self.db.query(Product).filter(Product.id == product_id).first()

    def get_product_by_sku(self, sku: str) -> Product | None:
        return self.db.query(Product).filter(Product.sku == sku).first()

    def get_products_paginated(
        self, 
        page: int = 1, 
        limit: int = 10, 
        search: str | None = None, 
        sort_field: str | None = None, 
        sort_order: str | None = None
    ) -> dict:
        query = self.db.query(Product)
        if search:
            query = query.filter(
                or_(
                    Product.name.ilike(f"%{search}%"),
                    Product.sku.ilike(f"%{search}%")
                )
            )

        # Whitelist allowed sort fields only to prevent SQL injection risks
        allowed_sort_fields = {
            "price": Product.price,
            "created_at": Product.created_at,
            "name": Product.name
        }

        # Safe defaults
        if not sort_field or sort_field not in allowed_sort_fields:
            sort_field = "created_at"
            sort_order = "desc"

        col = allowed_sort_fields[sort_field]
        if sort_order == "asc":
            query = query.order_by(asc(col))
        else:
            query = query.order_by(desc(col))

        return paginate(query, page, limit)

    def create_product(self, product: Product) -> Product:
        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return product

    def update_product(self, product: Product) -> Product:
        self.db.commit()
        self.db.refresh(product)
        return product

    def delete_product(self, product: Product) -> None:
        self.db.delete(product)
        self.db.commit()

    def get_products_by_ids(self, product_ids: list[int]) -> list[Product]:
        return self.db.query(Product).filter(Product.id.in_(product_ids)).all()

    def get_low_stock_products(self, threshold: int = 5) -> list[Product]:
        return self.db.query(Product).filter(
            Product.stock_quantity < threshold,
            Product.stock_quantity > 0
        ).all()
