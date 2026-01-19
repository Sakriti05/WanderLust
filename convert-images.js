const data = require('./init/data.js');
const fs = require('fs');

// Convert all image objects to strings (extract .url)
const updated = data.data.map(item => ({
  ...item,
  image: typeof item.image === 'object' ? item.image.url : item.image
}));

// Write back to file
const output = `const sampleListings = ${JSON.stringify(updated, null, 2)};

module.exports = { data: sampleListings };`;

fs.writeFileSync('./init/data.js', output);
console.log('✓ Converted all image objects to URL strings');
