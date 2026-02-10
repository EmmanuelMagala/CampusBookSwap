import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

// Algorithm configuration
const ALGORITHM = 'aes-256-cbc'; 
const IV_LENGTH = 16; // Initialization vector length

// Get key from .env (Must be 32 characters exactly)
const SECRET_KEY = process.env.ENCRYPTION_KEY; 

if (!SECRET_KEY || SECRET_KEY.length !== 32) {
  throw new Error("ENCRYPTION_KEY must be exactly 32 characters long in .env file");
}

export const encrypt = (text) => {
  if (!text) return text;
  
  // Create a random initialization vector (IV) for every message
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(SECRET_KEY), iv);
  
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  
  // Format: "iv:encryptedText" (we need the IV to decrypt later)
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

export const decrypt = (text) => {
  if (!text || !text.includes(':')) return text; // Return original if not encrypted format

  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  
  const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(SECRET_KEY), iv);
  
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  
  return decrypted.toString();
};