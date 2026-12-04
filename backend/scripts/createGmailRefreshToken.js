import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';

const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET } = process.env;
if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET) {
  console.error('Set GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET before running this helper.');
  process.exit(1);
}

const state = randomBytes(24).toString('hex');
const verifier = randomBytes(48).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');

const server = createServer(async (request, response) => {
  const callback = new URL(request.url, 'http://127.0.0.1');
  if (callback.pathname !== '/oauth2callback') {
    response.writeHead(404).end('Not found');
    return;
  }

  if (callback.searchParams.get('state') !== state) {
    response.writeHead(400).end('Authorization state did not match. You can close this tab.');
    server.close();
    return;
  }

  const authorizationError = callback.searchParams.get('error');
  const code = callback.searchParams.get('code');
  if (authorizationError || !code) {
    response.writeHead(400).end(`Google authorization failed: ${authorizationError || 'no code returned'}. You can close this tab.`);
    server.close();
    return;
  }

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: GMAIL_CLIENT_ID,
        client_secret: GMAIL_CLIENT_SECRET,
        code,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }),
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.refresh_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Google did not return a refresh token.');
    }

    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Gmail authorization complete. Return to the terminal.');
    console.log('\nGMAIL_REFRESH_TOKEN (copy it directly into Render; do not share it):\n');
    console.log(tokenData.refresh_token);
  } catch (error) {
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Could not exchange the authorization code. Check the terminal.');
    console.error('Could not create refresh token:', error.message);
  } finally {
    server.close();
  }
});

let redirectUri;
server.listen(0, '127.0.0.1', () => {
  const address = server.address();
  redirectUri = `http://127.0.0.1:${address.port}/oauth2callback`;
  const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authorizationUrl.search = new URLSearchParams({
    client_id: GMAIL_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/gmail.send',
    access_type: 'offline',
    prompt: 'consent',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString();

  console.log('Open this URL in your browser and authorize the Gmail account that will send OTPs:\n');
  console.log(authorizationUrl.toString());
  console.log('\nWaiting for Google authorization on localhost...');
});
