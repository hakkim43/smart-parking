const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../parking.db');

class DatabaseManager {
  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
      }
    });
  }

  // Parking Spaces Methods
  getAvailableParkingSpaces(vehicleType = null) {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM parking_spaces WHERE is_available = 1';
      const params = [];

      if (vehicleType) {
        query += ' AND vehicle_type = ?';
        params.push(vehicleType);
      }

      this.db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  getParkingStats() {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          vehicle_type,
          COUNT(*) as total_spaces,
          SUM(CASE WHEN is_available = 1 THEN 1 ELSE 0 END) as available,
          SUM(CASE WHEN is_available = 0 THEN 1 ELSE 0 END) as occupied
        FROM parking_spaces
        GROUP BY vehicle_type
      `;

      this.db.all(query, [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  bookParkingSpace(vehicleType, vehicleNumber = null) {
    return new Promise((resolve, reject) => {
      // Find available space
      const findQuery = 'SELECT id, space_number FROM parking_spaces WHERE vehicle_type = ? AND is_available = 1 LIMIT 1';
      
      this.db.get(findQuery, [vehicleType], (err, space) => {
        if (err) {
          reject(err);
          return;
        }

        if (!space) {
          reject(new Error(`No available ${vehicleType} parking space`));
          return;
        }

        // Book the space
        const { v4: uuidv4 } = require('uuid');
        const recordId = uuidv4();
        const bookQuery = `
          UPDATE parking_spaces SET is_available = 0 WHERE id = ?;
          INSERT INTO parking_records (id, space_id, vehicle_type, entry_time, vehicle_number, status)
          VALUES (?, ?, ?, datetime('now'), ?, 'parked')
        `;

        this.db.exec(bookQuery.replace(';', '') + ';' + bookQuery.split(';')[1], () => {
          this.db.run(bookQuery.split(';')[0], [space.id], (err) => {
            if (err) reject(err);
            else {
              this.db.run(bookQuery.split(';')[1], [recordId, space.id, vehicleType, vehicleNumber], (err) => {
                if (err) reject(err);
                else resolve({
                  recordId,
                  spaceId: space.id,
                  spaceNumber: space.space_number,
                  vehicleType,
                  message: `${vehicleType.charAt(0).toUpperCase() + vehicleType.slice(1)} parked successfully at space ${space.space_number}`
                });
              });
            }
          });
        });
      });
    });
  }

  releaseParkingSpace(recordId) {
    return new Promise((resolve, reject) => {
      // Find the parking record
      const findQuery = 'SELECT space_id FROM parking_records WHERE id = ?';
      
      this.db.get(findQuery, [recordId], (err, record) => {
        if (err) {
          reject(err);
          return;
        }

        if (!record) {
          reject(new Error('Parking record not found'));
          return;
        }

        // Release the space and mark record as exited
        this.db.serialize(() => {
          this.db.run('UPDATE parking_spaces SET is_available = 1 WHERE id = ?', [record.space_id], (err) => {
            if (err) reject(err);
          });

          this.db.run('UPDATE parking_records SET status = ?, exit_time = datetime(\'now\') WHERE id = ?', ['exited', recordId], (err) => {
            if (err) reject(err);
            else resolve({ message: 'Space released successfully' });
          });
        });
      });
    });
  }

  // Knowledge Base Methods
  getKnowledgeBase(category = null, vehicleType = null) {
    return new Promise((resolve, reject) => {
      let query = 'SELECT * FROM knowledge_base WHERE 1=1';
      const params = [];

      if (category) {
        query += ' AND category = ?';
        params.push(category);
      }

      if (vehicleType) {
        query += ' AND (vehicle_type = ? OR vehicle_type IS NULL)';
        params.push(vehicleType);
      }

      this.db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  // Get all parking history
  getParkingHistory() {
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM parking_records ORDER BY entry_time DESC LIMIT 20';
      
      this.db.all(query, [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

module.exports = DatabaseManager;
