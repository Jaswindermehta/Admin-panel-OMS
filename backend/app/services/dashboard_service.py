from sqlalchemy import desc
from sqlalchemy.orm import Session
from app.repositories.dashboard_repository import DashboardRepository
from app.repositories.order_repository import OrderRepository
from app.models.product import Product
from app.utils.pagination import paginate

class DashboardService:
    def __init__(self, db: Session):
        self.db = db
        self.dashboard_repo = DashboardRepository(db)
        self.order_repo = OrderRepository(db)

    def get_dashboard_stats(self) -> dict:
        return self.dashboard_repo.get_dashboard_stats()

    def get_low_stock_products(self, page: int = 1, limit: int = 10) -> dict:
        # Returns paginated low stock products strictly (> 0 and < 5)
        query = (
            self.db.query(Product)
            .filter(Product.stock_quantity < 5)
            .filter(Product.stock_quantity > 0)
            .order_by(desc(Product.stock_quantity))
        )
        return paginate(query, page, limit)


    def get_recent_orders(self, limit: int = 5) -> list:
        # Configurable maximum limit fallback logic
        if limit < 1:
            limit = 5
        if limit > 100:
            limit = 100
        return self.order_repo.get_recent_orders(limit)

    def get_order_activity(self, days: int = 30) -> list[dict]:
        return self.dashboard_repo.get_order_activity(days)

