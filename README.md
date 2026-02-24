# chitvichitAI

> 🚧 **This project is currently in progress.** Features and APIs may change as development continues.

An AI-powered data visualization and dashboard building platform that combines natural language querying, interactive chart generation, and a drag-and-drop dashboard builder — all in one open-source solution.

**Developed by [Devrajsinh Gohil](https://github.com/devrajsinh2012) and Vedantsinh Vaghela**

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Contributors](#contributors)
- [API Reference](#api-reference)
- [Architecture](#architecture)
- [Roadmap](#roadmap)

---

## Overview

chitvichitAI aims to democratize data visualization by combining:

- **Enterprise-grade dashboard capabilities** (like Tableau / Power BI) with the flexibility of an open-source stack
- **AI-driven insights** — ask questions about your data in plain English and get charts instantly
- **A visual drag-and-drop builder** to compose fully custom dashboards without writing any code

---

## Features

### Data Management
- Upload CSV and Excel (`.xlsx`, `.xls`) files — up to 16 MB
- In-memory dataset storage with column type inference
- Preview, filter, and query datasets via a REST API

### Visualization Engine
- Generate interactive charts powered by **Plotly**
- Supported chart types:
  - Scatter, Line, Bar, Histogram, Box, Pie
  - Heatmaps, 3D plots, treemaps, sunburst, geographic maps *(in progress)*
- Apply filters and aggregations (sum, mean, count, min, max) on the fly

### AI Chat Interface
- Natural language query interface — describe a chart in plain English
- Automatic chart-type detection from keywords (`scatter`, `trend`, `compare`, `distribution`, etc.)
- Smart column mapping — identifies dataset columns mentioned in the query
- Conversational message history with rendered Plotly outputs inline

### AI Dashboard Generator
- Describe the kind of dashboard you need in a single prompt
- Automatic component selection and layout based on domain patterns (sales, marketing, financial, operations)
- Semantic column mapping to wire dataset fields to chart axes automatically

### Drag-and-Drop Dashboard Builder
- Visual canvas with a 12-column responsive grid
- Component library: metric cards, line/bar/pie charts, data tables, and more
- Per-component configuration panel (title, axis mappings, aggregations, limits)
- Preview mode to see the finished dashboard
- Pre-built templates: Sales Analytics, Marketing Performance, Financial Overview, and more
- Save and reload dashboards

### User Model
- SQLite-backed user model (Flask-SQLAlchemy) — ready for authentication extension

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Python / Flask** | REST API server |
| **Flask-CORS** | Cross-origin request handling |
| **Flask-SQLAlchemy** | ORM / SQLite persistence |
| **Pandas** | Data ingestion and manipulation |
| **Plotly** | Chart figure generation |
| **Werkzeug** | File upload utilities |

### Frontend
| Technology | Purpose |
|---|---|
| **React 18** | UI framework |
| **React Router v6** | Client-side routing |
| **react-dnd** | Drag-and-drop dashboard builder |
| **react-plotly.js** | Interactive chart rendering |
| **shadcn/ui** | Component library (Radix UI + Tailwind CSS) |
| **Lucide React** | Icon set |
| **Vite** | Build tool and dev server |

---

## Project Structure

```
chitvichitAI/
├── backend/
│   └── chitvichit_backend/
│       └── src/
│           ├── main.py               # Flask app factory, blueprint registration
│           ├── models/
│           │   └── user.py           # SQLAlchemy User model
│           ├── routes/
│           │   ├── data.py           # /api/data  — upload & query datasets
│           │   ├── visualization.py  # /api/viz   — chart generation (Plotly)
│           │   ├── ai.py             # /api/ai    — NL query parsing
│           │   ├── dashboard.py      # /api/dashboard — CRUD + templates
│           │   ├── ai_dashboard.py   # /api/ai-dashboard — AI layout generation
│           │   └── user.py           # /api/users — user management
│           ├── database/
│           │   └── app.db            # SQLite database (auto-created)
│           └── static/
│               └── index.html        # Served for production builds
│
├── frontend/
│   └── chitvichit_frontend/
│       └── src/
│           ├── App.jsx               # Root component, router
│           ├── components/
│           │   ├── Header.jsx        # Top navigation bar
│           │   ├── Dashboard.jsx     # Home / overview page
│           │   ├── DataUpload.jsx    # File upload UI
│           │   ├── Visualization.jsx # Chart creation page
│           │   ├── AIChat.jsx        # AI natural language chat
│           │   ├── DashboardBuilder.jsx  # Main builder container
│           │   └── dashboard/
│           │       ├── ComponentLibrary.jsx   # Draggable components panel
│           │       ├── DashboardCanvas.jsx    # Drop-target grid
│           │       ├── DashboardPreview.jsx   # Read-only preview
│           │       ├── ComponentConfigPanel.jsx # Per-component settings
│           │       ├── TemplateSelector.jsx   # Pre-built template picker
│           │       └── AIPromptDialog.jsx     # AI generation dialog
│           ├── hooks/
│           │   └── use-mobile.js     # Responsive breakpoint hook
│           └── lib/
│               └── utils.js          # Shared utilities (cn, etc.)
│
└── docs/
    ├── ARCHITECTURE.md               # Deep-dive technical architecture
    └── ROADMAP.md                    # Feature roadmap and comparison matrix
```

---

## Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+ and npm

---

### Backend Setup

```bash
# 1. Navigate to the backend directory
cd backend/chitvichit_backend

# 2. Create and activate a virtual environment
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

# 3. Install dependencies
pip install flask flask-cors flask-sqlalchemy pandas plotly openpyxl werkzeug

# 4. Run the development server
python src/main.py
```

The API will be available at `http://localhost:5000`.

The SQLite database (`app.db`) is created automatically inside `src/database/` on first run.

---

### Frontend Setup

```bash
# 1. Navigate to the frontend directory
cd frontend/chitvichit_frontend

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The frontend dev server runs at `http://localhost:5173` and proxies API calls to the Flask backend.

For a production build, run `npm run build` and copy the `dist/` output into `backend/chitvichit_backend/src/static/`.

---

## API Reference

### Data Routes — `/api/data`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/upload` | Upload a CSV or Excel file |
| `GET` | `/datasets` | List all uploaded datasets |
| `GET` | `/datasets/<id>` | Get dataset details + preview |
| `POST` | `/datasets/<id>/data` | Query data with filters & aggregations |

### Visualization Routes — `/api/viz`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/chart` | Generate a Plotly chart from a config object |

### AI Routes — `/api/ai`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/natural-language-query` | Parse a plain-English query into a chart config |
| `POST` | `/generate-insights` | Generate data insights for a dataset |

### Dashboard Routes — `/api/dashboard`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/templates` | List available dashboard templates |
| `GET` | `/components/types` | List available component types |
| `POST` | `/` | Save a new dashboard |
| `GET` | `/` | List all saved dashboards |
| `GET` | `/<id>` | Get a specific dashboard |
| `POST` | `/<id>/render` | Render a dashboard with live data |

### AI Dashboard Routes — `/api/ai-dashboard`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/generate` | Generate a full dashboard layout from a prompt |
| `POST` | `/suggest-components` | Suggest components for a dataset |

---

## Architecture

The backend follows a **blueprint-per-domain** design pattern:

```
Flask App
 ├── /api/data          → Data ingestion & querying (Pandas)
 ├── /api/viz           → Chart generation (Plotly Express / Graph Objects)
 ├── /api/ai            → NLP query parsing & insight generation
 ├── /api/dashboard     → Dashboard CRUD, templates, rendering
 └── /api/ai-dashboard  → AI-driven layout & component generation
```

All datasets are held **in-memory** during the session (keyed by integer ID). The application is intentionally stateless at the API level to simplify horizontal scaling. Persistent storage for dashboards and users uses SQLite via SQLAlchemy (easily swapped for PostgreSQL in production by changing `SQLALCHEMY_DATABASE_URI`).

The frontend is a **single-page application** with five main routes:

| Route | Component | Description |
|---|---|---|
| `/` | `Dashboard` | Overview and dataset selector |
| `/upload` | `DataUpload` | File upload and dataset management |
| `/visualize` | `Visualization` | Interactive chart builder |
| `/ai-chat` | `AIChat` | Natural language query interface |
| `/dashboard-builder` | `DashboardBuilder` | Drag-and-drop dashboard editor |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for a full technical deep-dive.

---

## Roadmap

| Status | Feature |
|---|---|
| ✅ | React + Flask foundation |
| ✅ | CSV / Excel upload and processing |
| ✅ | Core chart types (line, bar, pie, scatter, histogram, box) |
| ✅ | Drag-and-drop dashboard builder |
| ✅ | AI natural language query interface |
| ✅ | AI dashboard generation from prompt |
| ✅ | Pre-built dashboard templates |
| 🚧 | Advanced chart types (heatmap, Sankey, 3D, geo) |
| 🚧 | Database connections (PostgreSQL, MySQL, MongoDB) |
| 🚧 | Real-time streaming data (WebSockets) |
| 🚧 | Automated anomaly detection and forecasting |
| 🚧 | Dashboard sharing and collaboration |
| 🚧 | Cloud deployment and authentication |

See [docs/ROADMAP.md](docs/ROADMAP.md) for the full roadmap and competitor comparison matrix.

---

## Contributors

This project is being actively developed by:

| Name | GitHub |
|---|---|
| **Devrajsinh Gohil** | [@devrajsinh2012](https://github.com/devrajsinh2012) |
| **Vedantsinh Vaghela** | — |

---

## License

This project is open source. Contributions are welcome.
