# GitHub Pages Setup Instructions

The RST Library application has been pushed to GitHub and is ready to be deployed to GitHub Pages.

## Repository

**GitHub Repository**: https://github.com/2401055/rst-library-app

## Automatic Setup (Recommended)

GitHub Pages should automatically detect and deploy the `docs/` folder. If it hasn't started yet:

1. Go to: https://github.com/2401055/rst-library-app/settings/pages
2. Under **Build and deployment** section:
   - **Source**: Select `Deploy from a branch`
   - **Branch**: Select `master` 
   - **Folder**: Select `/ (root)` or `/docs`
3. Click **Save**
4. Wait 1-2 minutes for the deployment to complete

## GitHub Pages URL

Once deployed, your site will be available at:

**https://2401055.github.io/rst-library-app/**

## Backend API Configuration

The frontend is configured to use the public backend API at:
```
https://3000-i3kilymr8dvogk08oc77t-d250826d.sg1.manus.computer
```

This backend is currently running and will serve all API requests from the GitHub Pages frontend.

## Local Development

To run locally:

```bash
# Install dependencies
npm install

# Start the backend server
npm start

# Open http://localhost:5000 in your browser
```

Then update the API_BASE in `docs/js/main.js` to:
```javascript
const API_BASE = 'http://localhost:5000';
```

## Project Structure

```
rst-library-app/
├── server.js              # Node.js/Express backend
├── public/                # Frontend source files
│   ├── index.html         # Login page
│   ├── home.html          # Dashboard
│   ├── books.html         # Books listing
│   ├── favorites.html     # Favorites
│   ├── events.html        # Events
│   ├── complaints.html    # Feedback form
│   ├── css/style.css      # Styles
│   └── js/main.js         # Frontend logic
├── docs/                  # GitHub Pages deployment (copy of public/)
│   └── js/main.js         # Updated with public API URL
├── package.json           # Dependencies
└── README.md              # Full documentation
```

## Features

✅ User authentication (registration/login)  
✅ Books browsing with search and filtering  
✅ Add/remove favorite books  
✅ View upcoming events  
✅ Register for events  
✅ Submit feedback/complaints  
✅ User profile display  
✅ Global search functionality  

## Test Credentials

**Email**: user@example.com  
**Password**: password

Or create a new account via the registration page.

## Troubleshooting

**GitHub Pages not showing?**
- Wait 2-3 minutes after enabling
- Check Settings → Pages to verify deployment status
- Ensure the `docs/` folder contains all HTML files

**API requests failing?**
- Verify the backend server is running
- Check browser console for CORS errors
- Ensure API_BASE URL is correct in `docs/js/main.js`

**Need to change backend URL?**
- Edit `docs/js/main.js` line 3
- Update the `API_BASE` constant
- Commit and push to GitHub

## Support

For more information, see:
- Main README.md - Full project documentation
- GitHub Repository - https://github.com/2401055/rst-library-app
