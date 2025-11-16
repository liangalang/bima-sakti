const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'tracking.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shortId TEXT UNIQUE NOT NULL,
      originalUrl TEXT NOT NULL,
      title TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      linkId INTEGER NOT NULL,
      ip TEXT,
      country TEXT,
      city TEXT,
      region TEXT,
      latitude REAL,
      longitude REAL,
      userAgent TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (linkId) REFERENCES links(id)
    )
  `);
});

const createLink = (shortId, originalUrl, title) => {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO links (shortId, originalUrl, title) VALUES (?, ?, ?)',
      [shortId, originalUrl, title],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, shortId, originalUrl, title });
      }
    );
  });
};

const getLinkByShortId = (shortId) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM links WHERE shortId = ?', [shortId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const getAllLinks = () => {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT 
        l.*,
        COUNT(v.id) as visitCount
      FROM links l
      LEFT JOIN visits v ON l.id = v.linkId
      GROUP BY l.id
      ORDER BY l.createdAt DESC
    `, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const getLinkById = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM links WHERE id = ?', [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const recordVisit = (linkId, visitData) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO visits (linkId, ip, country, city, region, latitude, longitude, userAgent) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        linkId,
        visitData.ip,
        visitData.country,
        visitData.city,
        visitData.region,
        visitData.latitude,
        visitData.longitude,
        visitData.userAgent
      ],
      function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      }
    );
  });
};

const getVisitsByLinkId = (linkId) => {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM visits WHERE linkId = ? ORDER BY timestamp DESC',
      [linkId],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};

module.exports = {
  db,
  createLink,
  getLinkByShortId,
  getAllLinks,
  getLinkById,
  recordVisit,
  getVisitsByLinkId
};
