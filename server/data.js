import crypto from 'crypto';
// Sample GeoIP table (first two octets -> country). Swap lookupIP() for geoip-lite / MaxMind in production.
const C = [
  ['US','United States',['34.120','52.4','104.16'],20],['IN','India',['49.36','103.21','106.51'],18],
  ['GB','United Kingdom',['51.15','81.2','86.12'],9],['DE','Germany',['85.214','46.5','78.46'],8],
  ['FR','France',['90.84','51.77','82.64'],6],['JP','Japan',['133.18','126.12','210.14'],6],
  ['BR','Brazil',['177.12','189.40','200.17'],6],['AU','Australia',['1.128','101.160','203.2'],4],
  ['CA','Canada',['24.114','99.240','142.112'],5],['CN','China',['36.110','112.80','223.5'],4],
  ['RU','Russia',['5.255','77.88','95.108'],3],['ZA','South Africa',['41.0','102.132','197.80'],2]
];
export const COUNTRIES = C.map(([code, name, prefixes, weight]) => ({ code, name, prefixes, weight }));
const MAP = new Map();
COUNTRIES.forEach(c => c.prefixes.forEach(p => MAP.set(p, c)));
const flag = code => String.fromCodePoint(...[...code].map(ch => 127397 + ch.charCodeAt(0)));
const OCT = '(25[0-5]|2[0-4]\\d|1?\\d?\\d)';
const IPV4 = new RegExp(`^${OCT}(\\.${OCT}){3}$`);
export const isIPv4 = s => typeof s === 'string' && IPV4.test(s);
export function lookupIP(ip) {
  const c = MAP.get(ip.split('.').slice(0, 2).join('.'));
  return c ? { code: c.code, country: c.name, flag: flag(c.code), found: true }
           : { code: '--', country: 'Unknown', flag: '🌐', found: false };
}
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = n => 1 + Math.floor(Math.random() * n);
const TOTAL = COUNTRIES.reduce((s, c) => s + c.weight, 0);
function wpick() { let r = Math.random() * TOTAL; for (const c of COUNTRIES) if ((r -= c.weight) < 0) return c; return COUNTRIES[0]; }
const BROWSERS = ['Chrome','Safari','Firefox','Edge','Opera'];
const OSS = ['Windows 11','macOS','Linux','Android','iOS'];
const PAGES = ['/','/pricing','/blog','/docs','/login','/signup','/contact','/products'];
// Simulated data only: no network traffic is generated and no IPs are spoofed.
export function makeRequest(date = new Date()) {
  const ip = `${pick(wpick().prefixes)}.${rnd(8)}.${rnd(40)}`;
  const g = lookupIP(ip);
  return { id: crypto.randomUUID(), ip, country: g.country, countryCode: g.code, flag: g.flag,
    timestamp: date.toISOString(), browser: pick(BROWSERS), os: pick(OSS), page: pick(PAGES) };
}
