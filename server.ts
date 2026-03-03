import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from './src/models/User.js';
import { Event } from './src/models/Event.js';
import { Application } from './src/models/Application.js';

dotenv.config({ quiet: true });

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isProduction = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-prod';
const DEFAULT_DEV_MONGO_URI = 'mongodb://127.0.0.1:27017/student_platform';
const ADMIN_SEED_PASSWORD = process.env.ADMIN_SEED_PASSWORD || 'admin123';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production.');
}

let MONGO_URI = process.env.MONGO_URI || '';

// Clean the URI to handle common copy-paste errors
if (MONGO_URI.startsWith('MONGO_URI=')) {
  MONGO_URI = MONGO_URI.replace('MONGO_URI=', '');
}
MONGO_URI = MONGO_URI.trim();
// Remove quotes if present
if ((MONGO_URI.startsWith('"') && MONGO_URI.endsWith('"')) || (MONGO_URI.startsWith("'") && MONGO_URI.endsWith("'"))) {
  MONGO_URI = MONGO_URI.slice(1, -1);
}

if (!MONGO_URI || MONGO_URI.includes('YOUR_PASSWORD')) {
  if (isProduction) {
    throw new Error('Valid MONGO_URI is required in production.');
  }
  console.warn(`Using development MongoDB URI: ${DEFAULT_DEV_MONGO_URI}`);
  MONGO_URI = DEFAULT_DEV_MONGO_URI;
}

console.log(`Connecting to MongoDB (${isProduction ? 'production' : 'development'})...`);

const isValidEmail = (email: string) => /\S+@\S+\.\S+/.test(email);

async function connectAndSeedDatabase() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');

  // Seed Admin User
  const adminExists = await User.findOne({ email: 'admin@opphub.com' });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash(ADMIN_SEED_PASSWORD, 10);
    await User.create({
      name: 'Admin User',
      email: 'admin@opphub.com',
      password: hashedPassword,
      role: 'admin',
      college: 'OppHub HQ',
      skills: '["Management", "Leadership"]'
    });
    console.log('Admin user seeded');
  }

  // Seed Events
  const eventsCount = await Event.countDocuments();
  if (eventsCount === 0) {
    const sampleEvents = [
      {
        title: 'Global Hackathon 2026',
        description: 'Join the biggest coding competition of the year. Build innovative solutions for real-world problems.',
        category: 'Hackathon',
        prize: '$10,000',
        deadline: new Date('2026-06-15'),
        organizer: 'TechGlobal',
        image_url: 'https://picsum.photos/seed/hackathon/800/400'
      },
      {
        title: 'UI/UX Design Challenge',
        description: 'Redesign a popular app interface. Focus on accessibility and modern aesthetics.',
        category: 'Design',
        prize: '$2,000',
        deadline: new Date('2026-05-20'),
        organizer: 'Creative Studio',
        image_url: 'https://picsum.photos/seed/design/800/400'
      },
      {
        title: 'Data Science Summit',
        description: 'Analyze complex datasets and present your findings to industry experts.',
        category: 'Data Science',
        prize: '$5,000',
        deadline: new Date('2026-07-01'),
        organizer: 'DataCorp',
        image_url: 'https://picsum.photos/seed/data/800/400'
      },
      {
        title: 'Startup Pitch Fest',
        description: 'Pitch your startup idea to top investors and win funding.',
        category: 'Business',
        prize: '$50,000 Investment',
        deadline: new Date('2026-08-10'),
        organizer: 'Venture Capital Inc',
        image_url: 'https://picsum.photos/seed/startup/800/400'
      }
    ];
    await Event.insertMany(sampleEvents);
    console.log('Sample events seeded');
  }
}

async function startServer() {
  await connectAndSeedDatabase();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '50mb' })); // Increased limit for profile images
  app.use(cookieParser());

  // --- API Routes ---

  // Auth Middleware
  const authenticateToken = (req: any, res: Response, next: NextFunction) => {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, role, profileImage } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || 'student',
        profileImage
      });
      
      const token = jwt.sign({ id: user._id, email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
      res.json({ 
        message: 'Registered successfully', 
        user: { 
          id: user._id, 
          name, 
          email, 
          role: user.role, 
          profileImage: user.profileImage 
        } 
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ error: 'User not found' });

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

      const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
      res.json({ 
        message: 'Logged in successfully', 
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email, 
          role: user.role, 
          profileImage: user.profileImage 
        } 
      });
    } catch (error) {
      res.status(500).json({ error: 'Login failed' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out' });
  });

  app.get('/api/auth/me', authenticateToken, (req: any, res) => {
    User.findById(req.user.id).select('-password')
      .then(user => {
        if (!user) return res.sendStatus(404);
        res.json({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          college: user.college,
          skills: user.skills,
          profileImage: user.profileImage
        });
      })
      .catch(err => res.sendStatus(500));
  });

  // Event Routes
  app.get('/api/events', async (req, res) => {
    try {
      const events = await Event.find().sort({ createdAt: -1 });
      // Map _id to id for frontend compatibility
      const mappedEvents = events.map(e => ({
        id: e._id,
        title: e.title,
        description: e.description,
        category: e.category,
        prize: e.prize,
        deadline: e.deadline,
        organizer: e.organizer,
        image_url: e.image_url
      }));
      res.json(mappedEvents);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  });

  app.get('/api/events/:id', async (req, res) => {
    try {
      const event = await Event.findById(req.params.id);
      if (!event) return res.status(404).json({ error: 'Event not found' });
      res.json({
        id: event._id,
        ...event.toObject()
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch event' });
    }
  });

  app.post('/api/events', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const { title, description, category, prize, deadline, organizer, image_url } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Title, description, and category are required' });
    }
    try {
      const event = await Event.create({
        title, description, category, prize, deadline, organizer, image_url
      });
      res.json({ id: event._id, ...req.body });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create event' });
    }
  });

  // Application Routes
  app.post('/api/applications', authenticateToken, async (req: any, res) => {
    const { eventId } = req.body;
    if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: 'Valid eventId is required' });
    }
    try {
      // Check if already applied
      const existing = await Application.findOne({ user: req.user.id, event: eventId });
      if (existing) return res.status(400).json({ error: 'Already applied' });

      await Application.create({
        user: req.user.id,
        event: eventId
      });
      res.json({ message: 'Applied successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Application failed' });
    }
  });

  app.get('/api/my-applications', authenticateToken, async (req: any, res) => {
    try {
      const applications = await Application.find({ user: req.user.id }).populate('event');
      const mappedApps = applications.map((app: any) => ({
        id: app._id,
        event_title: app.event.title,
        category: app.event.category,
        organizer: app.event.organizer,
        status: app.status,
        applied_date: app.applied_date
      }));
      res.json(mappedApps);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch applications' });
    }
  });

  // Admin Stats
  app.get('/api/admin/stats', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    
    try {
      const totalUsers = await User.countDocuments();
      const totalApplications = await Application.countDocuments();
      const totalEvents = await Event.countDocuments();
      
      const dailySignups = [
        { name: 'Mon', signups: 12 },
        { name: 'Tue', signups: 19 },
        { name: 'Wed', signups: 15 },
        { name: 'Thu', signups: 22 },
        { name: 'Fri', signups: 30 },
        { name: 'Sat', signups: 45 },
        { name: 'Sun', signups: 38 },
      ];

      res.json({
        totalUsers,
        totalApplications,
        totalEvents,
        dailySignups
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
