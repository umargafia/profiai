import ReplicateService from '../services/replicateService.js';
import { getPromptByStyle } from '../config/prompts.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ImageController {
  constructor() {
    this.replicateService = new ReplicateService();
    this.outputDir = path.join(__dirname, '..', 'output');

    // Ensure output directory exists
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async generateProfilePicture(req, res) {
    try {
      // Validate request
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_IMAGE',
            message: 'No image file uploaded. Please upload an image file.',
            details:
              'The request must include an image file in the upload field.',
          },
        });
      }

      const { style = 'professional' } = req.body;

      console.log(`Processing image generation request:`, {
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        style: style,
      });

      // Get prompt configuration based on style
      const promptData = getPromptByStyle(style);

      if (!promptData) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_STYLE',
            message: `Invalid style '${style}'. Available styles: professional, executive, creative, consultant, tech, finance, healthcare, legal`,
            details: 'Please provide a valid style parameter.',
          },
        });
      }

      // Generate image using Replicate
      console.log(`Generating image with style: ${style}`);
      const replicateOutput = await this.replicateService.generateImage(
        req.file.path,
        promptData
      );

      if (!replicateOutput || replicateOutput.length === 0) {
        return res.status(500).json({
          success: false,
          error: {
            code: 'GENERATION_FAILED',
            message:
              'Image generation completed but no output received from AI model.',
            details:
              'The AI model did not return any generated images. Please try again.',
          },
        });
      }

      // Download and save generated images
      console.log('Downloading and saving generated images...');
      const savedImages =
        await this.replicateService.downloadAndSaveGeneratedImage(
          replicateOutput,
          this.outputDir
        );

      // Clean up uploaded file
      try {
        fs.unlinkSync(req.file.path);
        console.log('Temporary uploaded file cleaned up');
      } catch (cleanupError) {
        console.warn('Failed to cleanup temporary file:', cleanupError.message);
      }

      // Prepare response with all image information
      const response = {
        success: true,
        message: 'Professional profile picture generated successfully',
        data: {
          style: style,
          prompt: promptData.prompt,
          originalImage: {
            name: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype,
          },
          generatedImages: savedImages.map((img) => ({
            fileName: img.fileName,
            size: img.size,
            downloadUrl: `/api/images/download/${img.fileName}`,
            generatedAt: img.downloadedAt,
            originalUrl: img.url,
          })),
          generationParams: {
            model: 'zsxkib/instant-id-basic',
            width: 1600,
            height: 1600,
            format: 'webp',
            quality: 90,
            steps: 30,
          },
          totalImages: savedImages.length,
          processingTime: new Date().toISOString(),
        },
      };

      console.log('Image generation completed successfully');
      res.status(200).json(response);
    } catch (error) {
      console.error('Error in generateProfilePicture:', error);

      // Clean up uploaded file in case of error
      if (req.file && req.file.path) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
          console.warn(
            'Failed to cleanup temporary file after error:',
            cleanupError.message
          );
        }
      }

      // Determine error type and return appropriate response
      let errorResponse = {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred during image generation.',
          details: error.message,
        },
      };

      if (error.message.includes('API token')) {
        errorResponse.error = {
          code: 'AUTHENTICATION_ERROR',
          message: 'Invalid or missing Replicate API token.',
          details:
            'Please check your REPLICATE_API_TOKEN environment variable.',
        };
      } else if (
        error.message.includes('network') ||
        error.message.includes('timeout')
      ) {
        errorResponse.error = {
          code: 'NETWORK_ERROR',
          message: 'Network error occurred while processing the request.',
          details: 'Please check your internet connection and try again.',
        };
      } else if (error.message.includes('Image generation failed')) {
        errorResponse.error = {
          code: 'AI_MODEL_ERROR',
          message: 'The AI model failed to generate the image.',
          details: error.message,
        };
      }

      res.status(500).json(errorResponse);
    }
  }

  async downloadImage(req, res) {
    try {
      const { fileName } = req.params;

      if (!fileName) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_FILENAME',
            message: 'Filename is required for download.',
            details: 'Please provide a valid filename in the request.',
          },
        });
      }

      const filePath = path.join(this.outputDir, fileName);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'FILE_NOT_FOUND',
            message: `Image file '${fileName}' not found.`,
            details:
              'The requested image file does not exist or may have been deleted.',
          },
        });
      }

      const stats = fs.statSync(filePath);

      // Set appropriate headers for image download
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Content-Length', stats.size);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${fileName}"`
      );
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year cache

      // Stream the file
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      fileStream.on('error', (error) => {
        console.error('Error streaming file:', error);
        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            error: {
              code: 'DOWNLOAD_ERROR',
              message: 'Error occurred while downloading the image.',
              details: error.message,
            },
          });
        }
      });
    } catch (error) {
      console.error('Error in downloadImage:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'DOWNLOAD_ERROR',
          message: 'An error occurred while processing the download request.',
          details: error.message,
        },
      });
    }
  }

  async getAvailableStyles(req, res) {
    try {
      const styles = {
        professional: 'Clean, sharp professional portrait in business attire',
        executive:
          'Senior executive in premium business suit, authoritative pose',
        creative: 'Modern creative professional, stylish business casual',
        consultant: 'Approachable yet authoritative consulting professional',
        tech: 'Modern technology professional, smart casual business attire',
        finance: 'Conservative business attire, financial industry standard',
        healthcare: 'Medical professional in appropriate attire',
        legal: 'Attorney or legal professional in formal business attire',
      };

      res.status(200).json({
        success: true,
        message: 'Available profile picture styles',
        data: {
          styles: styles,
          defaultStyle: 'professional',
          totalStyles: Object.keys(styles).length,
        },
      });
    } catch (error) {
      console.error('Error in getAvailableStyles:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Error retrieving available styles.',
          details: error.message,
        },
      });
    }
  }
}

export default ImageController;
