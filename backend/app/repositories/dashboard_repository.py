from sqlalchemy import func, cast, Date, asc
from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order, OrderStatus

class DashboardRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_dashboard_stats(self) -> dict:
        total_products = self.db.query(func.count(Product.id)).scalar() or 0
        total_customers = self.db.query(func.count(Customer.id)).scalar() or 0
        total_orders = self.db.query(func.count(Order.id)).scalar() or 0
        
        low_stock_count = self.db.query(func.count(Product.id)).filter(
            Product.stock_quantity < 5,
            Product.stock_quantity > 0
        ).scalar() or 0
        
        out_of_stock_count = self.db.query(func.count(Product.id)).filter(
            Product.stock_quantity == 0
        ).scalar() or 0

        return {
            "total_products": total_products,
            "total_customers": total_customers,
            "total_orders": total_orders,
            "low_stock_count": low_stock_count,
            "out_of_stock_count": out_of_stock_count
        }

    def get_order_activity(self, days: int = 30) -> list[dict]:
        import datetime
        today = datetime.datetime.now(datetime.timezone.utc).date()
        start_date = datetime.datetime.combine(today - datetime.timedelta(days=days), datetime.time.min)
        
        if "sqlite" in str(self.db.bind.dialect.name).lower():
            date_expr = func.date(Order.created_at)
        else:
            date_expr = cast(Order.created_at, Date)
            
        results = (
            self.db.query(
                date_expr.label("date"),
                func.count(Order.id).label("orders")
            )
            .filter(Order.created_at >= start_date)
            .filter(Order.status != OrderStatus.CANCELLED)
            .group_by(date_expr)
            .order_by(asc(date_expr))
            .all()
        )
        
        return [
            {"date": str(row.date), "orders": row.orders}
            for row in results
        ]

