const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = process.env.VERCEL
  ? '/tmp/db.json'
  : path.join(__dirname, 'db.json');

function hashPassword(password) {
  const salt = process.env.AUTH_SALT || 'seed2spec_prod_salt';
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

function hashPasscode(passcode) {
  const salt = process.env.PASSCODE_SALT || 'seed2spec-passcode-salt';
  return crypto.scryptSync(String(passcode).trim().toUpperCase().toLowerCase(), salt, 32).toString('hex');
}

function getInitialData() {
  return {
    users: [],
    projects: [],
    notifications: [],
    activities: [],
    passcodes: [],
    clientSessions: [],
  };
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = getInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readDb, writeDb, hashPassword, hashPasscode, getInitialData };
