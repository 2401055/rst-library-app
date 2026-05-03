const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// SQLite Database Setup
const dbPath = path.join(__dirname, 'library.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

console.log('✓ Connected to SQLite database');

// Initialize Database
function initializeDatabase() {
  try {
    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        studentId TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        memberSince DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        coverImage TEXT DEFAULT 'https://via.placeholder.com/150x200?text=No+Cover',
        addedDate DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT
      );

      CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        issueType TEXT NOT NULL,
        message TEXT NOT NULL,
        userId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS user_events (
        user_id INTEGER NOT NULL,
        event_id INTEGER NOT NULL,
        PRIMARY KEY (user_id, event_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS user_favorites (
        user_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        PRIMARY KEY (user_id, book_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      );
    `);

    // Seed data
    const bookCount = db.prepare('SELECT COUNT(*) as count FROM books').get().count;
    if (bookCount === 0) {
      const seedBooks = [
        ['Data Structures and Algorithms', 'Robert Lafore', 'Computer Science'],
        ['Introduction to Machine Learning', 'Ethem Alpaydin', 'AI & ML'],
        ['Quantum Physics for Beginners', 'Michael Brooks', 'Physics'],
        ['Modern Web Development', 'Kyle Simpson', 'Web Development'],
        ['Clean Code', 'Robert C. Martin', 'Computer Science'],
        ['Deep Learning Illustrated', 'Jon Krohn', 'AI & ML'],
        ['Astrophysics for People in a Hurry', 'Neil deGrasse Tyson', 'Physics'],
        ['Eloquent JavaScript', 'Marijn Haverbeke', 'Web Development'],
        ['Computer Networking: A Top-Down Approach', 'James Kurose', 'Computer Science'],
        ['Pattern Recognition and Machine Learning', 'Christopher Bishop', 'AI & ML'],
        ['The Feynman Lectures on Physics', 'Richard Feynman', 'Physics'],
        ['HTML and CSS: Design and Build Websites', 'Jon Duckett', 'Web Development'],
        ['Operating System Concepts', 'Abraham Silberschatz', 'Computer Science'],
        ['Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow', 'Aurélien Géron', 'AI & ML'],
        ['Seven Brief Lessons on Physics', 'Carlo Rovelli', 'Physics']
      ];

      const insertBook = db.prepare('INSERT INTO books (title, author, category) VALUES (?, ?, ?)');
      seedBooks.forEach(book => insertBook.run(...book));
    }

    const eventCount = db.prepare('SELECT COUNT(*) as count FROM events').get().count;
    if (eventCount === 0) {
      const seedEvents = [
        ['Research Paper Writing Workshop', '2026-04-15', '14:00 - 16:00', 'Main Library, Room B12', 'Learn effective strategies for writing academic research papers.'],
        ['Digital Resources Orientation', '2026-04-20', '10:00 - 11:30', 'Library Computer Lab', 'Tour of our digital databases, e-books, and research tools.'],
        ['Book Club: Classic Literature', '2026-05-01', '16:00 - 17:30', 'Library Reading Room', 'Monthly discussion on selected classic novels. All are welcome!'],
        ['Citation Management Tools', '2026-05-10', '13:00 - 14:30', 'Online (Zoom)', 'Workshop on Zotero, Mendeley, and other reference managers.'],
        ['Poetry Reading Night', '2026-04-25', '18:00 - 20:00', 'Library Auditorium', 'Open mic night for poetry lovers. Share your work or listen!'],
        ['Library Tour for New Students', '2026-04-10', '11:00 - 12:00', 'Library Main Entrance', 'Guided tour of the library facilities and services.']
      ];

      const insertEvent = db.prepare('INSERT INTO events (title, date, time, location, description) VALUES (?, ?, ?, ?, ?)');
      seedEvents.forEach(event => insertEvent.run(...event));
    }

    console.log('✓ Database initialized and seeded');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

initializeDatabase();

// Middleware: Verify JWT Token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ==================== AUTH ROUTES ====================

// Register
app.post('/api/register', async (req, res) => {
  const { fullName, email, studentId, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const insert = db.prepare('INSERT INTO users (fullName, email, studentId, password) VALUES (?, ?, ?, ?)');
    insert.run(fullName, email, studentId, hashedPassword);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE')) {
      return res.status(400).json({ message: 'Email or Student ID already exists' });
    }
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const getUser = db.prepare('SELECT * FROM users WHERE email = ?');
    const user = getUser.get(email);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, fullName: user.fullName },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: { id: user.id, fullName: user.fullName, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get User Profile
app.get('/api/user/profile', verifyToken, (req, res) => {
  try {
    const getUser = db.prepare('SELECT id, fullName, email, studentId, memberSince FROM users WHERE id = ?');
    const user = getUser.get(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== BOOKS ROUTES ====================

// Get Books with Search and Category Filter
app.get('/api/books', verifyToken, (req, res) => {
  const { search = '', category = 'All' } = req.query;

  try {
    let query = 'SELECT * FROM books WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (title LIKE ? OR author LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    const getBooks = db.prepare(query);
    const books = getBooks.all(...params);
    res.json(books || []);
  } catch (error) {
    console.error('Books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== FAVORITES ROUTES ====================

// Get User Favorites
app.get('/api/user/favorites', verifyToken, (req, res) => {
  try {
    const getFavorites = db.prepare(`
      SELECT b.* FROM books b
      INNER JOIN user_favorites uf ON b.id = uf.book_id
      WHERE uf.user_id = ?
    `);
    const favorites = getFavorites.all(req.user.id);
    res.json(favorites || []);
  } catch (error) {
    console.error('Favorites error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add to Favorites
app.post('/api/user/favorites', verifyToken, (req, res) => {
  const { bookId } = req.body;

  try {
    const checkFav = db.prepare('SELECT * FROM user_favorites WHERE user_id = ? AND book_id = ?');
    const existing = checkFav.get(req.user.id, bookId);

    if (existing) {
      return res.status(400).json({ message: 'Already in favorites' });
    }

    const addFav = db.prepare('INSERT INTO user_favorites (user_id, book_id) VALUES (?, ?)');
    addFav.run(req.user.id, bookId);
    res.json({ message: 'Added to favorites' });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove from Favorites
app.delete('/api/user/favorites/:bookId', verifyToken, (req, res) => {
  const { bookId } = req.params;

  try {
    const removeFav = db.prepare('DELETE FROM user_favorites WHERE user_id = ? AND book_id = ?');
    removeFav.run(req.user.id, bookId);
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== EVENTS ROUTES ====================

// Get Events
app.get('/api/events', verifyToken, (req, res) => {
  try {
    const getEvents = db.prepare('SELECT * FROM events ORDER BY date ASC');
    const events = getEvents.all();
    res.json(events || []);
  } catch (error) {
    console.error('Events error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Register for Event
app.post('/api/events/register', verifyToken, (req, res) => {
  const { eventId } = req.body;

  try {
    const checkReg = db.prepare('SELECT * FROM user_events WHERE user_id = ? AND event_id = ?');
    const existing = checkReg.get(req.user.id, eventId);

    if (existing) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    const addReg = db.prepare('INSERT INTO user_events (user_id, event_id) VALUES (?, ?)');
    addReg.run(req.user.id, eventId);
    res.json({ message: 'Registered for event' });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== COMPLAINTS ROUTES ====================

// Submit Complaint
app.post('/api/complaints', verifyToken, (req, res) => {
  const { issueType, message } = req.body;

  try {
    const addComplaint = db.prepare('INSERT INTO complaints (issueType, message, userId) VALUES (?, ?, ?)');
    addComplaint.run(issueType, message, req.user.id);
    res.json({ message: 'Complaint submitted successfully' });
  } catch (error) {
    console.error('Complaint error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Frontend available at http://localhost:${PORT}`);
});
