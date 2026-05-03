# RST Library - Full Stack Application

A fully functional library management web application built with Node.js/Express backend and vanilla HTML/CSS/JavaScript frontend, using SQLite database.

## Features

✅ **User Authentication**
- User registration with email, password hashing, and student ID
- User login with JWT tokens
- Secure logout functionality
- User profile display in navbar

✅ **Books Management**
- Browse library books with elegant grid layout
- Search books by title or author
- Filter books by category (Computer Science, AI & ML, Physics, Web Development)
- Book cover images and metadata display
- 15 pre-seeded books in database

✅ **Favorites System**
- Add/remove books to personal favorites list
- View favorite books on dedicated page
- Persistent storage in database

✅ **Events Management**
- View upcoming library events
- Event details: date, time, location, description
- Register for events
- 6 pre-seeded events in database

✅ **Complaints & Feedback**
- Submit feedback with issue type selector
- Message field for detailed feedback
- Linked to logged-in user for tracking

✅ **Responsive UI**
- Elegant navbar with user profile and logout
- Global search bar for books
- Responsive book and event cards
- Mobile-friendly design
- Clean, polished visual design

## Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: SQLite3 (better-sqlite3)
- **Authentication**: JWT + bcryptjs
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: RESTful API with CORS support

## Project Structure

```
library-app/
├── server.js              # Express backend server
├── package.json           # Dependencies
├── .env                   # Environment configuration
├── library.db             # SQLite database (auto-created)
├── public/                # Frontend files
│   ├── index.html         # Login page
│   ├── register.html      # Registration page
│   ├── home.html          # Home/dashboard
│   ├── books.html         # Books listing
│   ├── favorites.html     # Favorites page
│   ├── events.html        # Events listing
│   ├── complaints.html    # Feedback form
│   ├── css/
│   │   └── style.css      # Global styles
│   └── js/
│       └── main.js        # Frontend logic
└── README.md              # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- npm

### Steps

1. **Clone/Extract the project**
   ```bash
   cd library-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the application**
   - Open browser to `http://localhost:5000`
   - Or use the public URL provided

## Default Test Credentials

**Email**: user@example.com  
**Password**: password

Or create a new account via the registration page.

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `GET /api/user/profile` - Get current user profile

### Books
- `GET /api/books?search=query&category=All` - Get books with search/filter

### Favorites
- `GET /api/user/favorites` - Get user's favorite books
- `POST /api/user/favorites` - Add book to favorites
- `DELETE /api/user/favorites/:bookId` - Remove from favorites

### Events
- `GET /api/events` - Get all events
- `POST /api/events/register` - Register for event

### Complaints
- `POST /api/complaints` - Submit feedback

## Database Schema

### Users Table
- id, fullName, email, studentId, password, memberSince

### Books Table
- id, title, author, category, description, coverImage, addedDate

### Events Table
- id, title, date, time, location, description

### Complaints Table
- id, issueType, message, userId, createdAt

### Relationships
- user_favorites: Links users to their favorite books
- user_events: Links users to registered events

## Features Implemented

- [x] User registration with password hashing
- [x] User login with JWT authentication
- [x] Books listing with search and category filter
- [x] Add/remove books to favorites
- [x] Events listing and registration
- [x] Complaints/feedback submission
- [x] User profile display in navbar
- [x] Global search functionality
- [x] Responsive UI design
- [x] Database seeding with sample data
- [x] CORS enabled for API access
- [x] Error handling and validation

## Development Notes

- All passwords are hashed using bcryptjs (10 salt rounds)
- JWT tokens expire after 7 days
- SQLite database auto-creates on first run
- Sample data (15 books, 6 events) auto-seeded
- Frontend uses vanilla JavaScript (no frameworks)
- API uses RESTful conventions

## Deployment

To deploy this application:

1. Set `NODE_ENV=production`
2. Update `.env` with production values
3. Ensure `PORT` is accessible
4. Run `npm start`

The application serves both backend API and frontend static files from the same port.

## License

MIT

---

**Built with ❤️ for library management**
