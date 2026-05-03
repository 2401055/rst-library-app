// GitHub Pages Configuration
// Update this to point to your backend API server

// For local development:
// const API_BASE = 'http://localhost:5000';

// For production (update with your backend URL):
const API_BASE = 'https://3000-i3kilymr8dvogk08oc77t-d250826d.sg1.manus.computer';

// Export for use in main.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { API_BASE };
}
