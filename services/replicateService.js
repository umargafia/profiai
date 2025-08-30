import Replicate from 'replicate';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

class ReplicateService {
  constructor() {
    this.replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
      userAgent: 'https://www.npmjs.com/package/create-replicate',
    });
    this.model =
      'zsxkib/instant-id-basic:beeceec1b60538a6b77c1549b8b1f91794b133c53443234feb8faa3c61ceab49';
  }

  async generateImage(imagePath, promptData) {
    try {
      // Convert local file path to a file URL for Replicate
      const imageUrl = await this.uploadImageToReplicate(imagePath);

      const input = {
        cfg: 4.5,
        image: imageUrl,
        steps: 30,
        width: 1600,
        height: 1600,
        prompt: promptData.prompt,
        denoise: 1,
        scheduler: 'karras',
        batch_size: 1,
        sampler_name: 'ddpm',
        output_format: 'webp',
        output_quality: 90,
        negative_prompt: promptData.negative_prompt,
        instantid_end_at: 1,
        instantid_weight: 1,
        instantid_start_at: 0,
      };

      console.log('Using model: %s', this.model);
      console.log('With input: %O', input);
      console.log('Running...');

      const output = await this.replicate.run(this.model, { input });
      console.log('Replicate generation completed!', output);

      return output;
    } catch (error) {
      console.error('Error in generateImage:', error);
      throw new Error(`Image generation failed: ${error.message}`);
    }
  }

  async uploadImageToReplicate(imagePath) {
    try {
      // Read the image file
      const imageBuffer = fs.readFileSync(imagePath);
      const base64Image = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(imagePath);

      // Create a data URL
      const dataUrl = `data:${mimeType};base64,${base64Image}`;

      return dataUrl;
    } catch (error) {
      throw new Error(`Failed to process image: ${error.message}`);
    }
  }

  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
    };
    return mimeTypes[ext] || 'image/jpeg';
  }

  async downloadAndSaveGeneratedImage(imageUrls, outputDir) {
    try {
      const savedImages = [];

      for (const imageUrl of imageUrls) {
        const uniqueId = uuidv4();
        const fileName = `generated_${uniqueId}.webp`;
        const outputPath = path.join(outputDir, fileName);

        console.log(`Downloading image from: ${imageUrl}`);

        const response = await axios({
          method: 'GET',
          url: imageUrl,
          responseType: 'stream',
        });

        const writer = fs.createWriteStream(outputPath);
        response.data.pipe(writer);

        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });

        const stats = fs.statSync(outputPath);

        savedImages.push({
          fileName,
          filePath: outputPath,
          size: stats.size,
          url: imageUrl,
          downloadedAt: new Date().toISOString(),
        });

        console.log(`Image saved successfully: ${outputPath}`);
      }

      return savedImages;
    } catch (error) {
      console.error('Error downloading generated image:', error);
      throw new Error(`Failed to download generated image: ${error.message}`);
    }
  }
}

export default ReplicateService;
