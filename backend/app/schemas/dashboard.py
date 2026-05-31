from decimal import Decimal
from pydantic import BaseModel

class DashboardStatsResponse(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    low_stock_count: int
    out_of_stock_count: int

class OrderActivityItem(BaseModel):
    date: str
    orders: int

