# Admin Panel — SaaS Inventory & Order Operations Console

Admin Panel is a production-grade, highly optimized SaaS console and backend transaction engine designed for high-throughput inventory tracking and order fulfillment. Drawing design inspiration from modern platforms like Vercel and Linear, it provides a high-fidelity, compact internal operations dashboard built on a dark zinc/slate modular architecture.

---
Hosted link :  https://admin-panel-oms.vercel.app/


## 🏗️ Architecture Overview

The system utilizes a **Modular Monolith** structure separating logical domain spaces while preserving transactional consistency and fast processing latency.

```
                  ┌───────────────────────┐
                  │   React + Vite SPA    │ (Zinc Dark Theme, Suspense dynamic splitting)
                  └──────────┬────────────┘
                             │ Axios HTTPS / CORS
                  ┌──────────▼────────────┐
                  │     FastAPI Core      │ (Structured logging, middleware, startup validation)
                  └──────────┬────────────┘
         ┌───────────────────┼───────────────────┐
  ┌──────▼──────┐     ┌──────▼──────┐     ┌──────▼──────┐
  │   Products  │     │  Customers  │     │   Orders    │ (Domains: routes, services, repositories)
  └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             │ SQLAlchemy ORM
                      ┌──────▼──────┐
                      │  PostgreSQL │ (Row locks, isolation levels, database isolation)
                      └─────────────┘
```

### 1. Layered Backend Architecture
- **API Routes**: Thin endpoints handling parameter validation and response mappings.
- **Service Layers**: Domain business logic, atomic transaction boundaries, and state validations.
- **Repositories**: Direct data persistence handlers encapsulating SQLAlchemy structures.
- **Transactional Order Engine**: Protects inventory and checkout integrity under high concurrency by utilizing row-level locks via `with_for_update()` during checkout checks, ensuring zero double-allocation or race conditions.

### 2. Frontend Layout Architecture
- **Reusable Data Tables**: Modular table shell with shimmer loading states, paging controls, and sortable headers.
- **Step-by-Step Checkout Stepper**: Visual, focus-trapped stepper ensuring error-free orders creation.
- **Dynamic Chunk Splitting**: Uses route-level lazy loading (`React.lazy` + `Suspense`) to partition pages into lightweight JavaScript chunks.

---

## 📸 System Previews

### Dark Mode Operations Console
![Dashboard Dark Mode Console](https://via.placeholder.com/1200x675.png?text=Dashboard+Dark+Mode+Console)

### Catalog & Dynamic Inventory
![Dynamic Products Data Table](https://via.placeholder.com/1200x675.png?text=Dynamic+Products+Data+Table)

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend SPA** | React 19, TailwindCSS v4, TanStack Query v5, React Hook Form, Zod, Framer Motion, Recharts, Lucide Icons |
| **Backend REST API** | FastAPI, PostgreSQL / SQLite, SQLAlchemy ORM, Alembic, Pydantic v2, Pytest |
| **Infrastructure & Ops** | Docker, Docker Compose, Nginx (Single Page Application routing proxy) |

---

## 📁 Directory Structure

```
admin-oms/
├── backend/                  # FastAPI Backend API Server
│   ├── alembic/              # Database migration timelines
│   ├── app/
│   │   ├── api/routes/       # Thin domain REST controllers
│   │   ├── core/             # Config, database, security middleware
│   │   ├── models/           # Declarative SQLAlchemy models
│   │   ├── repositories/     # Data-access encapsulation
│   │   ├── schemas/          # Pydantic I/O validators
│   │   └── services/         # Centralized domain logic pipelines
│   ├── scripts/              # Local data seeder tools
│   ├── tests/                # Pytest domain integration checks
│   ├── Dockerfile            # Multi-stage python image
│   └── requirements.txt
├── frontend/                 # React Single Page Application (SPA)
│   ├── src/
│   │   ├── api/              # Axios network handlers
│   │   ├── components/       # Layout parts and UI kit
│   │   ├── hooks/            # TanStack query cache handlers
│   │   ├── layouts/          # App structural layouts
│   │   ├── pages/            # Lazy-loaded pages
│   │   ├── utils/            # Shared formatting scripts
│   │   ├── index.css         # Tailwind imports and variables overrides
│   │   └── main.jsx
│   ├── Dockerfile            # Production multi-stage Nginx builder
│   ├── nginx.conf            # SPA Nginx redirection rules
│   └── package.json
├── docker-compose.yml        # Local orchestration config
└── README.md                 # Project documentation handbook
```

---

## 🧠 Core Engineering Decisions

### 1. Tailwind v4 Theme Variables Redefinition
To transform the interface into a sleek, premium SaaS dark theme without introducing complex CSS bundles, we redefined Tailwind v4's global colors inside `index.css`:
- `--color-white` is mapped to `#0f0f11` (dark zinc surface for sidebars, topbars, cards, inputs).
- `--color-neutral-50` is mapped to `#09090b` (zinc-950 main background).
This allows all layout assets using default classes (like `bg-white`, `border-neutral-200`) to natively switch to dark mode without adding boilerplate classes.

### 2. Centralized React Query Invalidation (v5)
React Query v5 requires query invalidations to be wrapped inside `{ queryKey: [...] }` object arguments instead of raw arrays. By centralizing this pattern inside `invalidateDashboard(queryClient)`, we avoid duplicated invalidations. Creating, updating, or cancelling orders immediately refreshes stats, low-stock count, daily activity, and recent transaction logs in real time.

---

## ⚙️ Environment Variables

### Backend Configuration (`backend/.env`)
Create a `.env` file in the `backend/` folder based on `backend/.env.example`:
```ini
# PostgreSQL Configuration (used in production / docker-compose)
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=inventory_db
POSTGRES_HOST=db
POSTGRES_PORT=5432

# Custom Database Connection URL (Fallback to SQLite local if left blank)
DATABASE_URL=sqlite:///./oms_db.db
```

### Frontend Configuration (`frontend/.env`)
Create a `.env` file in the `frontend/` folder based on `frontend/.env.example`:
```ini
# Endpoint base URL for backend connection
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## 🚀 Quick Start Local Execution

### Docker Compose (Recommended)
You can build and spin up the complete database, FastAPI backend, and SPA frontend in one single command from the project root:
```bash
docker compose up --build
```
Once healthy, access:
- **SPA Frontend Web Console**: [http://localhost:8080](http://localhost:8080)
- **FastAPI Backend REST API**: [http://localhost:8000](http://localhost:8000)

---

### Manual Local Installation

#### 1. Backend REST API Setup
Ensure Python 3.12+ is installed, then launch the virtual environment:
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```
Apply migrations and run the development API server:
```bash
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend React Console Setup
Ensure Node.js 20+ is installed:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌱 Operational Seeder

To instantly populate the dark theme charts, KPIs, and data grids with realistic mock data, run the unified operational database seeder script:
```bash
cd backend
.venv\Scripts\python scripts/seed_data.py --reset
```
This generates:
- **50 Realistic Products**: Electronics, peripheral accessories, and custom parts with valid SKU formatting, prices, and stock indicators (In Stock, Low Stock `<5`, Out of Stock).
- **100 Fake Customers**: CRM metadata generated using Faker.
- **100 Orders**: Generated over a historic 30-day window to draw beautiful Recharts lines.

---

## 📦 Production Deployment

### 1. Frontend SPA Static Asset Deployment
In production, compile the optimized static assets:
```bash
cd frontend
npm run build
```
This generates a minified `dist/` directory. Upload `dist/` to any static file hosting service (e.g. AWS S3, Cloudflare Pages, Vercel). Ensure the server is configured to proxy all traffic to `/index.html` to support client-side SPA routing (see `frontend/nginx.conf`).

### 2. Backend FastAPI Production Setup
For high-concurrency cloud environments (such as AWS ECS, GCP Cloud Run, or Fly.io):
1. **Containerize**: Deploy using `backend/Dockerfile` which copy-optimizes pip dependencies and sets up FastAPI.
2. **Process Management**: Run Uvicorn behind a Gunicorn process manager:
   ```bash
   gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
   ```
3. **Database Concurrency**: Hook the application to a managed PostgreSQL cluster by overriding the `DATABASE_URL` env variable.
