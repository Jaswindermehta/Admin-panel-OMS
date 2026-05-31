from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.customer import CustomerCreate, CustomerUpdate, CustomerResponse, PaginatedCustomerResponse
from app.services.customer_service import CustomerService

router = APIRouter()

@router.post("/", response_model=CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(data: CustomerCreate, db: Session = Depends(get_db)):
    service = CustomerService(db)
    return service.create_customer(data)

@router.get("/", response_model=PaginatedCustomerResponse)
def list_customers(page: int = 1, limit: int = 10, search: str | None = None, db: Session = Depends(get_db)):
    service = CustomerService(db)
    return service.list_customers(page, limit, search)

@router.get("/{id}", response_model=CustomerResponse)
def get_customer(id: int, db: Session = Depends(get_db)):
    service = CustomerService(db)
    return service.get_customer(id)

@router.put("/{id}", response_model=CustomerResponse)
def update_customer(id: int, data: CustomerUpdate, db: Session = Depends(get_db)):
    service = CustomerService(db)
    return service.update_customer(id, data)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(id: int, db: Session = Depends(get_db)):
    service = CustomerService(db)
    service.delete_customer(id)
    return None
