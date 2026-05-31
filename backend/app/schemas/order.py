from decimal import Decimal
from pydantic import BaseModel, Field, computed_field, model_validator
from app.schemas.common import TimestampedSchema, PaginatedResponse
from app.models.order import OrderStatus

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)

class OrderCreate(BaseModel):
    customer_id: int
    items: list[OrderItemCreate]

    @model_validator(mode="after")
    def validate_items_non_empty(self) -> "OrderCreate":
        if not self.items:
            raise ValueError("At least one order item is required")
        return self

class OrderItemResponse(TimestampedSchema):
    id: int
    product_id: int
    product_name: str
    quantity: int
    price_at_purchase: Decimal

    @computed_field
    @property
    def subtotal(self) -> Decimal:
        return self.quantity * self.price_at_purchase

class OrderResponse(TimestampedSchema):
    id: int
    customer_id: int
    customer_name: str
    total_amount: Decimal
    status: OrderStatus
    order_items: list[OrderItemResponse] = Field(..., serialization_alias="items")

class PaginatedOrderResponse(PaginatedResponse[OrderResponse]):
    pass
