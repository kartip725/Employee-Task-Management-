// Load environment variables first
require('dotenv').config();

// Verify critical environment variables
if (!process.env.JWT_SECRET) {
  console.error('❌ ERROR: JWT_SECRET is not set in .env file!');
  console.error('Please check your backend/.env file');
  process.exit(1);
}

console.log('✓ Environment variables loaded successfully');
console.log('✓ JWT_SECRET is set');
console.log('✓ Starting server...\n');

// Start the actual server
require('./server.js');
