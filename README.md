# ProfiAI - Professional Profile Picture Generator

An Express.js API that transforms uploaded photos into professional LinkedIn-style profile pictures using Replicate's InstantID AI model.

## 🚀 Features

- Upload any photo and transform it into a professional profile picture
- 8 different professional styles (business, executive, creative, etc.)
- High-quality 1600x1600 WebP output
- Downloadable images with detailed metadata
- RESTful API with comprehensive error handling
- Modular Express architecture

## 📋 Requirements

- Node.js 18 or later
- Replicate API token
- At least 1GB free disk space for image processing

## ⚙️ Installation

1. **Clone and install dependencies:**

```bash
npm install
```

2. **Set up environment variables:**
   Create a `.env` file in the root directory:

```bash
REPLICATE_API_TOKEN=your_replicate_api_token_here
PORT=3000
NODE_ENV=development
```

Get your Replicate API token from [replicate.com/account](http://replicate.com/account)

3. **Start the server:**

```bash
npm start
```

The server will start on `http://localhost:3000`

## 🔧 API Endpoints

### 1. Health Check

```http
GET /
```

Returns API status and available endpoints.

### 2. Generate Profile Picture

```http
POST /api/images/generate
Content-Type: multipart/form-data

{
  "image": [uploaded image file],
  "style": "professional" // optional
}
```

**Available Styles:**

- `professional` (default) - Clean business attire
- `executive` - Senior leadership style
- `creative` - Modern creative professional
- `consultant` - Approachable consulting style
- `tech` - Technology industry style
- `finance` - Conservative financial style
- `healthcare` - Medical professional style
- `legal` - Legal professional style

**Response:**

```json
{
  "success": true,
  "message": "Professional profile picture generated successfully",
  "data": {
    "style": "professional",
    "originalImage": {
      "name": "photo.jpg",
      "size": 2048576,
      "mimetype": "image/jpeg"
    },
    "generatedImages": [
      {
        "fileName": "generated_abc123.webp",
        "size": 856432,
        "downloadUrl": "/api/images/download/generated_abc123.webp",
        "generatedAt": "2024-01-20T10:30:00.000Z"
      }
    ],
    "generationParams": {
      "model": "zsxkib/instant-id-basic",
      "width": 1600,
      "height": 1600,
      "format": "webp",
      "quality": 90
    }
  }
}
```

### 3. Download Generated Image

```http
GET /api/images/download/{fileName}
```

Downloads the generated image file directly.

### 4. Get Available Styles

```http
GET /api/images/styles
```

Returns all available professional styles with descriptions.

### 5. Service Health Check

```http
GET /api/images/health
```

Returns image service status.

## 📱 Usage Examples

### Using cURL

```bash
# Generate professional profile picture
curl -X POST http://localhost:3000/api/images/generate \
  -F "image=@/path/to/your/photo.jpg" \
  -F "style=executive"

# Download generated image
curl -O http://localhost:3000/api/images/download/generated_abc123.webp
```

### Using JavaScript Fetch

```javascript
const formData = new FormData();
formData.append('image', fileInput.files[0]);
formData.append('style', 'professional');

const response = await fetch('/api/images/generate', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
if (result.success) {
  // Image generated successfully
  const downloadUrl = result.data.generatedImages[0].downloadUrl;
  // Use downloadUrl to display or download the image
}
```

## 🏗️ Project Structure

```
my-replicate-app/
├── config/
│   └── prompts.js          # Professional style prompts
├── controllers/
│   └── imageController.js  # Image generation logic
├── routes/
│   └── imageRoutes.js      # API route definitions
├── services/
│   └── replicateService.js # Replicate API integration
├── uploads/                # Temporary uploaded files
├── output/                 # Generated images
└── index.js               # Express app entry point
```

## 🔧 Configuration

The app preserves all original Replicate InstantID parameters:

- **Model**: `zsxkib/instant-id-basic`
- **Resolution**: 1600x1600 pixels
- **Format**: WebP with 90% quality
- **Steps**: 30 denoising steps
- **Scheduler**: Karras
- **InstantID Weight**: 1.0 (maximum face similarity)

## 📝 Error Handling

The API provides detailed error responses:

```json
{
  "success": false,
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "File size exceeds the maximum allowed limit of 10MB.",
    "details": "Please upload a smaller image file."
  }
}
```

**Common Error Codes:**

- `MISSING_IMAGE` - No image uploaded
- `INVALID_FILE_TYPE` - Unsupported file format
- `FILE_TOO_LARGE` - File exceeds 10MB limit
- `INVALID_STYLE` - Unknown style parameter
- `AUTHENTICATION_ERROR` - Invalid Replicate API token
- `AI_MODEL_ERROR` - Image generation failed

## 🛡️ Security Features

- File type validation (JPEG, PNG, WebP only)
- File size limits (10MB maximum)
- Automatic cleanup of temporary files
- CORS protection
- Input sanitization

## 🚀 Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Configure appropriate `FRONTEND_URL` for CORS
3. Ensure sufficient disk space for image processing
4. Consider implementing rate limiting
5. Set up proper logging and monitoring

## 📄 License

This project uses the Replicate API and is subject to their terms of service.
