from fastapi.testclient import TestClient

def test_health_check(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "database": "connected"}

def test_products_list_empty(client: TestClient):
    response = client.get("/api/v1/products/")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert len(data["items"]) == 0
    assert data["pagination"]["total_items"] == 0

def test_customers_list_empty(client: TestClient):
    response = client.get("/api/v1/customers/")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert len(data["items"]) == 0
    assert data["pagination"]["total_items"] == 0

def test_orders_list_empty(client: TestClient):
    response = client.get("/api/v1/orders/")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert len(data["items"]) == 0
    assert data["pagination"]["total_items"] == 0
