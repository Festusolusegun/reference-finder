# 📚 Reference Finder 2.0

> AI-powered academic citation engine — fixes in-text citations and generates a complete numbered reference list for any thesis or paper.

Built with **FastAPI** + **Claude (Anthropic)** + **React + Vite**.

---

## ✨ Features

- **Auto-generate mode** — paste your thesis, get back a fully cited version with a numbered reference list
- **Match mode** — provide your own reference list; the AI matches claims and renumbers everything
- **5 citation styles** — Vancouver, APA, IEEE, Harvard, Chicago
- **CrossRef enrichment** — automatically fetches DOIs for generated references
- **PDF upload** — drag-and-drop `.txt`, `.md`, or `.pdf` files
- **Export** — copy annotated text + references, or download as `.txt`
- **Semantic matching** (optional) — `sentence-transformers` + FAISS for embedding-based reference ranking

---

## 🗂 Project Structure

```
reference-finder/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI app entry point
│   │   ├── api/routes.py           # /process and /upload endpoints
│   │   ├── services/
│   │   │   ├── pipeline.py         # Orchestrates the full citation pipeline
│   │   │   ├── formatter.py        # Builds Claude system prompts
│   │   │   ├── citation_detector.py
│   │   │   ├── reference_resolver.py  # CrossRef DOI enrichment
│   │   │   ├── semantic_matcher.py    # Embedding-based ranking (optional)
│   │   │   └── renumbering.py
│   │   ├── models/schemas.py       # Pydantic request/response models
│   │   ├── utils/
│   │   │   ├── file_parser.py      # .txt / .pdf extraction
│   │   │   └── text_utils.py
│   │   └── core/config.py          # Settings from .env
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                 # Root component + layout
│   │   ├── api.js                  # Axios client
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Controls.jsx        # Mode tabs + citation style selector
│   │   │   ├── Editor.jsx          # Thesis + reference textarea inputs
│   │   │   ├── OutputPanel.jsx     # Annotated text + reference list tabs
│   │   │   └── StatusBar.jsx       # Loading / error indicator
│   │   ├── hooks/
│   │   │   ├── useProcess.js       # API call state management
│   │   │   └── useCopy.js          # Clipboard helper
│   │   └── styles/
│   │       ├── globals.css         # Design tokens + animations
│   │       └── App.module.css
│   ├── index.html
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start (Local — No Docker)

### 1. Clone & configure

```bash
git clone <your-repo>
cd reference-finder
```

### 2. Backend setup

```bash
cd backend

# Copy and fill in your API key
cp .env.example .env
# Edit .env: set ANTHROPIC_API_KEY=sk-ant-...

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload --port 8000
```

The backend will be available at **http://localhost:8000**
API docs (Swagger): **http://localhost:8000/docs**

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at **http://localhost:3000**

---

## 🐳 Docker (Full Stack)

```bash
# 1. Set your API key
cp backend/.env.example backend/.env
# Edit backend/.env and add your ANTHROPIC_API_KEY

# 2. Build and start everything
docker-compose up --build

# App:     http://localhost:3000
# API:     http://localhost:8000
# Docs:    http://localhost:8000/docs
```

To stop:
```bash
docker-compose down
```

---

## ⚙️ Environment Variables

Create `backend/.env` from `.env.example`:

| Variable             | Description                                  | Default                        |
|----------------------|----------------------------------------------|--------------------------------|
| `ANTHROPIC_API_KEY`  | Your Anthropic API key (**required**)         | —                              |
| `MODEL_NAME`         | Claude model to use                          | `claude-sonnet-4-20250514`     |
| `MAX_TOKENS`         | Max output tokens per request                | `8000`                         |
| `ALLOWED_ORIGINS`    | CORS origins (JSON array)                    | `["http://localhost:3000"]`    |
| `CROSSREF_EMAIL`     | Email for CrossRef API (polite pool)         | `app@referencefinder.io`       |

---

## 🧠 Optional: Semantic Matching

For embedding-based citation ranking, install the optional ML dependencies:

```bash
pip install sentence-transformers faiss-cpu numpy
```

Then uncomment the relevant lines in `backend/requirements.txt`.

This enables `semantic_matcher.py` to rank references using bi-encoder + cross-encoder models, improving accuracy on "match mode" when your reference list is large.

---

## 🌐 Deploying to Production

### Backend → Render / Railway

1. Push `backend/` to a GitHub repo
2. Connect to [Render](https://render.com) or [Railway](https://railway.app)
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port 10000`
5. Add environment variables in the dashboard

### Frontend → Vercel / Netlify

1. Push `frontend/` to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Set `VITE_API_URL` to your backend URL
4. Update `vite.config.js` proxy target to match

### Full Docker → VPS (DigitalOcean / AWS EC2)

```bash
# On your server
git clone <your-repo>
cd reference-finder
cp backend/.env.example backend/.env
# Set ANTHROPIC_API_KEY in backend/.env
docker-compose up -d --build
```

---

## 📡 API Reference

### `POST /api/process`

Process a thesis and return annotated text + reference list.

**Request body:**
```json
{
  "thesis": "Your full paper text here...",
  "references": null,
  "mode": "auto",
  "citation_style": "Vancouver"
}
```

| Field            | Type   | Values                                    |
|------------------|--------|-------------------------------------------|
| `thesis`         | string | Full paper text (required)                |
| `references`     | string | Existing reference list (optional)        |
| `mode`           | string | `"auto"` or `"match"`                     |
| `citation_style` | string | `Vancouver`, `APA`, `IEEE`, `Harvard`, `Chicago` |

**Response:**
```json
{
  "annotated_text": "The full paper with [1] citations inserted...",
  "references": [
    {
      "number": 1,
      "citation": "Smith, J. (2020). Title. Journal, 10(2), 1–8.",
      "doi": "10.1000/example",
      "confidence": 0.87
    }
  ],
  "stats": {
    "citations_added": 12,
    "unique_refs": 8,
    "claims_found": 15
  }
}
```

### `POST /api/upload`

Upload a `.txt`, `.md`, or `.pdf` and receive extracted text.

**Response:**
```json
{
  "text": "Extracted plain text...",
  "word_count": 3421
}
```

### `GET /health`

```json
{ "status": "ok", "version": "2.0.0" }
```

---

## 🛠 Tech Stack

| Layer     | Tech                                      |
|-----------|-------------------------------------------|
| AI        | Anthropic Claude (claude-sonnet-4)        |
| Backend   | FastAPI, Uvicorn, httpx, pydantic         |
| PDF parse | pypdf                                     |
| Semantics | sentence-transformers, faiss-cpu (opt.)   |
| CrossRef  | CrossRef REST API (free, no key needed)   |
| Frontend  | React 18, Vite, CSS Modules               |
| Styling   | Playfair Display + Fira Code + Outfit     |
| Deploy    | Docker, nginx, docker-compose             |

---

## 📄 License

MIT — free to use, modify, and deploy.
