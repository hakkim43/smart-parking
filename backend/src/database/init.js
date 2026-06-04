const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../parking.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    createTables();
  }
});

function createTables() {
  db.serialize(() => {
    // Parking Spaces Table
    db.run(`
      CREATE TABLE IF NOT EXISTS parking_spaces (
        id TEXT PRIMARY KEY,
        space_number INTEGER UNIQUE NOT NULL,
        vehicle_type TEXT NOT NULL CHECK(vehicle_type IN ('car', 'bike', 'cycle')),
        is_available BOOLEAN NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating parking_spaces table:', err);
      else console.log('parking_spaces table created/verified');
    });

    // Parking Records Table
    db.run(`
      CREATE TABLE IF NOT EXISTS parking_records (
        id TEXT PRIMARY KEY,
        space_id TEXT NOT NULL,
        vehicle_type TEXT NOT NULL,
        entry_time DATETIME NOT NULL,
        exit_time DATETIME,
        vehicle_number TEXT,
        status TEXT NOT NULL DEFAULT 'parked' CHECK(status IN ('parked', 'exited')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (space_id) REFERENCES parking_spaces(id)
      )
    `, (err) => {
      if (err) console.error('Error creating parking_records table:', err);
      else console.log('parking_records table created/verified');
    });

    // Knowledge Base Table for RAG
    db.run(`
      CREATE TABLE IF NOT EXISTS knowledge_base (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL,
        vehicle_type TEXT,
        category TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating knowledge_base table:', err);
      else console.log('knowledge_base table created/verified');
    });

    // Parking History (for analytics)
    db.run(`
      CREATE TABLE IF NOT EXISTS parking_history (
        id TEXT PRIMARY KEY,
        vehicle_type TEXT NOT NULL,
        date DATE NOT NULL,
        total_used INTEGER NOT NULL,
        peak_hour TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating parking_history table:', err);
      else console.log('parking_history table created/verified');
      
      // Initialize parking spaces after tables are created
      initializeParkingSpaces();
    });
  });
}

function initializeParkingSpaces() {
  const { v4: uuidv4 } = require('uuid');
  
  // Check if spaces already exist
  db.get('SELECT COUNT(*) as count FROM parking_spaces', (err, row) => {
    if (err) {
      console.error('Error checking parking spaces:', err);
      return;
    }

    if (row.count === 0) {
      const spaces = [];
      let spaceNumber = 1;

      // Add 50 car spaces
      for (let i = 0; i < 50; i++) {
        spaces.push([uuidv4(), spaceNumber++, 'car', 1]);
      }

      // Add 40 bike spaces
      for (let i = 0; i < 40; i++) {
        spaces.push([uuidv4(), spaceNumber++, 'bike', 1]);
      }

      // Add 10 cycle spaces
      for (let i = 0; i < 10; i++) {
        spaces.push([uuidv4(), spaceNumber++, 'cycle', 1]);
      }

      const stmt = db.prepare('INSERT INTO parking_spaces (id, space_number, vehicle_type, is_available) VALUES (?, ?, ?, ?)');
      
      spaces.forEach(space => {
        stmt.run(space);
      });

      stmt.finalize((err) => {
        if (err) console.error('Error inserting parking spaces:', err);
        else console.log(`✓ Initialized 100 parking spaces (50 cars, 40 bikes, 10 cycles)`);
        insertKnowledgeBase();
      });
    } else {
      console.log('Parking spaces already initialized');
      insertKnowledgeBase();
    }
  });
}

function insertKnowledgeBase() {
  const { v4: uuidv4 } = require('uuid');
  
  db.get('SELECT COUNT(*) as count FROM knowledge_base', (err, row) => {
    if (err) {
      console.error('Error checking knowledge base:', err);
      return;
    }

    if (row.count === 0) {
      const knowledge = [
        [uuidv4(), 'Cars require spaces with minimum width of 2.5m', 'car', 'specifications'],
        [uuidv4(), 'Bikes need compact spaces around 1.2m wide', 'bike', 'specifications'],
        [uuidv4(), 'Cycles can fit in 0.8m width spaces', 'cycle', 'specifications'],
        [uuidv4(), 'Car parking fee: 5 per hour', 'car', 'pricing'],
        [uuidv4(), 'Bike parking fee: 2 per hour', 'bike', 'pricing'],
        [uuidv4(), 'Cycle parking fee: 1 per hour', 'cycle', 'pricing'],
        [uuidv4(), 'Maximum 24 hour parking allowed for all vehicles', 'car', 'policy'],
        [uuidv4(), 'Reserved spots available for handicapped vehicles', 'car', 'policy'],
        [uuidv4(), 'Peak hours: 9 AM - 1 PM and 5 PM - 8 PM', 'car', 'hours'],
        [uuidv4(), 'Current availability updates every 30 seconds', 'car', 'system']
      ];

      const stmt = db.prepare('INSERT INTO knowledge_base (id, content, vehicle_type, category) VALUES (?, ?, ?, ?)');
      
      knowledge.forEach(item => {
        stmt.run(item);
      });

      stmt.finalize((err) => {
        if (err) console.error('Error inserting knowledge base:', err);
        else console.log('✓ Knowledge base populated for RAG system');
        closeDatabase();
      });
    } else {
      console.log('Knowledge base already populated');
      closeDatabase();
    }
  });
}

function closeDatabase() {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('Database initialization complete!');
    }
  });
}
