
import { ImageAnnotatorClient } from '@google-cloud/vision';

const vision = new ImageAnnotatorClient();

export async function analyzeImage(imagePath: string) {
  try {
    const [result] = await vision.labelDetection(imagePath);
    const labels = result.labelAnnotations || [];
    
    const [objectResult] = await vision.objectLocalization(imagePath);
    const objects = objectResult.localizedObjectAnnotations || [];

    return {
      tags: labels.map(label => label.description || ''),
      description: labels[0]?.description || '',
      categories: objects.map(obj => obj.name || '')
    };
  } catch (error) {
    console.error('Error analyzing image:', error);
    return {
      tags: [],
      description: '',
      categories: []
    };
  }
}

export async function matchSimilarImages(targetImagePath: string, compareImagePath: string) {
  try {
    // Get features from both images
    const [targetResult] = await vision.labelDetection(targetImagePath);
    const [compareResult] = await vision.labelDetection(compareImagePath);
    
    const targetLabels = new Set(targetResult.labelAnnotations?.map(l => l.description) || []);
    const compareLabels = new Set(compareResult.labelAnnotations?.map(l => l.description) || []);
    
    // Calculate similarity score based on matching labels
    let matches = 0;
    targetLabels.forEach(label => {
      if (compareLabels.has(label)) matches++;
    });
    
    return matches / Math.max(targetLabels.size, compareLabels.size);
  } catch (error) {
    console.error('Error matching images:', error);
    return 0;
  }
}
