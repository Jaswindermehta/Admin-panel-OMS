import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status, Depends
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.api.routes import products, customers, orders, dashboard
from app.core.config import settings
from app.core.database import get_db
from app.core.exceptions import ResourceNotFoundException, ResourceAlreadyExistsException, AppException
from app.core.logging import logger

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("=================================================================")
    logger.info("Initiating OMS Hub SaaS backend production deployment environment")
    logger.info(f"API Prefix: {settings.API_V1_STR} | Service Status: ONLINE")
    
    # 1. Assert database connectivity before accepting connections
    from app.core.database import SessionLocal
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        logger.info("Database connectivity check: OK (Connection verified)")
    except Exception as e:
        logger.critical(f"Database connection check: FAILED | Error details: {e}")
        db.close()
        raise e
    finally:
        db.close()

    # 2. Automatic Alembic Migration On Startup
    try:
        logger.info("Database migration check: Running Alembic migrations (alembic upgrade head)...")
        from alembic.config import Config
        from alembic import command
        alembic_cfg = Config("alembic.ini")
        command.upgrade(alembic_cfg, "head")
        logger.info("Database migration check: SUCCESS (Migrations completed/up-to-date)")
    except Exception as migration_error:
        logger.critical(f"Database migration check: FAILED | Error details: {migration_error}")
        raise migration_error

    # 3. Conditional Demo Data Seeding
    try:
        from app.models.product import Product
        from app.models.customer import Customer
        from app.models.order import Order
        
        db = SessionLocal()
        products_exist = db.query(Product).first() is not None
        customers_exist = db.query(Customer).first() is not None
        orders_exist = db.query(Order).first() is not None

        if not products_exist and not customers_exist and not orders_exist:
            logger.info("Database seeding check: Database is completely empty. Initializing operational seeder...")
            from scripts.seed_data import run_seeder
            run_seeder(reset=False)
            logger.info("Database seeding check: SUCCESS (Seed completed successfully)")
        else:
            logger.info("Database seeding check: SKIP (Data already exists; skipping seeder to prevent duplicate values)")
    except Exception as seeding_error:
        logger.error(f"Database seeding check: FAILED | Error details: {seeding_error}")
        raise seeding_error
    finally:
        db.close()
    
    logger.info("Structured logging, global fallbacks, and CORS controls: ACTIVE")
    logger.info("=================================================================")
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)


# Production-Grade Restricted CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(origin).strip("/") for origin in settings.BACKEND_CORS_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Concise Request Time-Logging Middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = (time.time() - start_time) * 1000
    # Avoid verbose metrics log pollution for health endpoints
    if request.url.path != "/health":
        logger.info(
            f"HTTP {request.method} {request.url.path} - "
            f"Status: {response.status_code} - "
            f"Latency: {duration:.2f}ms"
        )
    return response




# Global Exception Handlers
@app.exception_handler(ResourceNotFoundException)
async def not_found_exception_handler(request: Request, exc: ResourceNotFoundException):
    logger.warning(f"Resource not found: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={"detail": exc.message}
    )

@app.exception_handler(ResourceAlreadyExistsException)
async def already_exists_exception_handler(request: Request, exc: ResourceAlreadyExistsException):
    logger.warning(f"Resource conflict: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": exc.message}
    )

@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    logger.error(f"Application error: {exc.message}")
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": exc.message}
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.critical(f"Unhandled system error occurred: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected system error occurred. Please contact the system administrator."}
    )


# Enhanced health route with lightweight database connection check
@app.get("/health", tags=["status"])
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        logger.error(f"Database connectivity check failed: {e}")
        db_status = "disconnected"

    return {
        "status": "healthy" if db_status == "connected" else "degraded",
        "database": db_status
    }

# Include routers
app.include_router(products.router, prefix=f"{settings.API_V1_STR}/products", tags=["products"])
app.include_router(customers.router, prefix=f"{settings.API_V1_STR}/customers", tags=["customers"])
app.include_router(orders.router, prefix=f"{settings.API_V1_STR}/orders", tags=["orders"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_STR}/dashboard", tags=["dashboard"])

logger.info("FastAPI system initialization complete.")
