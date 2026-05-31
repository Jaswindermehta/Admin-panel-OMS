from pydantic import BaseModel, EmailStr, Field
from app.schemas.common import TimestampedSchema, PaginatedResponse

class CustomerBase(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=255)
    email: EmailStr = Field(..., max_length=255)
    phone: str | None = Field(None, max_length=50)

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=1, max_length=255)
    email: EmailStr | None = Field(None, max_length=255)
    phone: str | None = Field(None, max_length=50)

class CustomerResponse(CustomerBase, TimestampedSchema):
    id: int
    order_count: int = 0


class PaginatedCustomerResponse(PaginatedResponse[CustomerResponse]):
    pass
