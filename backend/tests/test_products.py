from fastapi.testclient import TestClient

def test_create_product_success(client: TestClient):
    payload = {
        "name": "Widget A",
        "sku": "WDG-A-001",
        "price": "19.99",
        "stock_quantity": 100
    }
    response = client.post("/api/v1/products/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Widget A"
    assert data["sku"] == "WDG-A-001"
    assert data["price"] == "19.99"
    assert data["stock_quantity"] == 100
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data

def test_create_product_duplicate_sku(client: TestClient):
    payload = {
        "name": "Widget A",
        "sku": "WDG-DUP",
        "price": "19.99",
        "stock_quantity": 10
    }
    # First creation should succeed
    response1 = client.post("/api/v1/products/", json=payload)
    assert response1.status_code == 201

    # Second creation with identical SKU should be rejected (400 Bad Request)
    response2 = client.post("/api/v1/products/", json=payload)
    assert response2.status_code == 400
    assert "already exists" in response2.json()["detail"]

def test_create_product_negative_values(client: TestClient):
    # Negative price
    payload = {
        "name": "Bad Widget",
        "sku": "WDG-BAD-1",
        "price": "-5.00",
        "stock_quantity": 10
    }
    response = client.post("/api/v1/products/", json=payload)
    assert response.status_code in [400, 422]  # Schema validation (422) or Service boundary violation (400)

    # Negative stock
    payload2 = {
        "name": "Bad Widget",
        "sku": "WDG-BAD-2",
        "price": "15.00",
        "stock_quantity": -10
    }
    response2 = client.post("/api/v1/products/", json=payload2)
    assert response2.status_code in [400, 422]

def test_get_product_by_id_success(client: TestClient):
    # Create product
    payload = {"name": "Test Item", "sku": "TST-001", "price": "9.99", "stock_quantity": 5}
    create_resp = client.post("/api/v1/products/", json=payload)
    prod_id = create_resp.json()["id"]

    # Retrieve
    get_resp = client.get(f"/api/v1/products/{prod_id}")
    assert get_resp.status_code == 200
    assert get_resp.json()["sku"] == "TST-001"

def test_get_product_by_id_not_found(client: TestClient):
    response = client.get("/api/v1/products/99999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found"

def test_list_products_pagination(client: TestClient):
    # Create 3 products
    for i in range(3):
        client.post("/api/v1/products/", json={
            "name": f"Item {i}",
            "sku": f"SKU-{i}",
            "price": "1.00",
            "stock_quantity": i
        })

    # Query with page=1, limit=2
    response = client.get("/api/v1/products/?page=1&limit=2")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert len(data["items"]) == 2
    assert data["pagination"]["page"] == 1
    assert data["pagination"]["limit"] == 2
    assert data["pagination"]["total_items"] == 3
    assert data["pagination"]["total_pages"] == 2

def test_update_product_success(client: TestClient):
    # Create product
    create_resp = client.post("/api/v1/products/", json={
        "name": "Original Name",
        "sku": "SKU-ORIG",
        "price": "100.00",
        "stock_quantity": 50
    })
    prod_id = create_resp.json()["id"]

    # Partial update
    update_payload = {
        "name": "Updated Name",
        "price": "150.00"
    }
    update_resp = client.put(f"/api/v1/products/{prod_id}", json=update_payload)
    assert update_resp.status_code == 200
    updated_data = update_resp.json()
    assert updated_data["name"] == "Updated Name"
    assert updated_data["sku"] == "SKU-ORIG"  # should remain unchanged
    assert updated_data["price"] == "150.00"
    assert updated_data["stock_quantity"] == 50

def test_update_product_sku_conflict(client: TestClient):
    # Create product 1
    prod1 = client.post("/api/v1/products/", json={"name": "Prod 1", "sku": "SKU-P1", "price": "10", "stock_quantity": 1}).json()
    # Create product 2
    prod2 = client.post("/api/v1/products/", json={"name": "Prod 2", "sku": "SKU-P2", "price": "10", "stock_quantity": 1}).json()

    # Attempt to update product 2 to use product 1's SKU (SKU-P1)
    response = client.put(f"/api/v1/products/{prod2['id']}", json={"sku": "SKU-P1"})
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]

def test_update_product_not_found(client: TestClient):
    response = client.put("/api/v1/products/99999", json={"name": "No Item"})
    assert response.status_code == 404

def test_delete_product_success(client: TestClient):
    # Create product
    prod = client.post("/api/v1/products/", json={"name": "Delete Me", "sku": "DEL-1", "price": "10.00", "stock_quantity": 1}).json()

    # Delete product (returns 204 No Content)
    delete_resp = client.delete(f"/api/v1/products/{prod['id']}")
    assert delete_resp.status_code == 204

    # Verify retrieval fails now
    get_resp = client.get(f"/api/v1/products/{prod['id']}")
    assert get_resp.status_code == 404

def test_delete_product_not_found(client: TestClient):
    response = client.delete("/api/v1/products/99999")
    assert response.status_code == 404
