from sqlalchemy.orm import Session
from app.repositories.customer_repository import CustomerRepository
from app.schemas.customer import CustomerCreate, CustomerUpdate
from app.models.customer import Customer
from app.core.exceptions import ResourceNotFoundException, ResourceAlreadyExistsException, AppException

class CustomerService:
    def __init__(self, db: Session):
        self.repository = CustomerRepository(db)

    def create_customer(self, data: CustomerCreate) -> Customer:
        existing = self.repository.get_customer_by_email(data.email)
        if existing:
            raise ResourceAlreadyExistsException(f"Customer with email '{data.email}' already exists")
            
        customer = Customer(
            full_name=data.full_name,
            email=data.email,
            phone=data.phone
        )
        return self.repository.create_customer(customer)

    def list_customers(self, page: int = 1, limit: int = 10, search: str | None = None) -> dict:
        return self.repository.get_customers_paginated(page, limit, search)

    def get_customer(self, customer_id: int) -> Customer:
        customer = self.repository.get_customer_by_id(customer_id)
        if not customer:
            raise ResourceNotFoundException("Customer not found")
        return customer

    def update_customer(self, customer_id: int, data: CustomerUpdate) -> Customer:
        customer = self.repository.get_customer_by_id(customer_id)
        if not customer:
            raise ResourceNotFoundException("Customer not found")
            
        if data.email is not None and data.email != customer.email:
            existing = self.repository.get_customer_by_email(data.email)
            if existing:
                raise ResourceAlreadyExistsException(f"Customer with email '{data.email}' already exists")
                
        if data.full_name is not None:
            customer.full_name = data.full_name
        if data.email is not None:
            customer.email = data.email
        if data.phone is not None:
            customer.phone = data.phone
            
        return self.repository.update_customer(customer)

    def delete_customer(self, customer_id: int) -> None:
        customer = self.repository.get_customer_by_id(customer_id)
        if not customer:
            raise ResourceNotFoundException("Customer not found")
            
        # Deletion Protection: preserving order history integrity
        if customer.orders:
            raise AppException("Cannot delete customer with active orders")
            
        self.repository.delete_customer(customer)
