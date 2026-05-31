from decimal import Decimal
from sqlalchemy.orm import Session
from app.repositories.order_repository import OrderRepository
from app.schemas.order import OrderCreate
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.customer import Customer
from app.core.exceptions import ResourceNotFoundException, AppException

class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = OrderRepository(db)

    def create_order(self, data: OrderCreate) -> Order:
        try:
            customer = self.db.query(Customer).filter(Customer.id == data.customer_id).first()
            if not customer:
                raise ResourceNotFoundException("Customer not found")

            if not data.items:
                raise AppException("Order must contain at least one item")

            db_order_items = []
            total_amount = Decimal("0.0")

            # Validate stock and calculate pricing under a lock
            for item in data.items:
                product = self.db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
                if not product:
                    raise ResourceNotFoundException(f"Product not found")

                if product.stock_quantity < item.quantity:
                    raise AppException(f"Insufficient stock for product '{product.name}'")

                # Deduct inventory atomically
                product.stock_quantity -= item.quantity

                price_at_purchase = product.price
                subtotal = price_at_purchase * item.quantity
                total_amount += subtotal

                order_item = OrderItem(
                    product_id=product.id,
                    quantity=item.quantity,
                    price_at_purchase=price_at_purchase
                )
                db_order_items.append(order_item)

            order = Order(
                customer_id=data.customer_id,
                total_amount=total_amount,
                status=OrderStatus.PENDING,
                order_items=db_order_items
            )

            self.repository.create_order(order)
            
            # Return fresh eager loaded order representation
            return self.repository.get_order_by_id(order.id)
        except Exception:
            self.db.rollback()
            raise

    def list_orders(self, page: int = 1, limit: int = 10, search: str | None = None) -> dict:
        return self.repository.get_orders_paginated(page, limit, search)

    def get_order(self, order_id: int) -> Order:
        order = self.repository.get_order_by_id(order_id)
        if not order:
            raise ResourceNotFoundException("Order not found")
        return order

    def cancel_order(self, order_id: int) -> Order:
        try:
            order = self.repository.get_order_by_id(order_id)
            if not order:
                raise ResourceNotFoundException("Order not found")

            if order.status == OrderStatus.CANCELLED:
                raise AppException("Order is already cancelled")

            # Restore stock transactionally under row locks
            for item in order.order_items:
                product = self.db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
                if product:
                    product.stock_quantity += item.quantity

            order.status = OrderStatus.CANCELLED
            self.db.commit()
            
            # Return eager loaded representation
            return self.repository.get_order_by_id(order.id)
        except Exception:
            self.db.rollback()
            raise
