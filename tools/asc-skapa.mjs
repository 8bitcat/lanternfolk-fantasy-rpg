// Skapar App ID io.eightbitcat.lanternfolk med Push, Game Center och köp i appen (samma steg som Bramblegates ASC-agent).
// Kan köras om: det som finns lämnas. Inget hemligt skrivs ut.
import fs from 'fs';
import crypto from 'crypto';
const BUNDLE = 'io.eightbitcat.lanternfolk', NAMN = 'Lanternfolk';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const p8 = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const jwt = () => { const now = Math.floor(Date.now() / 1000); const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 540, aud: 'appstoreconnect-v1' }); return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
async function asc(method, p, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 400)}`); return t ? JSON.parse(t) : null;
}
let bid = (await asc('GET', `/v1/bundleIds?filter[identifier]=${BUNDLE}`)).data.find((d) => d.attributes.identifier === BUNDLE);
if (bid) console.log(`✓ App ID finns: ${BUNDLE} (${bid.id})`);
else { bid = (await asc('POST', '/v1/bundleIds', { data: { type: 'bundleIds', attributes: { identifier: BUNDLE, name: NAMN, platform: 'IOS' } } })).data; console.log(`+ App ID skapat: ${BUNDLE} (${bid.id})`); }
const har = (await asc('GET', `/v1/bundleIds/${bid.id}/bundleIdCapabilities`)).data.map((c) => c.attributes.capabilityType);
for (const cap of ['PUSH_NOTIFICATIONS', 'GAME_CENTER', 'IN_APP_PURCHASE']) {
  if (har.includes(cap)) { console.log(`✓ ${cap}`); continue; }
  try { await asc('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: cap }, relationships: { bundleId: { data: { type: 'bundleIds', id: bid.id } } } } }); console.log(`+ ${cap}`); }
  catch (e) { console.log(`✗ ${cap}: ${e.message.slice(0, 200)}`); }
}
const a = (await asc('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`)).data.find((x) => x.attributes.bundleId === BUNDLE);
console.log(a ? `✓ Appen: ${a.attributes.name} – Apple ID ${a.id}` : '– appen finns inte än i ASC');
