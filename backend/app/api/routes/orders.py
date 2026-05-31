from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, PaginatedOrderResponse
from app.schemas.common import MessageResponse
from app.services.order_service import OrderService

router = APIRouter()

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderCreate, db: Session = Depends(get_db)):
    service = OrderService(db)
    return service.create_order(data)

@router.get("/", response_model=PaginatedOrderResponse)
def list_orders(page: int = 1, limit: int = 10, search: str | None = None, db: Session = Depends(get_db)):
    service = OrderService(db)
    return service.list_orders(page, limit, search)

@router.get("/{id}", response_model=OrderResponse)
def get_order(id: int, db: Session = Depends(get_db)):
    service = OrderService(db)
    return service.get_order(id)

@router.delete("/{id}", response_model=MessageResponse, status_code=status.HTTP_200_OK)
def cancel_order(id: int, db: Session = Depends(get_db)):
    service = OrderService(db)
    service.cancel_order(id)
    return {"message": "Order cancelled successfully"}
