/*
 * Pollinations.ai image generation via Vercel proxy
 * 
 * Calls /api/generateImage (Vercel serverless function) which handles
 * the Pollinations API call backend-side to avoid CORS issues.
 * 
 * Fallback: If API fails, uses Canvas-based generation
 */

export interface ImageGenerationRequest {
  prompt: string;
  width?: number;
  height?: number;
}

export interface ImageGenerationResult {
  imageDataUrl: string;
}

export interface ImageServiceInterface {
  generateImage(request: ImageGenerationRequest, signal: AbortSignal): Promise<ImageGenerationResult>;
}

class PollinationsImageService implements ImageServiceInterface {
  async generateImage(request: ImageGenerationRequest, signal: AbortSignal): Promise<ImageGenerationResult> {
    const width = request.width || 512;
    const height = request.height || 512;
    
    console.log('[PollinationsImageService] Generating image via Vercel proxy for:', request.prompt.substring(0, 60) + '...');
    
    try {
      // Call local Vercel API (no CORS issues since it's same-origin)
      const baseUrl = typeof window !== 'undefined' && window.location.hostname === 'localhost'
        ? 'http://localhost:3000' // Local dev with `vercel dev`
        : ''; // Production uses relative URLs
      
      const endpoint = `${baseUrl}/api/generateImage`;
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: request.prompt,
          width,
          height,
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error(`Vercel API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.imageDataUrl) {
        throw new Error('No image URL in response');
      }

      console.log('[PollinationsImageService] Image generated successfully');
      return { imageDataUrl: data.imageDataUrl };
    } catch (err) {
      console.error('[PollinationsImageService] Vercel API error:', err);
      console.log('[PollinationsImageService] Falling back to Canvas generation');
      
      // Fallback to Canvas when API fails
      const canvasService = new CanvasImageService();
      return canvasService.generateImage(request, signal);
    }
  }
}

/**
 * Fallback: Canvas-based image generation when API is unavailable
 */
class CanvasImageService implements ImageServiceInterface {
  async generateImage(request: ImageGenerationRequest, signal: AbortSignal): Promise<ImageGenerationResult> {
    const width = request.width || 512;
    const height = request.height || 512;
    
    console.log('[CanvasImageService] Generating Canvas fallback image for:', request.prompt.substring(0, 60) + '...');
    
    // Simulate API delay
    await new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const timer = setTimeout(() => resolve(), 1000);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      }, { once: true });
    });

    const dataUrl = this.generateDetailedScene(width, height, request.prompt);
    return { imageDataUrl: dataUrl };
  }

  private generateDetailedScene(width: number, height: number, prompt: string): string {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const analysis = this.analyzePrompt(prompt);
    
    this.paintSky(ctx, width, height, analysis);
    this.paintBackground(ctx, width, height, analysis);
    this.paintMidground(ctx, width, height, analysis);
    this.paintForeground(ctx, width, height, analysis);
    this.addEffects(ctx, width, height, analysis);

    return canvas.toDataURL('image/png');
  }

  private analyzePrompt(prompt: string) {
    const lower = prompt.toLowerCase();
    
    let theme = 'neutral';
    let mood = 'calm';
    let setting = 'outdoor';
    let mainSubject = 'landscape';
    let timeOfDay = 'day';
    
    if (lower.includes('fuego') || lower.includes('llama')) theme = 'fire';
    else if (lower.includes('agua') || lower.includes('mar') || lower.includes('río')) theme = 'water';
    else if (lower.includes('bosque') || lower.includes('árbol')) theme = 'forest';
    else if (lower.includes('montaña') || lower.includes('pico')) theme = 'mountain';
    else if (lower.includes('ciudad') || lower.includes('urbano')) theme = 'city';
    else if (lower.includes('noche') || lower.includes('luna')) theme = 'night';
    
    if (lower.includes('triste') || lower.includes('oscuro')) mood = 'dark';
    else if (lower.includes('alegr') || lower.includes('feliz')) mood = 'happy';
    
    if (lower.includes('personaje') || lower.includes('persona')) mainSubject = 'character';
    if (lower.includes('interior') || lower.includes('casa')) setting = 'indoor';
    if (lower.includes('noche')) timeOfDay = 'night';
    else if (lower.includes('atardecer')) timeOfDay = 'sunset';
    else if (lower.includes('amanecer')) timeOfDay = 'sunrise';
    
    return { theme, mood, setting, mainSubject, timeOfDay, prompt: lower };
  }

  private paintSky(ctx: CanvasRenderingContext2D, w: number, h: number, analysis: any) {
    const { theme, timeOfDay } = analysis;
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    
    if (timeOfDay === 'night') {
      gradient.addColorStop(0, '#0a0e27');
      gradient.addColorStop(1, '#2d1b42');
    } else if (timeOfDay === 'sunset') {
      gradient.addColorStop(0, '#ff6b35');
      gradient.addColorStop(1, '#fdb833');
    } else if (timeOfDay === 'sunrise') {
      gradient.addColorStop(0, '#ffa07a');
      gradient.addColorStop(1, '#b0e0e6');
    } else {
      gradient.addColorStop(0, '#87ceeb');
      gradient.addColorStop(1, '#e0f6ff');
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }

  private paintBackground(ctx: CanvasRenderingContext2D, w: number, h: number, analysis: any) {
    const { theme } = analysis;
    const skyHeight = h * 0.4;
    
    if (theme === 'water') {
      ctx.fillStyle = '#1e90ff';
      ctx.fillRect(0, skyHeight, w, h - skyHeight);
    } else if (theme === 'forest') {
      ctx.fillStyle = '#2d5016';
      ctx.fillRect(0, skyHeight * 0.8, w, h - skyHeight * 0.8);
    } else if (theme === 'city') {
      ctx.fillStyle = '#696969';
      ctx.fillRect(0, skyHeight, w, h - skyHeight);
    }
  }

  private paintMidground(ctx: CanvasRenderingContext2D, w: number, h: number, analysis: any) {
    const { theme } = analysis;
    
    if (theme === 'forest') {
      this.drawForest(ctx, w, h);
    } else if (theme === 'city') {
      this.drawCityscape(ctx, w, h);
    }
  }

  private drawForest(ctx: CanvasRenderingContext2D, w: number, h: number) {
    for (let i = 0; i < 5; i++) {
      const x = (i * w) / 5;
      ctx.fillStyle = `hsl(100, 60%, ${30 + i * 10}%)`;
      ctx.fillRect(x + w * 0.02, h * 0.4, w * 0.15, h * 0.4);
    }
  }

  private drawCityscape(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const heights = [h * 0.38, h * 0.48, h * 0.35, h * 0.53];
    heights.forEach((height, i) => {
      const x = (i * w) / heights.length;
      const bw = w / heights.length;
      ctx.fillStyle = `hsl(0, 0%, ${40 + i * 5}%)`;
      ctx.fillRect(x, h - height, bw, height);
      
      ctx.fillStyle = 'hsl(60, 100%, 60%)';
      for (let wx = x + 5; wx < x + bw - 5; wx += 15) {
        for (let wy = h - height + 5; wy < h - 5; wy += 15) {
          ctx.fillRect(wx, wy, 8, 8);
        }
      }
    });
  }

  private paintForeground(ctx: CanvasRenderingContext2D, w: number, h: number, analysis: any) {
    const shadowGradient = ctx.createLinearGradient(0, 0, 0, h);
    shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    ctx.fillStyle = shadowGradient;
    ctx.fillRect(0, 0, w, h);
  }

  private addEffects(ctx: CanvasRenderingContext2D, w: number, h: number, analysis: any) {
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 20;
      data[i] += noise;
      data[i + 1] += noise;
      data[i + 2] += noise;
    }
    ctx.putImageData(imageData, 0, 0);
  }
}

let instance: ImageServiceInterface | null = null;

export function getPollinationsImageService(): ImageServiceInterface {
  if (!instance) {
    console.log('[ImageService] Initialized Pollinations service (with Canvas fallback)');
    instance = new PollinationsImageService();
  }
  return instance;
}
