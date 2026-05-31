from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.dashboard import DashboardStatsResponse, OrderActivityItem
from app.schemas.product import PaginatedProductResponse
from app.schemas.order import OrderResponse
from app.services.dashboard_service import DashboardService

router = APIRouter()

@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(db: Session = Depends(get_db)):
    service = DashboardService(db)
    return service.get_dashboard_stats()

@router.get("/low-stock", response_model=PaginatedProductResponse)
def get_low_stock_products(page: int = 1, limit: int = 10, db: Session = Depends(get_db)):
    service = DashboardService(db)
    return service.get_low_stock_products(page, limit)

@router.get("/recent-orders", response_model=list[OrderResponse])
def get_recent_orders(limit: int = 5, db: Session = Depends(get_db)):
    service = DashboardService(db)
    return service.get_recent_orders(limit)

@router.get("/order-activity", response_model=list[OrderActivityItem])
def get_order_activity(days: int = 30, db: Session = Depends(get_db)):
    service = DashboardService(db)
    return service.get_order_activity(days)

