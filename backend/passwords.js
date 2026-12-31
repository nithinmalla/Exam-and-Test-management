const crypto = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);

const MIN_LENGTH = 8;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

// Accounts without a usable hash still cost one scrypt run, so response time
// does not reveal which accounts exist.
async function verifyPassword(password, stored) {
  const [scheme, salt, hash] = (stored || '').split('$');
  const usable = scheme === 'scrypt' && /^[0-9a-f]{32}$/.test(salt) && /^[0-9a-f]{128}$/.test(hash);
  const key = await scrypt(password, usable ? Buffer.from(salt, 'hex') : Buffer.alloc(16), 64);
  return usable && crypto.timingSafeEqual(key, Buffer.from(hash, 'hex'));
}

function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < MIN_LENGTH) return `Password must be at least ${MIN_LENGTH} characters`;
  if (password.length > 200) return 'Password is too long';
  return null;
}

module.exports = { hashPassword, verifyPassword, passwordProblem };
