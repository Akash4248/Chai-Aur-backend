# PDF Gemini Backend API

Backend API that processes PDF files using Google's Gemini API to extract tags, summary, and generate a new filename.

## Features

- Handles PDF files of all sizes:
  - Direct upload for files ≤ 20MB
  - File API for files 20MB-50MB
  - Chunked processing for files >50MB
- Extracts tags, summary, and generates new filename from PDF content
- RESTful API with proper error handling

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-pro
MAX_FILE_SIZE=100000000
```

**Important:** 
- Replace `your_gemini_api_key_here` with your actual Gemini API key. You can get one from [Google AI Studio](https://makersuite.google.com/app/apikey).
- `GEMINI_MODEL` is optional (defaults to `gemini-pro`). Other options include `gemini-1.5-flash`, `gemini-pro-vision`, etc.

### 3. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

### Health Check
```
GET /health
```
Returns server status.

### Process PDF
```
POST /api/process-pdf
Content-Type: multipart/form-data
Body: pdf (file)
```

**Response:**
```json
{
  "success": true,
  "originalFilename": "example.pdf",
  "tags": "technology, programming, tutorial",
  "summary": "This document discusses...",
  "newFilename": "technology-programming-tutorial"
}
```

## Testing with cURL

```bash
curl -X POST http://localhost:3000/api/process-pdf \
  -F "pdf=@path/to/your/file.pdf"
```

## File Size Handling

The API automatically selects the appropriate method based on file size:
- **≤ 20MB**: Direct upload (fastest)
- **20MB - 50MB**: File API upload
- **> 50MB**: Large file processing with File API

## Error Handling

The API returns appropriate HTTP status codes:
- `200`: Success
- `400`: Bad request (no file, wrong file type, file too large)
- `500`: Server error

## Project Structure

```
backend/
├── server.js              # Main server file
├── services/
│   └── geminiService.js   # Gemini API integration
├── uploads/               # Temporary file storage (auto-created)
├── package.json
├── .env                   # Environment variables (create this)
└── README.md
```

