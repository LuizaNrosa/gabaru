import {getServerEnv} from '../../env.mjs';
import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";

export function getAdminApp() {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId = getServerEnv().FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = getServerEnv().FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = getServerEnv().FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Variáveis FIREBASE_ADMIN_* não configuradas.");
  }

  const credential = cert({ projectId, clientEmail, privateKey });
  // O transporte HTTP do google-auth-library não funciona em todos os Workers.
  // Mantemos a credencial de serviço do Admin SDK e obtemos o OAuth com fetch/WebCrypto.
  credential.getAccessToken = async () => {
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iss: clientEmail, scope: 'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
    const der = Buffer.from(privateKey.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, ''), 'base64');
    const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
    const assertion = `${unsigned}.${Buffer.from(signature).toString('base64url')}`;
    const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
    if (!response.ok) throw new Error('Firebase service credential unavailable');
    const token = await response.json() as { access_token?: unknown; expires_in?: unknown };
    if (typeof token.access_token !== 'string' || typeof token.expires_in !== 'number') throw new Error('Firebase service credential response invalid');
    return { access_token: token.access_token, expires_in: token.expires_in };
  };
  return initializeApp({ credential });
}

export async function adminAuth() {
  const { getAuth } = await import("firebase-admin/auth");
  return getAuth(getAdminApp());
}

/** Valida o ID token enviado em `Authorization: Bearer <token>`. */
export async function verifyRequestUser(req: Request) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  try {
    const auth = await adminAuth();
    return await auth.verifyIdToken(token, true);
  } catch {
    return null;
  }
}

export async function adminDb(){const {getFirestore}=await import("firebase-admin/firestore");return getFirestore(getAdminApp());}
export async function verifySessionCookie(cookie:string){try{return await (await adminAuth()).verifySessionCookie(cookie,true);}catch{return null;}}
