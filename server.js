// server.js
// AshtroBeast backend using Pollinations (no API key needed)

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Map aspect value from frontend to width/height used by Pollinations
function getSize(aspect) {
  // Matches formats used in Pollinations examples
  // default/square: 1024x1024
  // landscape: 1024x768
  // portrait: 768x1024
  switch (aspect) {
    case 'landscape':
      return { width: 1024, height: 768 };
    case 'portrait':
      return { width: 768, height: 1024 };
    case 'square':
    default:
      return { width: 1024, height: 1024 };
  }
}

// Text-to-image route using Pollinations
app.post('/api/generate-image', (req, res) => {
  try {
    const { prompt, aspect, quality } = req.body || {};

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const trimmedPrompt = String(prompt).trim();

    // Aspect / size
    const { width, height } = getSize(aspect || 'square');

    // Quality → whether to ask for enhance=true
    const qualityVal = quality || 'balanced';
    const enhance = qualityVal === 'high' || qualityVal === 'balanced';

    // Pollinations base URL
    const baseUrl = 'https://image.pollinations.ai/prompt/';
    const encodedPrompt = encodeURIComponent(trimmedPrompt);

    // Simple model choice from their examples
    const model = 'flux-realism';

    // Build final URL
    const url =
      `${baseUrl}${encodedPrompt}` +
      `?width=${width}` +
      `&height=${height}` +
      `&model=${encodeURIComponent(model)}` +
      `&nologo=true` +
      `&private=true` +
      `&enhance=${enhance ? 'true' : 'false'}`;

    // We don't fetch the image here – we just send the URL.
    // The frontend will set <img src="..."> to this URL.
    return res.json({ image: url });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`AshtroBeast server running on http://localhost:${PORT}`);
});
