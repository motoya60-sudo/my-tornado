#!/usr/bin/env node
import { SignJWT } from 'jose';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const [k, v] = a.replace(/^--/, '').split('=');
    args[k] = v ?? true;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const appleSub = args.sub || args.appleSub || 'debug-user';
  const appleEmail = args.email || args.appleEmail || undefined;
  const exp = args.exp || '7d';
  const secretStr = args.secret || process.env.APP_JWT_SECRET;
  if (!secretStr) {
    console.error('ERROR: Provide APP_JWT_SECRET via --secret=... or environment variable.');
    process.exit(1);
  }
  const secret = new TextEncoder().encode(secretStr);
  const now = Math.floor(Date.now() / 1000);
  const token = await new SignJWT({ provider: 'apple', appleSub, appleEmail })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(now)
    .setExpirationTime(exp)
    .setSubject(appleSub)
    .sign(secret);

  console.log(token);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


