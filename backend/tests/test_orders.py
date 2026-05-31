from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order, OrderStatus

def test_create_order_success(client: TestClient, db_session: Session):
    # Setup Customer
    cust = Customer(full_name="Jane Checkout", email="jane@example.com")
    db_session.add(cust)
    db_session.commit()

    # Setup Product
    prod = Product(name="Widget X", sku="WDG-X-1", price="10.00", stock_quantity=10)
    db_session.add(prod)
    db_session.commit()

    payload = {
        "customer_id": cust.id,
        "items": [
            {"product_id": prod.id, "quantity": 3}
        ]
    }
    response = client.post("/api/v1/orders/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["customer_id"] == cust.id
    assert data["customer_name"] == "Jane Checkout"
    assert data["total_amount"] == "30.00"
    assert data["status"] == "pending"
    assert len(data["items"]) == 1
    assert data["items"][0]["product_id"] == prod.id
    assert data["items"][0]["product_name"] == "Widget X"
    assert data["items"][0]["quantity"] == 3
    assert data["items"][0]["price_at_purchase"] == "10.00"
    assert data["items"][0]["subtotal"] == "30.00"

    # Verify inventory was deducted atomically
    db_session.refresh(prod)
    assert prod.stock_quantity == 7

def test_create_order_insufficient_stock(client: TestClient, db_session: Session):
    cust = Customer(full_name="No Stock User", email="nostock@example.com")
    prod = Product(name="Rare Item", sku="RARE-1", price="50.00", stock_quantity=1)
    db_session.add_all([cust, prod])
    db_session.commit()

    payload = {
        "customer_id": cust.id,
        "items": [
            {"product_id": prod.id, "quantity": 5}
        ]
    }
    response = client.post("/api/v1/orders/", json=payload)
    assert response.status_code == 400
    assert "Insufficient stock" in response.json()["detail"]

    # Verify stock remained intact
    db_session.refresh(prod)
    assert prod.stock_quantity == 1

def test_create_order_invalid_customer(client: TestClient, db_session: Session):
    prod = Product(name="Item Y", sku="WDG-Y-2", price="15.00", stock_quantity=5)
    db_session.add(prod)
    db_session.commit()

    payload = {
        "customer_id": 9999,
        "items": [
            {"product_id": prod.id, "quantity": 1}
        ]
    }
    response = client.post("/api/v1/orders/", json=payload)
    assert response.status_code == 404
    assert "Customer not found" in response.json()["detail"]

def test_create_order_invalid_product(client: TestClient, db_session: Session):
    cust = Customer(full_name="Valid Cust", email="valid@example.com")
    db_session.add(cust)
    db_session.commit()

    payload = {
        "customer_id": cust.id,
        "items": [
            {"product_id": 9999, "quantity": 1}
        ]
    }
    response = client.post("/api/v1/orders/", json=payload)
    assert response.status_code == 404
    assert "Product not found" in response.json()["detail"]

def test_create_order_transactional_rollback(client: TestClient, db_session: Session):
    cust = Customer(full_name="Rollback Cust", email="rollback@example.com")
    prod1 = Product(name="Item 1", sku="SKU-1", price="10.00", stock_quantity=10)
    db_session.add_all([cust, prod1])
    db_session.commit()

    # Checkout contains item 1 (valid) and product 9999 (invalid)
    payload = {
        "customer_id": cust.id,
        "items": [
            {"product_id": prod1.id, "quantity": 3},
            {"product_id": 9999, "quantity": 1}
        ]
    }
    response = client.post("/api/v1/orders/", json=payload)
    assert response.status_code == 404

    # Verify transactional safety: stock for Item 1 was NOT deducted
    db_session.refresh(prod1)
    assert prod1.stock_quantity == 10

def test_get_order_by_id_success(client: TestClient, db_session: Session):
    cust = Customer(full_name="Retrieve Cust", email="ret@example.com")
    prod = Product(name="Box Z", sku="BOX-Z", price="5.00", stock_quantity=2)
    db_session.add_all([cust, prod])
    db_session.commit()

    # Create order
    payload = {
        "customer_id": cust.id,
        "items": [{"product_id": prod.id, "quantity": 2}]
    }
    order_resp = client.post("/api/v1/orders/", json=payload).json()
    order_id = order_resp["id"]

    # Fetch
    response = client.get(f"/api/v1/orders/{order_id}")
    assert response.status_code == 200
    assert response.json()["customer_name"] == "Retrieve Cust"

def test_get_order_by_id_not_found(client: TestClient):
    response = client.get("/api/v1/orders/99999")
    assert response.status_code == 404

def test_list_orders_pagination_and_search(client: TestClient, db_session: Session):
    cust1 = Customer(full_name="John Searchable", email="johnsearch@example.com")
    cust2 = Customer(full_name="Mary Jane", email="maryj@example.com")
    prod = Product(name="Item P", sku="SKU-P", price="10", stock_quantity=100)
    db_session.add_all([cust1, cust2, prod])
    db_session.commit()

    # Create two orders
    o1 = client.post("/api/v1/orders/", json={"customer_id": cust1.id, "items": [{"product_id": prod.id, "quantity": 1}]}).json()
    o2 = client.post("/api/v1/orders/", json={"customer_id": cust2.id, "items": [{"product_id": prod.id, "quantity": 1}]}).json()

    # Query with limit
    list_resp = client.get("/api/v1/orders/?page=1&limit=1")
    assert list_resp.status_code == 200
    assert len(list_resp.json()["items"]) == 1
    assert list_resp.json()["pagination"]["total_items"] == 2

    # Query search by Customer Name
    search_resp1 = client.get("/api/v1/orders/?search=john")
    assert len(search_resp1.json()["items"]) == 1

    # Query search by Order ID
    search_resp2 = client.get(f"/api/v1/orders/?search={o2['id']}")
    assert len(search_resp2.json()["items"]) == 1

def test_cancel_order_success(client: TestClient, db_session: Session):
    cust = Customer(full_name="Cancel Cust", email="cancel@example.com")
    prod = Product(name="Item C", sku="SKU-C", price="25.00", stock_quantity=5)
    db_session.add_all([cust, prod])
    db_session.commit()

    # Checkout
    order = client.post("/api/v1/orders/", json={"customer_id": cust.id, "items": [{"product_id": prod.id, "quantity": 2}]}).json()
    db_session.refresh(prod)
    assert prod.stock_quantity == 3

    # Cancel order
    cancel_resp = client.delete(f"/api/v1/orders/{order['id']}")
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["message"] == "Order cancelled successfully"

    # Verify inventory was restored transactionally
    db_session.refresh(prod)
    assert prod.stock_quantity == 5

    # Verify order record is preserved and status changed to cancelled
    get_resp = client.get(f"/api/v1/orders/{order['id']}")
    assert get_resp.json()["status"] == "cancelled"

def test_cancel_order_duplicate_rejection(client: TestClient, db_session: Session):
    cust = Customer(full_name="Dup Cancel Cust", email="dupcancel@example.com")
    prod = Product(name="Item DC", sku="SKU-DC", price="50.00", stock_quantity=5)
    db_session.add_all([cust, prod])
    db_session.commit()

    order = client.post("/api/v1/orders/", json={"customer_id": cust.id, "items": [{"product_id": prod.id, "quantity": 1}]}).json()

    # Cancel first time -> OK
    response1 = client.delete(f"/api/v1/orders/{order['id']}")
    assert response1.status_code == 200

    # Cancel second time -> rejected (400 Bad Request)
    response2 = client.delete(f"/api/v1/orders/{order['id']}")
    assert response2.status_code == 400
    assert "already cancelled" in response2.json()["detail"]

    # Verify inventory was restored ONLY once (i.e. stock is 5, not 6)
    db_session.refresh(prod)
    assert prod.stock_quantity == 5
