from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.order import Order

def test_create_customer_success(client: TestClient):
    payload = {
        "full_name": "John Doe",
        "email": "john@example.com",
        "phone": "555-1234"
    }
    response = client.post("/api/v1/customers/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["full_name"] == "John Doe"
    assert data["email"] == "john@example.com"
    assert data["phone"] == "555-1234"
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data

def test_create_customer_duplicate_email(client: TestClient):
    payload = {
        "full_name": "John Doe",
        "email": "dup@example.com",
        "phone": "123"
    }
    response1 = client.post("/api/v1/customers/", json=payload)
    assert response1.status_code == 201

    response2 = client.post("/api/v1/customers/", json=payload)
    assert response2.status_code == 400
    assert "already exists" in response2.json()["detail"]

def test_create_customer_invalid_email(client: TestClient):
    payload = {
        "full_name": "John Doe",
        "email": "not-an-email",
        "phone": "123"
    }
    response = client.post("/api/v1/customers/", json=payload)
    assert response.status_code == 422  # validation error

def test_get_customer_by_id_success(client: TestClient):
    payload = {"full_name": "Alice Smith", "email": "alice@example.com", "phone": "111"}
    cust = client.post("/api/v1/customers/", json=payload).json()

    response = client.get(f"/api/v1/customers/{cust['id']}")
    assert response.status_code == 200
    assert response.json()["full_name"] == "Alice Smith"

def test_get_customer_by_id_not_found(client: TestClient):
    response = client.get("/api/v1/customers/99999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Customer not found"

def test_list_customers_pagination_and_search(client: TestClient):
    # Create 3 customers
    client.post("/api/v1/customers/", json={"full_name": "John Appleseed", "email": "appleseed@example.com"})
    client.post("/api/v1/customers/", json={"full_name": "Johnny Bananaseed", "email": "johnny@example.com"})
    client.post("/api/v1/customers/", json={"full_name": "Bob Miller", "email": "bob@example.com"})

    # Test pagination
    pag_resp = client.get("/api/v1/customers/?page=1&limit=2")
    assert pag_resp.status_code == 200
    data = pag_resp.json()
    assert len(data["items"]) == 2
    assert data["pagination"]["total_items"] == 3

    # Test search by full_name
    search_resp1 = client.get("/api/v1/customers/?search=john")
    assert search_resp1.status_code == 200
    assert len(search_resp1.json()["items"]) == 2

    # Test search by email
    search_resp2 = client.get("/api/v1/customers/?search=bob")
    assert search_resp2.status_code == 200
    assert len(search_resp2.json()["items"]) == 1

def test_update_customer_success(client: TestClient):
    cust = client.post("/api/v1/customers/", json={"full_name": "Mary Jane", "email": "mary@example.com"}).json()

    update_payload = {"full_name": "Mary Watson", "email": "watson@example.com"}
    response = client.put(f"/api/v1/customers/{cust['id']}", json=update_payload)
    assert response.status_code == 200
    data = response.json()
    assert data["full_name"] == "Mary Watson"
    assert data["email"] == "watson@example.com"

def test_update_customer_email_conflict(client: TestClient):
    client.post("/api/v1/customers/", json={"full_name": "User One", "email": "one@example.com"})
    cust2 = client.post("/api/v1/customers/", json={"full_name": "User Two", "email": "two@example.com"}).json()

    response = client.put(f"/api/v1/customers/{cust2['id']}", json={"email": "one@example.com"})
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]

def test_delete_customer_success(client: TestClient):
    cust = client.post("/api/v1/customers/", json={"full_name": "Delete Me", "email": "del@example.com"}).json()

    delete_resp = client.delete(f"/api/v1/customers/{cust['id']}")
    assert delete_resp.status_code == 204

    get_resp = client.get(f"/api/v1/customers/{cust['id']}")
    assert get_resp.status_code == 404

def test_delete_customer_protection(client: TestClient, db_session: Session):
    # 1. Create customer
    cust = client.post("/api/v1/customers/", json={"full_name": "Protected Cust", "email": "protected@example.com"}).json()
    cust_id = cust["id"]

    # 2. Insert linked order directly
    db_order = Order(customer_id=cust_id, total_amount="49.99", status="pending")
    db_session.add(db_order)
    db_session.commit()

    # 3. Attempt deletion -> rejected by service check
    response = client.delete(f"/api/v1/customers/{cust_id}")
    assert response.status_code == 400
    assert "Cannot delete customer with active orders" in response.json()["detail"]

    # 4. Remove order
    db_session.delete(db_order)
    db_session.commit()

    # 5. Retry deletion -> success
    retry_resp = client.delete(f"/api/v1/customers/{cust_id}")
    assert retry_resp.status_code == 204
