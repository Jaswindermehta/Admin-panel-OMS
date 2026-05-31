from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, PaginatedProductResponse
from app.services.product_service import ProductService

router = APIRouter()

@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(data: ProductCreate, db: Session = Depends(get_db)):
    service = ProductService(db)
    return service.create_product(data)

@router.get("/", response_model=PaginatedProductResponse)
def list_products(
    page: int = 1, 
    limit: int = 10, 
    search: str | None = None, 
    sort: str | None = None, 
    order: str | None = None, 
    db: Session = Depends(get_db)
):
    service = ProductService(db)
    return service.list_products(page, limit, search, sort, order)

@router.get("/{id}", response_model=ProductResponse)
def get_product(id: int, db: Session = Depends(get_db)):
    service = ProductService(db)
    return service.get_product(id)

@router.put("/{id}", response_model=ProductResponse)
def update_product(id: int, data: ProductUpdate, db: Session = Depends(get_db)):
    service = ProductService(db)
    return service.update_product(id, data)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(id: int, db: Session = Depends(get_db)):
    service = ProductService(db)
    service.delete_product(id)
    return None
