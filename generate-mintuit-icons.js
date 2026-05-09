// Generate Mintuit icons (green leaf icon)
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

// Create icons directory
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

function createLeafIcon(size) {
  // Create a new PNG image with alpha channel
  const png = new PNG({
    width: size,
    height: size,
    colorType: 6, // RGBA
    inputColorType: 6,
    inputHasAlpha: true
  });

  // Green color for the leaf (#4CAF50 or #00C853)
  const greenR = 0x4C;  // 76
  const greenG = 0xAF;  // 175
  const greenB = 0x50;   // 80

  const centerX = size / 2;
  const centerY = size / 2;

  // White background color
  const whiteR = 255;
  const whiteG = 255;
  const whiteB = 255;

  // Draw simple square white background
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) * 4;
      png.data[idx] = whiteR;
      png.data[idx + 1] = whiteG;
      png.data[idx + 2] = whiteB;
      png.data[idx + 3] = 255; // Fully opaque
    }
  }

  // Draw clean, organic leaf shape in the center
  const leafWidth = size * 0.45; // Leaf width
  const leafHeight = size * 0.55; // Leaf height (slightly taller)
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) * 4;
      
      // Normalize coordinates to center
      const nx = (x - centerX) / (size * 0.5);
      const ny = (y - centerY) / (size * 0.5);
      
      // Create organic leaf shape using ellipse with pointed top
      let inLeaf = false;
      
      // Main body: elliptical shape
      const ellipseWidth = 0.6;
      const ellipseHeight = 0.7;
      const ellipseDist = (nx * nx) / (ellipseWidth * ellipseWidth) + (ny * ny) / (ellipseHeight * ellipseHeight);
      
      if (ellipseDist <= 1.0) {
        // Add pointed tip at top
        const tipY = ny + 0.25;
        const tipWidth = 0.1;
        if (tipY < 0 && Math.abs(nx) < tipWidth * (1 + tipY * 3)) {
          inLeaf = true;
        } else if (ellipseDist <= 0.92) {
          inLeaf = true;
        }
      }
      
      // Add small stem at bottom
      const stemY = ny - 0.6;
      const stemWidth = 0.05;
      if (stemY > 0 && Math.abs(nx) < stemWidth && stemY < 0.2) {
        inLeaf = true;
      }
      
      if (inLeaf) {
        // Clean, solid green color with minimal shading
        png.data[idx] = greenR;
        png.data[idx + 1] = greenG;
        png.data[idx + 2] = greenB;
        png.data[idx + 3] = 255; // Fully opaque
      }
    }
  }

  // Draw a subtle center vein line
  const veinWidth = Math.max(1, size / 56);
  const veinStartY = Math.floor(centerY - leafHeight * 0.4);
  const veinEndY = Math.floor(centerY + leafHeight * 0.35);
  
  for (let y = veinStartY; y < veinEndY; y++) {
    const veinX = Math.floor(centerX);
    
    for (let dx = -Math.floor(veinWidth / 2); dx <= Math.floor(veinWidth / 2); dx++) {
      const x = veinX + dx;
      if (x >= 0 && x < size && y >= 0 && y < size) {
        const idx = (size * y + x) * 4;
        // Slightly darker green for vein
        png.data[idx] = Math.max(0, greenR * 0.8);
        png.data[idx + 1] = Math.max(0, greenG * 0.8);
        png.data[idx + 2] = Math.max(0, greenB * 0.8);
        png.data[idx + 3] = 255;
      }
    }
  }

  return png;
}

// Generate icons using promise-based approach
const sizes = [16, 48, 128];

const promises = sizes.map(size => {
  return new Promise((resolve, reject) => {
    const png = createLeafIcon(size);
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
  console.log('All Mintuit leaf icons generated successfully!');
}).catch(err => {
  console.error('Error generating icons:', err);
});

