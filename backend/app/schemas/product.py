from decimal import Decimal
from pydantic import BaseModel, Field, computed_field
from app.schemas.common import TimestampedSchema, PaginatedResponse

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    sku: str = Field(..., min_length=1, max_length=100)
    price: Decimal = Field(..., ge=0)
    stock_quantity: int = Field(default=0, ge=0)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    sku: str | None = Field(None, min_length=1, max_length=100)
    price: Decimal | None = Field(None, ge=0)
    stock_quantity: int | None = Field(None, ge=0)

class ProductResponse(ProductBase, TimestampedSchema):
    id: int

    @computed_field
    @property
    def stock_status(self) -> str:
        if self.stock_quantity == 0:
            return "OUT_OF_STOCK"
        elif self.stock_quantity < 5:
            return "LOW_STOCK"
        return "IN_STOCK"

class PaginatedProductResponse(PaginatedResponse[ProductResponse]):
    pass
