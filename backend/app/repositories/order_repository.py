from sqlalchemy import desc, or_
from sqlalchemy.orm import Session, joinedload, selectinload
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.models.customer import Customer
from app.utils.pagination import paginate

class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_order_by_id(self, order_id: int) -> Order | None:
        return self.db.query(Order).options(
            joinedload(Order.customer),
            selectinload(Order.order_items).joinedload(OrderItem.product)
        ).filter(Order.id == order_id).first()

    def get_orders_paginated(self, page: int = 1, limit: int = 10, search: str | None = None) -> dict:
        query = self.db.query(Order).join(Order.customer).options(
            joinedload(Order.customer),
            selectinload(Order.order_items).joinedload(OrderItem.product)
        ).order_by(desc(Order.created_at))
        
        if search:
            if search.isdigit():
                query = query.filter(
                    or_(
                        Order.id == int(search),
                        Customer.full_name.ilike(f"%{search}%")
                    )
                )
            else:
                query = query.filter(Customer.full_name.ilike(f"%{search}%"))
                
        return paginate(query, page, limit)

    def create_order(self, order: Order) -> Order:
        self.db.add(order)
        self.db.commit()
        self.db.refresh(order)
        return order

    def update_order_status(self, order: Order, status: OrderStatus) -> Order:
        order.status = status
        self.db.commit()
        self.db.refresh(order)
        return order

    def delete_order(self, order: Order) -> None:
        self.db.delete(order)
        self.db.commit()

    def get_recent_orders(self, limit: int = 5) -> list[Order]:
        return self.db.query(Order).options(
            joinedload(Order.customer)
        ).order_by(desc(Order.created_at)).limit(limit).all()

    def get_total_order_count(self) -> int:
        return self.db.query(Order).count()
