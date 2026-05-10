/**
 * Converts questions.txt to data/questionsData.js
 * Run: node scripts/build-data.js
 */
const fs = require('fs');
const path = require('path');

const inputPath = path.join(__dirname, '..', 'questions.txt');
const outputPath = path.join(__dirname, '..', 'data', 'questionsData.js');

const rawText = fs.readFileSync(inputPath, 'utf-8');

// Escape for JS template literal
const escaped = rawText
  .replace(/\\/g, '\\\\')
  .replace(/`/g, '\\`')
  .replace(/\$/g, '\\$');

const output = `// Auto-generated from questions.txt — do not edit by hand
module.exports = \`${escaped}\`;
`;

fs.writeFileSync(outputPath, output, 'utf-8');
console.log(`Generated data/questionsData.js (${(output.length / 1024).toFixed(1)} KB)`);
