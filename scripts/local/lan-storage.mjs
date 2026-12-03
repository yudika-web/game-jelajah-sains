import { closeSync, mkdirSync, openSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

const inside = (root, checked) => {
  const relative = path.relative(root, checked);
  return relative === '' || (relative !== '..' && !relative.startsWith('..'+path.sep) && !path.isAbsolute(relative));
};

export function lanDataDirectory() {
  const base = process.platform==='win32'
    ? process.env.LOCALAPPDATA || path.join(homedir(),'AppData','Local')
    : process.env.XDG_DATA_HOME || path.join(homedir(),'.local','share');
  return path.resolve(process.env.JELAJAH_LAN_DATA_DIR || path.join(base,'Jelajah-Sains','kelas-lan'));
}

export function openLANStore(DatabaseSync, dataRoot, publicRoot) {
  const publicPath = realpathSync(publicRoot);
  const target = path.resolve(dataRoot);
  if (inside(publicPath,target)) throw Error('Data kelas harus berada di luar aset publik.');
  mkdirSync(target,{recursive:true,mode:0o700});
  const directory = realpathSync(target);
  if (inside(publicPath,directory)) throw Error('Data kelas harus berada di luar aset publik.');
  const filename = path.join(directory,'kelas.sqlite3');
  // An exclusive initial create keeps private permissions on Unix and detects existing aliases.
  try { closeSync(openSync(filename,'wx',0o600)); }
  catch (error) { if (error.code!=='EEXIST') throw error; }
  if (realpathSync(filename)!==filename) throw Error('Basis data kelas harus berupa berkas lokal langsung.');
  const db = new DatabaseSync(filename);
  try {
    db.exec(`
      PRAGMA busy_timeout=4000;
      PRAGMA foreign_keys=ON;
      PRAGMA journal_mode=WAL;
      PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY, invite TEXT UNIQUE NOT NULL, grade TEXT NOT NULL, target TEXT NOT NULL, created_at TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS participants (
        session_id TEXT NOT NULL, code TEXT NOT NULL, token_hash TEXT NOT NULL,
        PRIMARY KEY(session_id,code), UNIQUE(session_id,token_hash),
        FOREIGN KEY(session_id) REFERENCES sessions(id)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS attempts (
        session_id TEXT NOT NULL, attempt_id TEXT NOT NULL, participant_code TEXT NOT NULL,
        payload_hash TEXT NOT NULL, payload TEXT NOT NULL, receipt_id TEXT NOT NULL UNIQUE, received_at TEXT NOT NULL,
        review_level INTEGER, review_note TEXT, review_at TEXT,
        PRIMARY KEY(session_id,attempt_id),
        FOREIGN KEY(session_id,participant_code) REFERENCES participants(session_id,code)
      ) STRICT;
    `);
    return db;
  } catch (error) { db.close(); throw error; }
}

export function writeTransaction(db, action) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = action();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch { /* SQLite can already have rolled back a failed commit. */ }
    throw error;
  }
}
