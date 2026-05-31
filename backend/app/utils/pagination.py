from sqlalchemy.orm import Query as SqlAlchemyQuery
import math

def paginate(query: SqlAlchemyQuery, page: int = 1, limit: int = 10) -> dict:
    if page < 1:
        page = 1
    if limit < 1:
        limit = 10
    if limit > 100:
        limit = 100
        
    total_items = query.count()
    total_pages = math.ceil(total_items / limit) if limit > 0 else 0
    
    offset = (page - 1) * limit
    items = query.offset(offset).limit(limit).all()
    
    return {
        "items": items,
        "pagination": {
            "page": page,
            "limit": limit,
            "total_items": total_items,
            "total_pages": total_pages
        }
    }
