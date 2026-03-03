import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Initialize tables
export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      college TEXT,
      skills TEXT, -- JSON string
      role TEXT DEFAULT 'student', -- 'student' or 'admin'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      prize TEXT,
      deadline DATETIME,
      organizer TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
      applied_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    CREATE TABLE IF NOT EXISTS saved_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );
  `);

  // Add profile_image column if not exists
  try {
    db.prepare('ALTER TABLE users ADD COLUMN profile_image TEXT').run();
  } catch (error: any) {
    if (!error.message.includes('duplicate column name')) {
      console.error('Failed to add profile_image column:', error);
    }
  }

  // Seed admin user if not exists
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@opphub.com');
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare(`
      INSERT INTO users (name, email, password, role, college, skills)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('Admin User', 'admin@opphub.com', hashedPassword, 'admin', 'OppHub HQ', '["Management", "Leadership"]');
    console.log('Admin user seeded: admin@opphub.com / admin123');
  }

  // Seed sample events if empty
  const eventsCount = db.prepare('SELECT count(*) as count FROM events').get() as { count: number };
  if (eventsCount.count === 0) {
    const stmt = db.prepare(`
      INSERT INTO events (title, description, category, prize, deadline, organizer, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const sampleEvents = [
      {
        title: 'Global Hackathon 2026',
        description: 'Join the biggest coding competition of the year. Build innovative solutions for real-world problems.',
        category: 'Hackathon',
        prize: '$10,000',
        deadline: '2026-06-15',
        organizer: 'TechGlobal',
        image_url: 'https://picsum.photos/seed/hackathon/800/400'
      },
      {
        title: 'UI/UX Design Challenge',
        description: 'Redesign a popular app interface. Focus on accessibility and modern aesthetics.',
        category: 'Design',
        prize: '$2,000',
        deadline: '2026-05-20',
        organizer: 'Creative Studio',
        image_url: 'https://picsum.photos/seed/design/800/400'
      },
      {
        title: 'Data Science Summit',
        description: 'Analyze complex datasets and present your findings to industry experts.',
        category: 'Data Science',
        prize: '$5,000',
        deadline: '2026-07-01',
        organizer: 'DataCorp',
        image_url: 'https://picsum.photos/seed/data/800/400'
      },
      {
        title: 'Startup Pitch Fest',
        description: 'Pitch your startup idea to top investors and win funding.',
        category: 'Business',
        prize: '$50,000 Investment',
        deadline: '2026-08-10',
        organizer: 'Venture Capital Inc',
        image_url: 'https://picsum.photos/seed/startup/800/400'
      }
    ];

    for (const event of sampleEvents) {
      stmt.run(event.title, event.description, event.category, event.prize, event.deadline, event.organizer, event.image_url);
    }
    console.log('Sample events seeded');
  }
}

export default db;
