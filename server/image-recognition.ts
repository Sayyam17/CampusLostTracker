
import { createWorker } from 'tesseract.js';
import * as tf from '@tensorflow/tfjs-node';
import { log } from './vite';

// Load image classification model
let model: tf.GraphModel | null = null;

// Initialize the model
export async function initializeModel() {
  try {
    // Use a pre-trained MobileNet model
    model = await tf.loadGraphModel(
      'https://tfhub.dev/google/tfjs-model/imagenet/mobilenet_v2_100_224/classification/3/default/1',
      { fromTFHub: true }
    );
    log('Image recognition model loaded successfully', 'image-rec');
    return true;
  } catch (error) {
    log(`Failed to load image recognition model: ${(error as Error).message}`, 'image-rec');
    return false;
  }
}

// Initialize in background
initializeModel().catch(err => {
  log(`Model initialization error: ${err.message}`, 'image-rec');
});

// Process image to extract text and classify content
export async function analyzeImage(imagePath: string): Promise<{
  text: string;
  categories: string[];
  confidence: number[];
}> {
  try {
    const results = await Promise.all([
      extractTextFromImage(imagePath),
      classifyImage(imagePath)
    ]);

    return {
      text: results[0],
      categories: results[1].categories,
      confidence: results[1].confidence
    };
  } catch (error) {
    log(`Image analysis failed: ${(error as Error).message}`, 'image-rec');
    return {
      text: '',
      categories: [],
      confidence: []
    };
  }
}

// Extract text from image using OCR
async function extractTextFromImage(imagePath: string): Promise<string> {
  try {
    const worker = await createWorker();
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    
    const { data } = await worker.recognize(imagePath);
    await worker.terminate();
    
    return data.text || '';
  } catch (error) {
    log(`OCR processing failed: ${(error as Error).message}`, 'image-rec');
    return '';
  }
}

// Classify image content
async function classifyImage(imagePath: string): Promise<{
  categories: string[];
  confidence: number[];
}> {
  if (!model) {
    return { categories: [], confidence: [] };
  }
  
  try {
    // Read the image and convert to tensor
    const imageBuffer = require('fs').readFileSync(imagePath);
    const tfImage = tf.node.decodeImage(imageBuffer);
    
    // Resize and normalize the image
    const resizedImage = tf.image.resizeBilinear(tfImage as tf.Tensor3D, [224, 224]);
    const expandedImage = resizedImage.expandDims(0);
    const normalizedImage = expandedImage.div(255.0);
    
    // Make prediction
    const predictions = model.predict(normalizedImage) as tf.Tensor;
    
    // Get top 5 predictions
    const values = predictions.dataSync();
    const valuesAndIndices = Array.from(values).map((value, index) => ({ value, index }));
    const topResults = valuesAndIndices
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
    
    // Load ImageNet class names
    const classNames = require('./imagenet_classes.json');
    
    // Convert to categories and confidence
    const categories = topResults.map(r => classNames[r.index]);
    const confidence = topResults.map(r => r.value);
    
    // Clean up tensors
    tfImage.dispose();
    resizedImage.dispose();
    expandedImage.dispose();
    normalizedImage.dispose();
    predictions.dispose();
    
    return { categories, confidence };
  } catch (error) {
    log(`Image classification failed: ${(error as Error).message}`, 'image-rec');
    return { categories: [], confidence: [] };
  }
}

// Helper function to suggest item categories based on image analysis
export function suggestItemCategory(analysis: { text: string; categories: string[] }): string | null {
  const categoryMapping: Record<string, string[]> = {
    'electronics': ['phone', 'laptop', 'computer', 'tablet', 'headphones', 'camera', 'charger'],
    'accessories': ['watch', 'jewelry', 'ring', 'necklace', 'bracelet', 'earring', 'glasses', 'sunglasses'],
    'personal': ['wallet', 'purse', 'bag', 'backpack', 'umbrella', 'hat', 'cap'],
    'documents': ['id', 'card', 'license', 'passport', 'book', 'notebook'],
    'keys': ['key', 'keychain', 'fob', 'keycard'],
    'clothing': ['jacket', 'coat', 'sweater', 'shirt', 'pants', 'shoes', 'boots']
  };
  
  // Combine OCR text and image classifications
  const allTerms = [
    ...analysis.text.toLowerCase().split(/\s+/),
    ...analysis.categories.map(c => c.toLowerCase())
  ];
  
  // Find matching categories
  for (const [category, keywords] of Object.entries(categoryMapping)) {
    if (keywords.some(keyword => allTerms.some(term => term.includes(keyword)))) {
      return category;
    }
  }
  
  return null;
}
