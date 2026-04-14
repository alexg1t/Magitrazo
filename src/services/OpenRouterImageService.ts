/*
 * OpenRouter image generation service
 *
 * Uses OpenRouter API to generate images via various models (DALL-E, Flux, etc.)
 * OpenRouter abstracts multiple image generation providers through one API.
 *
 * NOTE: The API key (INK_OPENROUTER_API_KEY) is embedded into the client
 * bundle at build time and visible in browser DevTools. Only use a scoped,
 * low-privilege, rate-limited key. For production, route calls through a
 * backend proxy that holds the secret server-side.
 */

export interface ImageGenerationRequest {
  prompt: string;
  width?: number;
  height?: number;
}

export interface ImageGenerationResult {
  imageDataUrl: string;
}

export interface OpenRouterImageServiceInterface {
  generateImage(request: ImageGenerationRequest, signal: AbortSignal): Promise<ImageGenerationResult>;
}

class OpenRouterImageService implements OpenRouterImageServiceInterface {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    console.warn(
      '[OpenRouterImageService] Using real OpenRouter API key from client bundle. ' +
      'For production, route requests through a backend proxy.'
    );
  }

  async generateImage(request: ImageGenerationRequest, signal: AbortSignal): Promise<ImageGenerationResult> {
    // Use OpenRouter's image generation endpoint
    // Models available: dall-e-3, dall-e-2, flux-pro, stable-diffusion-3, etc.
    const response = await fetch('https://openrouter.ai/api/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.href : 'http://localhost:5173',
        'X-Title': 'Ink Playground - Trazo Mágico',
      },
      body: JSON.stringify({
        model: 'dall-e-3', // Free tier or cheap model
        prompt: request.prompt,
        size: `${request.width || 1024}x${request.height || 1024}`,
        quality: 'standard',
        n: 1,
      }),
      signal,
    });

    if (!response.ok) {
      let errorText = '';
      try { 
        const error = await response.json();
        errorText = JSON.stringify(error);
      } catch { 
        errorText = await response.text();
      }
      throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
    }

    const result = await response.json();
    const imageUrl: string = result.data?.[0]?.url;
    if (!imageUrl) {
      throw new Error('OpenRouter returned no image URL');
    }

    // Convert URL to data URL if needed
    try {
      const imageResponse = await fetch(imageUrl, { signal });
      if (!imageResponse.ok) {
        throw new Error(`Failed to fetch image from URL: ${imageResponse.status}`);
      }
      const blob = await imageResponse.blob();
      const dataUrl = await blobToDataUrl(blob);
      return { imageDataUrl: dataUrl };
    } catch (err) {
      // If conversion fails, return the URL as-is wrapped in data URI format
      console.warn('Could not convert OpenRouter image to data URL, using URL directly:', err);
      return { imageDataUrl: imageUrl };
    }
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const SAMPLE_IMAGES = [
  '/sample-images/sample1.png',
  '/sample-images/sample2.png',
  '/sample-images/sample3.png',
];

class FakeOpenRouterImageService implements OpenRouterImageServiceInterface {
  private callCount = 0;

  async generateImage(_request: ImageGenerationRequest, signal: AbortSignal): Promise<ImageGenerationResult> {
    await new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      };
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve();
      }, 2000);
      signal.addEventListener('abort', onAbort, { once: true });
    });

    const sampleUrl = SAMPLE_IMAGES[this.callCount % SAMPLE_IMAGES.length];
    this.callCount++;

    const response = await fetch(sampleUrl, { signal });
    if (!response.ok) {
      throw new Error(`Failed to fetch sample image: ${response.status}`);
    }
    const blob = await response.blob();
    const dataUrl = await blobToDataUrl(blob);
    return { imageDataUrl: dataUrl };
  }
}

let instance: OpenRouterImageServiceInterface | null = null;

export function getOpenRouterImageService(): OpenRouterImageServiceInterface {
  if (!instance) {
    const apiKey = import.meta.env.INK_OPENROUTER_API_KEY as string | undefined;
    if (apiKey) {
      instance = new OpenRouterImageService(apiKey);
    } else {
      console.warn('[OpenRouterImageService] No API key found, using fake service');
      instance = new FakeOpenRouterImageService();
    }
  }
  return instance;
}
