import { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt, width = 512, height = 512 } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const apiKey = process.env.POLLINATIONS_API_KEY;
    if (!apiKey) {
      console.error('POLLINATIONS_API_KEY not configured');
      return res.status(500).json({ error: 'Image generation not configured' });
    }

    console.log('[Vercel API] Generating image for:', prompt.substring(0, 60));

    // Call Pollinations API from backend (no CORS issues)
    const response = await fetch('https://api.pollinations.ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt,
        width,
        height,
        seed: Math.floor(Math.random() * 1000000),
        model: 'flux-pro',
        nologo: true,
      }),
    });

    if (!response.ok) {
      console.error(`Pollinations API error: ${response.status} ${response.statusText}`);
      return res.status(response.status).json({ 
        error: `Pollinations API error: ${response.statusText}` 
      });
    }

    // Get image as blob and convert to base64
    const blob = await response.blob();
    const buffer = Buffer.from(await blob.arrayBuffer());
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${blob.type};base64,${base64}`;

    console.log('[Vercel API] Image generated successfully');
    return res.status(200).json({ imageDataUrl: dataUrl });
  } catch (error) {
    console.error('[Vercel API] Error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate image',
      details: error instanceof Error ? error.message : String(error)
    });
  }
}
