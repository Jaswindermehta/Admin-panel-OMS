from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order, OrderStatus

def test_dashboard_stats_success(client: TestClient, db_session: Session):
    # Setup Customer
    cust = Customer(full_name="Alice Smith", email="alice@example.com")
    db_session.add(cust)
    db_session.commit()

    # Setup Products
    p1 = Product(name="Prod A", sku="P-A", price="100.00", stock_quantity=10) # IN_STOCK
    p2 = Product(name="Prod B", sku="P-B", price="50.00", stock_quantity=3)   # LOW_STOCK
    p3 = Product(name="Prod C", sku="P-C", price="10.00", stock_quantity=0)   # OUT_OF_STOCK
    db_session.add_all([p1, p2, p3])
    db_session.commit()

    # Setup Orders (One active, one cancelled)
    o1 = Order(customer_id=cust.id, total_amount="150.00", status=OrderStatus.PENDING)
    o2 = Order(customer_id=cust.id, total_amount="500.00", status=OrderStatus.CANCELLED)
    db_session.add_all([o1, o2])
    db_session.commit()

    response = client.get("/api/v1/dashboard/stats")
    assert response.status_code == 200
    data = response.json()
    assert data["total_products"] == 3
    assert data["total_customers"] == 1
    assert data["total_orders"] == 2
    assert data["low_stock_count"] == 1
    assert data["out_of_stock_count"] == 1

def test_dashboard_low_stock_paging(client: TestClient, db_session: Session):
    # Setup low stock products strictly (> 0 and < 5)
    for i in range(3):
        db_session.add(Product(name=f"Low {i}", sku=f"L-{i}", price="5.00", stock_quantity=i+1))
    # Normal stock
    db_session.add(Product(name="High Stock", sku="H-1", price="1.00", stock_quantity=10))
    db_session.commit()

    response = client.get("/api/v1/dashboard/low-stock?page=1&limit=2")
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) == 2
    assert data["pagination"]["total_items"] == 3  # Low 0, Low 1, Low 2
    assert data["items"][0]["stock_status"] == "LOW_STOCK"


def test_dashboard_recent_orders(client: TestClient, db_session: Session):
    cust = Customer(full_name="Bob Miller", email="bob@example.com")
    db_session.add(cust)
    db_session.commit()

    for i in range(3):
        db_session.add(Order(customer_id=cust.id, total_amount=f"{10.00 * (i+1)}", status="pending"))
    db_session.commit()

    response = client.get("/api/v1/dashboard/recent-orders?limit=2")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["customer_name"] == "Bob Miller"

def test_sorting_and_clamping(client: TestClient, db_session: Session):
    # Setup Products
    db_session.add(Product(name="Apple", sku="A-1", price="1.50", stock_quantity=5))
    db_session.add(Product(name="Zebra", sku="Z-1", price="9.99", stock_quantity=2))
    db_session.commit()

    # Verify pagination clamping (abuse protection: limit=100000 -> limit=100)
    response_clamp = client.get("/api/v1/products/?limit=500")
    assert response_clamp.status_code == 200
    assert response_clamp.json()["pagination"]["limit"] == 100

    # Whitelisted sorting by price (asc)
    resp_asc = client.get("/api/v1/products/?sort=price&order=asc")
    assert resp_asc.json()["items"][0]["name"] == "Apple"

    # Whitelisted sorting by price (desc)
    resp_desc = client.get("/api/v1/products/?sort=price&order=desc")
    assert resp_desc.json()["items"][0]["name"] == "Zebra"

def test_health_connectivity(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["database"] == "connected"

def test_dashboard_order_activity(client: TestClient, db_session: Session):
    # Setup Customer
    cust = Customer(full_name="Bob Miller", email="bob@example.com")
    db_session.add(cust)
    db_session.commit()

    # Add orders with different dates
    import datetime
    today = datetime.datetime.now(datetime.timezone.utc)
    yesterday = today - datetime.timedelta(days=1)
    
    o1 = Order(customer_id=cust.id, total_amount="100.00", status=OrderStatus.PENDING, created_at=today)
    o2 = Order(customer_id=cust.id, total_amount="200.00", status=OrderStatus.PENDING, created_at=yesterday)
    o3 = Order(customer_id=cust.id, total_amount="150.00", status=OrderStatus.CANCELLED, created_at=today) # cancelled
    db_session.add_all([o1, o2, o3])
    db_session.commit()

    response = client.get("/api/v1/dashboard/order-activity?days=7")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    # Check sorting and formatting
    assert "date" in data[0]
    assert "orders" in data[0]

