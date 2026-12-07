const dns = require('dns');
const mongoose = require('mongoose');

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

let listenersRegistered = false;

/**
 * Redact credentials from any connection string that might appear in error text.
 */
const sanitizeMessage = (message = '') =>
  String(message).replace(/(mongodb(?:\+srv)?:\/\/)([^@\s]+)@/gi, '$1***:***@');

/**
 * Extract the database name from a MongoDB URI if one is specified in the path.
 */
const extractDbName = (uri) => {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?[^/?]+(?:\/([^?]*))?/i);
  const dbName = match && match[1] ? match[1].trim() : '';
  return dbName || null;
};

/**
 * Ensure Node's c-ares DNS resolver can perform SRV lookups for mongodb+srv:// URIs.
 * On some Windows/container environments, dns.getServers() defaults to 127.0.0.1 which
 * refuses SRV queries (querySrv ECONNREFUSED).
 */
const ensureSrvDns = async (uri) => {
  if (!uri.startsWith('mongodb+srv://')) {
    return;
  }

  const hostMatch = uri.match(/^mongodb\+srv:\/\/(?:[^@]+@)?([^/?]+)/i);
  const host = hostMatch ? hostMatch[1] : null;
  if (!host) {
    return;
  }

  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length > 0 &&
    currentServers.every((s) => s === '127.0.0.1' || s === '::1');

  if (onlyLoopback) {
    dns.setServers(FALLBACK_DNS_SERVERS);
    console.log('[DB] Loopback-only DNS detected; using public DNS resolvers for SRV lookup.');
    return;
  }

  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch (err) {
    if (['ECONNREFUSED', 'ETIMEOUT', 'ESERVFAIL', 'EREFUSED', 'ENOTFOUND'].includes(err.code)) {
      console.warn(`[DB] SRV DNS lookup failed (${err.code}); falling back to public DNS resolvers.`);
      dns.setServers(FALLBACK_DNS_SERVERS);
    }
  }
};

const registerConnectionListeners = () => {
  if (listenersRegistered) {
    return;
  }
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log(
      `[DB] Mongoose connected: host=${mongoose.connection.host} db=${mongoose.connection.name}`
    );
  });

  mongoose.connection.on('error', (err) => {
    console.error('[DB] Mongoose connection error:', sanitizeMessage(err.message));
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] Mongoose disconnected.');
  });
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    const msg = '[DB] MONGODB_URI is not configured properly.';
    console.error(msg);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    throw new Error(msg);
  }

  if (
    process.env.NODE_ENV === 'production' &&
    /(?:localhost|127\.0\.0\.1)/i.test(uri)
  ) {
    const msg = '[DB] Refusing localhost MongoDB URI in production environment.';
    console.error(msg);
    process.exit(1);
  }

  registerConnectionListeners();

  try {
    await ensureSrvDns(uri);

    const uriDbName = extractDbName(uri);
    const dbName = process.env.MONGODB_DB_NAME || uriDbName || 'skillmatch';

    const conn = await mongoose.connect(uri, {
      dbName,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4,
    });

    console.log(
      `[DB] MongoDB Atlas ready: host=${conn.connection.host} db=${conn.connection.name}`
    );
    return conn;
  } catch (error) {
    console.error('[DB] MongoDB connection failed:', sanitizeMessage(error.message));
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    throw error;
  }
};

module.exports = connectDB;
