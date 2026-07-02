import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'kyno.db');
const db = new Database(dbPath);

export function initializeDatabase() {
  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Create tables if they don't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('individual', 'company')),
      firstName TEXT,
      lastName TEXT,
      companyName TEXT,
      email TEXT,
      phone TEXT,
      address TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS dossiers (
      id TEXT PRIMARY KEY,
      clientId TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'incomplete', 'to_review', 'ready')),
      clientType TEXT NOT NULL CHECK(clientType IN ('individual', 'company')),
      completeness INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (clientId) REFERENCES clients(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS client_data (
      id TEXT PRIMARY KEY,
      dossierId TEXT NOT NULL,
      fieldName TEXT NOT NULL,
      fieldValue TEXT,
      dataType TEXT DEFAULT 'text' CHECK(dataType IN ('text', 'date', 'number', 'boolean')),
      isRequired INTEGER DEFAULT 1,
      isValid INTEGER DEFAULT 1,
      validationError TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (dossierId) REFERENCES dossiers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      dossierId TEXT NOT NULL,
      fileName TEXT NOT NULL,
      filePath TEXT NOT NULL,
      fileSize INTEGER,
      fileType TEXT,
      uploadedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (dossierId) REFERENCES dossiers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inconsistencies (
      id TEXT PRIMARY KEY,
      dossierId TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('missing_field', 'invalid_value', 'data_conflict')),
      severity TEXT DEFAULT 'warning' CHECK(severity IN ('info', 'warning', 'error')),
      message TEXT NOT NULL,
      fieldName TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (dossierId) REFERENCES dossiers(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_dossiers_clientId ON dossiers(clientId);
    CREATE INDEX IF NOT EXISTS idx_dossiers_status ON dossiers(status);
    CREATE INDEX IF NOT EXISTS idx_client_data_dossierId ON client_data(dossierId);
    CREATE INDEX IF NOT EXISTS idx_documents_dossierId ON documents(dossierId);
    CREATE INDEX IF NOT EXISTS idx_inconsistencies_dossierId ON inconsistencies(dossierId);
  `);
}

export default db;
