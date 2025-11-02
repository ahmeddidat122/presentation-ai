# AI Presentation Maker - Setup Guide

## Overview
This application generates PowerPoint presentations using AI based on user prompts and optional document uploads.

## Prerequisites
- Python 3.8 or higher
- Node.js 14 or higher
- npm or yarn

## Backend Setup

### 1. Navigate to the backend directory
```bash
cd backend
```

### 2. Create a virtual environment (recommended)
```bash
python -m venv venv
```

### 3. Activate the virtual environment
**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

### 4. Install dependencies
```bash
pip install -r requirements.txt
```

### 5. Set up environment variables
Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

Edit `.env` and add your OpenRouter API key:
```
OPENROUTER_API_KEY=your_actual_api_key_here
```

**Note:** You can get an API key from [OpenRouter](https://openrouter.ai/)

### 6. Run the backend server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`

## Frontend Setup

### 1. Navigate to the frontend directory
```bash
cd frontend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables (optional)
Create a `.env` file in the frontend directory:
```bash
cp .env.example .env
```

The default configuration should work if the backend is running on `http://localhost:8000`

### 4. Run the frontend development server
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. (Optional) Upload a reference document to provide context
3. Enter a prompt describing the presentation you want to create
4. Click "Generate Presentation"
5. The PowerPoint file will be automatically downloaded

## Example Prompts

- "Create a 5-slide presentation about climate change covering causes, effects, and solutions"
- "Make a business presentation about our Q4 sales performance with charts and key metrics"
- "Generate a training presentation on cybersecurity best practices for employees"

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
uvicorn app.main:app --reload --port 8001
```

**Missing dependencies:**
```bash
pip install -r requirements.txt --upgrade
```

### Frontend Issues

**Port 3000 already in use:**
The app will prompt you to use a different port (usually 3001)

**Module not found errors:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## Project Structure

```
ai-presentation-maker/
├── backend/
│   ├── app/
│   │   ├── api.py              # API routes
│   │   ├── main.py             # FastAPI application
│   │   ├── models/
│   │   │   └── schemas.py      # Pydantic models
│   │   ├── services/
│   │   │   ├── openrouter_client.py  # OpenRouter API integration
│   │   │   └── pptx_generator.py     # PowerPoint generation
│   │   └── utils/
│   ├── temp/                   # Temporary file storage
│   ├── output/                 # Generated presentations
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── apiClient.ts    # API client
│   │   ├── components/
│   │   │   ├── DocumentUploader.tsx
│   │   │   ├── PromptForm.tsx
│   │   │   └── PresentationPreview.tsx
│   │   ├── styles/
│   │   │   └── globals.css
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── .env.example
└── README.md
```

## API Endpoints

### `POST /generate-presentation/`
Generate a PowerPoint presentation

**Parameters:**
- `prompt` (form data, required): Description of the presentation
- `file` (form data, optional): Reference document

**Response:**
- PowerPoint file (`.pptx`)

### `GET /health`
Health check endpoint

**Response:**
```json
{
  "status": "healthy"
}
```

## Technologies Used

### Backend
- FastAPI - Modern web framework
- python-pptx - PowerPoint generation
- aiohttp - Async HTTP client
- OpenRouter API - AI content generation

### Frontend
- React 18 - UI framework
- TypeScript - Type safety
- Axios - HTTP client

## License
MIT

