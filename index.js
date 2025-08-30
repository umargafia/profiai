import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import imageRoutes from './routes/imageRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ProfiAI - Professional Profile Picture Generator',
    data: {
      service: 'ProfiAI API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        generate: 'POST /api/images/generate',
        download: 'GET /api/images/download/:fileName',
        styles: 'GET /api/images/styles',
        health: 'GET /api/images/health',
      },
      timestamp: new Date().toISOString(),
    },
  });
});

// API Routes
app.use('/api/images', imageRoutes);

// Serve static files from output directory
app.use('/output', express.static(path.join(__dirname, 'output')));

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ENDPOINT_NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} not found.`,
      details: 'Please check the API documentation for available endpoints.',
    },
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected server error occurred.',
      details:
        process.env.NODE_ENV === 'development'
          ? error.message
          : 'Please try again later.',
    },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ProfiAI Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/`);
  console.log(
    `🖼️  Generate profile: POST http://localhost:${PORT}/api/images/generate`
  );
  console.log(
    `📋 Available styles: GET http://localhost:${PORT}/api/images/styles`
  );
  console.log(`⏰ Started at: ${new Date().toISOString()}`);

  // Check if REPLICATE_API_TOKEN is set
  if (!process.env.REPLICATE_API_TOKEN) {
    console.warn(
      '⚠️  WARNING: REPLICATE_API_TOKEN environment variable is not set!'
    );
    console.warn(
      '   Please set your Replicate API token to use the image generation features.'
    );
  } else {
    console.log('✅ Replicate API token is configured');
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🔄 Shutting down ProfiAI server gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🔄 Shutting down ProfiAI server gracefully...');
  process.exit(0);
});
