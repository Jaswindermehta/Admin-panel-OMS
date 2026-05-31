from sqlalchemy import desc, or_
from sqlalchemy.orm import Session
from app.models.customer import Customer
from app.utils.pagination import paginate

class CustomerRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_customer_by_id(self, customer_id: int) -> Customer | None:
        return self.db.query(Customer).filter(Customer.id == customer_id).first()

    def get_customer_by_email(self, email: str) -> Customer | None:
        return self.db.query(Customer).filter(Customer.email == email).first()

    def get_customers_paginated(self, page: int = 1, limit: int = 10, search: str | None = None) -> dict:
        query = self.db.query(Customer).order_by(desc(Customer.created_at))
        if search:
            query = query.filter(
                or_(
                    Customer.full_name.ilike(f"%{search}%"),
                    Customer.email.ilike(f"%{search}%")
                )
            )
        return paginate(query, page, limit)

    def create_customer(self, customer: Customer) -> Customer:
        self.db.add(customer)
        self.db.commit()
        self.db.refresh(customer)
        return customer

    def update_customer(self, customer: Customer) -> Customer:
        self.db.commit()
        self.db.refresh(customer)
        return customer

    def delete_customer(self, customer: Customer) -> None:
        self.db.delete(customer)
        self.db.commit()
