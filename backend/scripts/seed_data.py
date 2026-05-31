import os
import sys
import argparse
import random
import datetime
from decimal import Decimal

# Add backend directory to sys path so we can resolve app modules properly
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine
from app.models.base import Base
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order, OrderStatus
from app.models.order_item import OrderItem
from app.services.order_service import OrderService
from app.schemas.order import OrderCreate, OrderItemCreate

from faker import Faker

# 50 Curation-realistic Products
PRODUCTS_SEED = [
    # Electronics & Workstations
    {"name": "Intel Core i9 Workstation Pro", "sku": "WKS-9901", "price": 2899.99, "stock_quantity": 15},
    {"name": "AMD Ryzen 9 Developer Studio", "sku": "WKS-5951", "price": 2499.50, "stock_quantity": 10},
    {"name": "ThinkPad X1 Carbon Gen 11", "sku": "LAP-1011", "price": 1899.00, "stock_quantity": 25},
    {"name": "Apple MacBook Pro 16\" M3 Max", "sku": "LAP-2023", "price": 3499.00, "stock_quantity": 8},
    {"name": "UltraWide Curve Creator Display 38\"", "sku": "MON-3801", "price": 1199.99, "stock_quantity": 4}, # low stock
    {"name": "4K Ultra-Sharp Pro Monitor 27\"", "sku": "MON-2701", "price": 649.99, "stock_quantity": 35},
    {"name": "Gaming Creator HDR Screen 32\"", "sku": "MON-3202", "price": 899.00, "stock_quantity": 2}, # low stock
    {"name": "Portable USB-C IPS Monitor 15\"", "sku": "MON-1505", "price": 199.50, "stock_quantity": 18},
    
    # Input Peripherals
    {"name": "Mechanical Pro Keyboard (Cherry MX Blue)", "sku": "KB-8001", "price": 149.99, "stock_quantity": 50},
    {"name": "Wireless Ergonomic Master Mouse", "sku": "MS-3021", "price": 99.50, "stock_quantity": 75},
    {"name": "Professional Precision Trackpad", "sku": "MS-4040", "price": 129.00, "stock_quantity": 0}, # Out of stock
    {"name": "Premium Dynamic Mic (XLR/USB)", "sku": "AUD-XM02", "price": 249.00, "stock_quantity": 15},
    {"name": "Studio Arm Boom for Mic", "sku": "ACC-BOOM", "price": 99.00, "stock_quantity": 22},
    
    # Docking & Hubs
    {"name": "USB-C Triple 4K Docking Station", "sku": "DOC-9001", "price": 279.99, "stock_quantity": 12},
    {"name": "Thunderbolt 4 Pro Hub", "sku": "DOC-4004", "price": 199.99, "stock_quantity": 0}, # Out of stock
    {"name": "HD Pro Webcam 1080p", "sku": "CAM-5021", "price": 119.99, "stock_quantity": 5}, # low stock
    {"name": "4K Streaming Capture Cam", "sku": "CAM-4000", "price": 299.00, "stock_quantity": 6},
    
    # Audio Setup
    {"name": "Noise Cancelling Studio Headset", "sku": "AUD-4001", "price": 299.99, "stock_quantity": 30},
    {"name": "Condenser Microphone USB-C", "sku": "AUD-5051", "price": 129.50, "stock_quantity": 0}, # Out of stock
    {"name": "Active Studio Monitors (Pair)", "sku": "AUD-2020", "price": 449.00, "stock_quantity": 9},
    {"name": "Premium DAC / Headphone Amp", "sku": "AUD-8888", "price": 179.99, "stock_quantity": 14},
    
    # Storage Elements
    {"name": "NVMe SSD Pro 2TB", "sku": "SSD-2000", "price": 189.99, "stock_quantity": 45},
    {"name": "Portable Rugged SSD 1TB", "sku": "SSD-1001", "price": 99.00, "stock_quantity": 60},
    {"name": "Enterprise SATA HDD 12TB", "sku": "STG-12TB", "price": 229.50, "stock_quantity": 22},
    {"name": "NAS Storage Enclosure 4-Bay", "sku": "STG-4BAY", "price": 399.00, "stock_quantity": 3}, # low stock
    
    # Networking Equipment
    {"name": "Ethernet Switch 24-Port Gigabit", "sku": "NET-24G0", "price": 189.99, "stock_quantity": 16},
    {"name": "Managed PoE Switch 8-Port", "sku": "NET-08PE", "price": 149.00, "stock_quantity": 0}, # Out of stock
    {"name": "Wi-Fi 6E Enterprise Access Point", "sku": "NET-AP6E", "price": 349.99, "stock_quantity": 11},
    {"name": "Security Hardware Gateway", "sku": "NET-GTWY", "price": 499.00, "stock_quantity": 4}, # low stock
    
    # Office Furniture
    {"name": "Office Ergonomic Task Chair", "sku": "FUR-CH01", "price": 549.00, "stock_quantity": 28},
    {"name": "Electric Sit-Stand Desk 60\"", "sku": "FUR-DK60", "price": 699.00, "stock_quantity": 15},
    {"name": "Anti-Fatigue Standing Desk Mat", "sku": "FUR-MAT0", "price": 49.99, "stock_quantity": 40},
    
    # Accessories & Cables
    {"name": "Magnetic Cable Organizing Spine", "sku": "ACC-SPIN", "price": 29.50, "stock_quantity": 55},
    {"name": "Dual Monitor Articulating Arm", "sku": "ACC-ARM0", "price": 159.00, "stock_quantity": 12},
    {"name": "Under-Desk CPU Mount Bracket", "sku": "ACC-BRKT", "price": 39.99, "stock_quantity": 0}, # Out of stock
    {"name": "Desk Pad Felt Large (Zinc Grey)", "sku": "ACC-PAD0", "price": 34.99, "stock_quantity": 80},
    {"name": "Smart LED Light Bar (Monitor Mount)", "sku": "ACC-BAR1, price", "price": 79.99, "stock_quantity": 35},
    {"name": "Heavy Duty Power Strip (12 Outlets)", "sku": "ACC-PWR0", "price": 45.00, "stock_quantity": 90},
    {"name": "High-Speed USB-C to USB-C Cable", "sku": "CAB-USBC", "price": 19.99, "stock_quantity": 120},
    {"name": "Premium Braided HDMI 2.1 Cable", "sku": "CAB-HDMI", "price": 24.50, "stock_quantity": 110},
    {"name": "Cat6A Patch Cable 10ft (10-Pack)", "sku": "CAB-CAT6", "price": 39.99, "stock_quantity": 65},
    {"name": "Heavy Duty Cable Ties (100-Pack)", "sku": "CAB-TIES", "price": 9.99, "stock_quantity": 150},
    {"name": "Premium Aluminum Laptop Stand", "sku": "ACC-STAND", "price": 49.00, "stock_quantity": 45},
    {"name": "Premium Leather Coaster Set", "sku": "ACC-CSTR", "price": 24.99, "stock_quantity": 75},
    {"name": "Ergonomic Memory Foam Wrist Rest", "sku": "ACC-WRST", "price": 29.99, "stock_quantity": 5}, # low stock
    {"name": "Multi-Device Charging Station", "sku": "DOC-CHG5", "price": 69.99, "stock_quantity": 33},
    {"name": "External DVD/Blu-Ray Drive", "sku": "STG-EXTB", "price": 89.00, "stock_quantity": 0}, # Out of stock
    {"name": "Pro Graphic Drawing Tablet", "sku": "ACC-TABT", "price": 349.99, "stock_quantity": 14},
    {"name": "Bluetooth Presentation Clicker", "sku": "ACC-CLKR", "price": 39.50, "stock_quantity": 18},
    {"name": "High-Density Compressed Air Cans", "sku": "ACC-CANS", "price": 14.99, "stock_quantity": 200}
]

def run_seeder(reset=False):
    # Dynamic database schema creation (e.g. for SQLite)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    fake = Faker()

    try:
        # 1. Database safe reset if requested
        if reset:
            print("Resetting database records...")
            # Relationship constraints mandate correct order deletions
            db.query(OrderItem).delete()
            db.query(Order).delete()
            db.query(Customer).delete()
            db.query(Product).delete()
            db.commit()
            print("Successfully cleared all data.")

        # 2. Seed 50 Products
        print("Seeding operational products...")
        seeded_products = []
        for p_data in PRODUCTS_SEED:
            existing = db.query(Product).filter(Product.sku == p_data["sku"]).first()
            if not existing:
                product = Product(
                    name=p_data["name"],
                    sku=p_data["sku"],
                    price=Decimal(str(p_data["price"])),
                    stock_quantity=p_data["stock_quantity"]
                )
                db.add(product)
                seeded_products.append(product)
            else:
                seeded_products.append(existing)
        db.commit()
        print(f"Seeded {len(seeded_products)} products.")

        # 3. Seed 100 Customers
        print("Seeding unique customers using Faker...")
        seeded_customers = []
        generated_emails = set()
        
        # Load existing customer emails to avoid duplicates on reruns
        existing_customers = db.query(Customer).all()
        for ec in existing_customers:
            generated_emails.add(ec.email.lower())
            seeded_customers.append(ec)

        domains = ["techflow.io", "companymail.com", "nexuscorp.net", "innovate.org", "enterprise.co"]
        
        attempts = 0
        while len(seeded_customers) < 100 and attempts < 1000:
            attempts += 1
            full_name = fake.name()
            first, last = full_name.split(" ", 1) if " " in full_name else (full_name, "")
            first = "".join(filter(str.isalnum, first.lower()))
            last = "".join(filter(str.isalnum, last.lower()))
            domain = random.choice(domains)
            email = f"{first}.{last}@{domain}"
            
            if email.lower() not in generated_emails:
                generated_emails.add(email.lower())
                phone = fake.phone_number()[:50]  # Clean phone fit
                customer = Customer(
                    full_name=full_name,
                    email=email,
                    phone=phone
                )
                db.add(customer)
                seeded_customers.append(customer)
        
        db.commit()
        print(f"Seeded {len(seeded_customers)} customers.")

        # Re-query products and customers to ensure we have fresh instances with accurate IDs
        db_products = db.query(Product).all()
        db_customers = db.query(Customer).all()

        # 4. Seed 80-120 Orders using dynamic Transactional logic (OrderService)
        # We target exactly 100 orders
        print("Generating 100 realistic orders using transactional business logic...")
        order_service = OrderService(db)
        
        # Track stock levels dynamically in seeder memory to avoid selecting insufficient stock
        stock_tracker = {p.id: p.stock_quantity for p in db_products}
        in_stock_product_ids = [p.id for p in db_products if p.stock_quantity > 0]

        seeded_orders = []

        for o_idx in range(100):
            # Select random customer
            customer = random.choice(db_customers)

            # Determine number of distinct products in order (between 1 and 3)
            num_items = random.randint(1, min(3, len(in_stock_product_ids)))
            chosen_product_ids = random.sample(in_stock_product_ids, num_items)

            order_items_create = []
            for p_id in chosen_product_ids:
                # Decide quantity: up to min(3, stock_left)
                max_qty = min(3, stock_tracker[p_id])
                if max_qty < 1:
                    continue
                qty = random.randint(1, max_qty)
                
                # Update tracker
                stock_tracker[p_id] -= qty
                if stock_tracker[p_id] == 0:
                    in_stock_product_ids.remove(p_id)
                
                order_items_create.append(
                    OrderItemCreate(product_id=p_id, quantity=qty)
                )

            if not order_items_create:
                continue

            order_create_payload = OrderCreate(
                customer_id=customer.id,
                items=order_items_create
            )

            try:
                # Trigger existing Service transactional order creation
                order = order_service.create_order(order_create_payload)
                
                # Overwrite created_at to back-propagate over 30 days for rich Recharts timeline statistics
                days_ago = random.randint(0, 30)
                hours_ago = random.randint(0, 23)
                minutes_ago = random.randint(0, 59)
                seconds_ago = random.randint(0, 59)
                past_date = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(
                    days=days_ago, hours=hours_ago, minutes=minutes_ago, seconds=seconds_ago
                )
                order.created_at = past_date
                db.commit()
                
                seeded_orders.append(order)
            except Exception as e:
                # Rollback current iteration if transaction error occurs
                db.rollback()
                continue

        print(f"Seeded {len(seeded_orders)} orders successfully.")

        # 5. Cancel 12 generated orders randomly using Cancellation Flow
        print("Triggering atomic cancellation flow for 12 random orders to restore stock levels...")
        active_orders = [o for o in seeded_orders if o.status == OrderStatus.PENDING]
        orders_to_cancel = random.sample(active_orders, min(12, len(active_orders)))
        
        cancelled_count = 0
        for order in orders_to_cancel:
            try:
                order_service.cancel_order(order.id)
                cancelled_count += 1
            except Exception as e:
                db.rollback()
                continue
        
        print(f"Seeded {cancelled_count} cancelled orders (and restored their stock transactionally).")
        print("\nDatabase Seeding completed successfully with highly rich operational data!")

    except Exception as e:
        print(f"Fatal error seeding database: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

def main():
    parser = argparse.ArgumentParser(description="OMS Hub database operational seeder.")
    parser.add_argument("--reset", action="store_true", help="Safely reset database records before seeding.")
    args = parser.parse_args()
    try:
        run_seeder(reset=args.reset)
    except Exception:
        sys.exit(1)

if __name__ == "__main__":
    main()
