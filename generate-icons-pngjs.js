// Generate placeholder PNG icons using pngjs
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

// Create icons directory
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

function createIcon(size) {
  // Create a new PNG image
  const png = new PNG({
    width: size,
    height: size,
    colorType: 2, // RGB
    inputColorType: 2,
    inputHasAlpha: false
  });

  // Blue color (Credit Karma blue: #0073e6)
  const r = 0x00;
  const g = 0x73;
  const b = 0xe6;

  // Fill the entire image with blue
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) * 3;
      png.data[idx] = r;     // Red
      png.data[idx + 1] = g; // Green
      png.data[idx + 2] = b; // Blue
    }
  }

  // Draw a simple credit card shape in the center
  const cardWidth = Math.floor(size * 0.6);
  const cardHeight = Math.floor(size * 0.35);
  const cardX = Math.floor((size - cardWidth) / 2);
  const cardY = Math.floor(size * 0.3);

  // White card background
  const whiteR = 255;
  const whiteG = 255;
  const whiteB = 255;

  for (let y = cardY; y < cardY + cardHeight && y < size; y++) {
    for (let x = cardX; x < cardX + cardWidth && x < size; x++) {
      const idx = (size * y + x) * 3;
      png.data[idx] = whiteR;
      png.data[idx + 1] = whiteG;
      png.data[idx + 2] = whiteB;
    }
  }

  // Draw a small chip (golden square)
  const chipSize = Math.floor(size * 0.1);
  const chipX = cardX + Math.floor(cardWidth * 0.15);
  const chipY = cardY + Math.floor(cardHeight * 0.2);
  const chipR = 255;
  const chipG = 215;
  const chipB = 0;

  for (let y = chipY; y < chipY + chipSize && y < size; y++) {
    for (let x = chipX; x < chipX + chipSize && x < size; x++) {
      const idx = (size * y + x) * 3;
      png.data[idx] = chipR;
      png.data[idx + 1] = chipG;
      png.data[idx + 2] = chipB;
    }
  }

  return png;
}

// Generate icons using promise-based approach
const sizes = [16, 48, 128];

const promises = sizes.map(size => {
  return new Promise((resolve, reject) => {
    const png = createIcon(size);
    const filePath = path.join(iconsDir, `icon${size}.png`);
    const stream = fs.createWriteStream(filePath);
    
    stream.on('finish', () => {
      console.log(`Generated icon${size}.png`);
      resolve();
    });
    
    stream.on('error', (err) => {
      reject(err);
    });
    
    png.pack().pipe(stream);
  });
});

Promise.all(promises).then(() => {
  console.log('All icons generated successfully!');
}).catch(err => {
  console.error('Error generating icons:', err);
});

