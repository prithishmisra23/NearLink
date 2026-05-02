import nacl from 'tweetnacl';
import { encodeUTF8, decodeUTF8, encodeBase64, decodeBase64 } from 'tweetnacl-util';
import type { DeviceKeys } from '@/types';

function sha256Hex(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(16, '0').toUpperCase();
}

export function generateKeys(): DeviceKeys {
  const boxKeyPair = nacl.box.keyPair();
  const signKeyPair = nacl.sign.keyPair();

  const publicKey = encodeBase64(boxKeyPair.publicKey);
  const privateKey = encodeBase64(boxKeyPair.secretKey);
  const signingPublicKey = encodeBase64(signKeyPair.publicKey);
  const signingPrivateKey = encodeBase64(signKeyPair.secretKey);
  const fingerprint = sha256Hex(publicKey).substring(0, 16);

  return { publicKey, privateKey, signingPublicKey, signingPrivateKey, fingerprint };
}

export function getFingerprint(publicKey: string): string {
  return sha256Hex(publicKey).substring(0, 16);
}

export function formatFingerprint(fingerprint: string): string {
  return fingerprint.match(/.{1,4}/g)?.join(':').toUpperCase() ?? fingerprint;
}

export function encrypt(
  text: string,
  recipientPublicKey: string,
  myPrivateKey: string,
): { encrypted: string; nonce: string } | null {
  try {
    const recipientPubKey = decodeBase64(recipientPublicKey);
    const myPrivKey = decodeBase64(myPrivateKey);
    const nonce = nacl.randomBytes(nacl.box.nonceLength);
    const messageBytes = encodeUTF8(text);
    const sharedKey = nacl.box.before(recipientPubKey, myPrivKey);
    const encrypted = nacl.box.after(messageBytes, nonce, sharedKey);
    return {
      encrypted: encodeBase64(encrypted),
      nonce: encodeBase64(nonce),
    };
  } catch {
    return null;
  }
}

export function decrypt(
  encryptedB64: string,
  nonceB64: string,
  senderPublicKey: string,
  myPrivateKey: string,
): string | null {
  try {
    const encrypted = decodeBase64(encryptedB64);
    const nonce = decodeBase64(nonceB64);
    const senderPubKey = decodeBase64(senderPublicKey);
    const myPrivKey = decodeBase64(myPrivateKey);
    const sharedKey = nacl.box.before(senderPubKey, myPrivKey);
    const decrypted = nacl.box.open.after(encrypted, nonce, sharedKey);
    if (!decrypted) return null;
    return decodeUTF8(decrypted);
  } catch {
    return null;
  }
}

export function generateShortAuthString(pubKeyA: string, pubKeyB: string): string {
  const sorted = [pubKeyA, pubKeyB].sort().join('');
  const hash = sha256Hex(sorted);
  const emojis = ['🦊', '🐺', '🐻', '🐼', '🐯', '🦁', '🐮', '🐸', '🐵', '🐔',
    '🐧', '🦆', '🦅', '🦉', '🐝', '🦋', '🐢', '🐍', '🦎', '🐙',
    '🦑', '🐡', '🐠', '🐬', '🐳', '🦈', '🐊', '🐅', '🦓', '🦒',
    '🐘', '🦏', '🐪', '🦘', '🦬', '🐄', '🐎', '🐑', '🦌', '🦝',
    '🦦', '🦥', '🦔', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🕊',
    '🦫', '🦭', '🦤', '🪶', '🐇', '🦝', '🦨', '🦡', '🦦', '🐿',
    '🦔', '🐾', '🐉', '🌊'];
  let result = '';
  for (let i = 0; i < 6; i++) {
    const idx = parseInt(hash[i * 2] + hash[i * 2 + 1], 16) % emojis.length;
    result += emojis[idx];
  }
  return result;
}
