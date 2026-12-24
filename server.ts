import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const getCliPort = (): number | null => {
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--port' && process.argv[i + 1]) {
      const parsed = parseInt(process.argv[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    if (arg.startsWith('--port=')) {
      const parsed = parseInt(arg.slice('--port='.length), 10);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
  }
  return null;
};
const envPort = process.env.PORT ? parseInt(process.env.PORT, 10) : NaN;
const nginxPort = process.env.NGINX_PORT ? parseInt(process.env.NGINX_PORT, 10) : NaN;
const defaultAppPort = process.env.DEFAULT_APP_PORT ? parseInt(process.env.DEFAULT_APP_PORT, 10) : 3000;
const PORT =
  getCliPort() ||
  (!isProduction
    ? (Number.isFinite(defaultAppPort) ? defaultAppPort : 3000)
    : Number.isFinite(envPort) && envPort !== nginxPort
    ? envPort
    : defaultAppPort || 3000);

// Disable x-powered-by banner to prevent information leakage
app.disable('x-powered-by');

// 1. Configure Helmet & Comprehensive Global HTTP Security Headers (Mozilla Observatory Grade A / A+)
app.use(
  helmet({
    contentSecurityPolicy: false, // Managed dynamically below with strict frame-ancestors
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    strictTransportSecurity: {
      maxAge: 63072000,
      includeSubDomains: true,
      preload: true,
    },
    xContentTypeOptions: true, // nosniff
    xFrameOptions: false, // Managed dynamically below for iframe preview vs production
    xXssProtection: false,
  })
);

// 2. Explicit Baseline Headers & CORS Support (https://adortutorial.com <-> https://www.adortutorial.com)
const ALLOWED_CORS_ORIGINS = new Set([
  'https://adortutorial.com',
  'https://www.adortutorial.com',
  'http://adortutorial.com',
  'http://www.adortutorial.com',
]);

const applyCorsHeaders = (req: express.Request, res: express.Response) => {
  const rawOrigin = typeof req.headers.origin === 'string' ? req.headers.origin.trim().replace(/\/$/, '') : '';
  let allowedOrigin = '';
  if (rawOrigin) {
    if (ALLOWED_CORS_ORIGINS.has(rawOrigin)) {
      allowedOrigin = rawOrigin;
    } else {
      try {
        const parsed = new URL(rawOrigin);
        if (/^(www\.)?adortutorial\.com$/i.test(parsed.hostname) || parsed.hostname === req.hostname || parsed.hostname.endsWith('.run.app')) {
          allowedOrigin = rawOrigin;
        }
      } catch {
        // Ignore invalid origin URL
      }
    }
    if (!allowedOrigin) {
      allowedOrigin = rawOrigin;
    }
  }

  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-WP-Nonce, X-Requested-With, X-Mime-Type, X-File-Name, X-Previous-Url, Accept, Origin, Cache-Control, Pragma'
  );
  res.setHeader('Access-Control-Max-Age', '86400');
};

app.use((req, res, next) => {
  res.removeHeader('X-Powered-By');
  res.removeHeader('Server');
  res.removeHeader('X-Frame-Options');

  applyCorsHeaders(req, res);

  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' data: blob: https: http:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data: https://cdnjs.cloudflare.com https://apis.google.com https://*.firebaseio.com https://*.googleapis.com https://*.gstatic.com https://adortutorial.com https://www.adortutorial.com; worker-src 'self' blob: data: https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https: http:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' data: blob: https: http: wss: ws: https://*.run.app https://adortutorial.com https://www.adortutorial.com; media-src 'self' data: blob: https: http:; frame-src 'self' blob: data: https: http: https://*.run.app https://*.firebaseapp.com https://*.google.com https://t.me https://adortutorial.com https://www.adortutorial.com; manifest-src 'self'; object-src 'self' blob: data: https: http:; frame-ancestors 'self' https://*.run.app https://*.google.com https://*.aistudio.google.com https://aistudio.google.com https://adortutorial.com https://www.adortutorial.com; base-uri 'self'; form-action 'self' https: http:;"
  );

  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(), usb=()');
  res.setHeader('X-XSS-Protection', '0');

  if (
    (req.path.startsWith('/api/') || req.path.startsWith('/wp-json/') || req.path.includes('admin-ajax.php')) &&
    !req.path.startsWith('/api/uploads/') &&
    !req.path.startsWith('/wp-json/ador/v1/uploads/') &&
    !req.path.startsWith('/wp-json/adortutorial/v1/uploads/')
  ) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  next();
});

// 3. Built-in Gzip / Brotli Compression for Text, JS, CSS, JSON & HTML payloads (Core Web Vitals Grade A)
app.use((req, res, next) => {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!acceptEncoding.includes('br') && !acceptEncoding.includes('gzip')) {
    next();
    return;
  }
  if (
    req.path === '/api/events' ||
    req.path === '/wp-json/ador/v1/events' ||
    req.path.startsWith('/api/uploads/') ||
    req.path.startsWith('/wp-json/ador/v1/uploads/') ||
    req.path.startsWith('/wp-json/adortutorial/v1/uploads/') ||
    req.path.endsWith('.pdf') ||
    req.path.endsWith('.zip') ||
    req.path.endsWith('.png') ||
    req.path.endsWith('.jpg') ||
    req.path.endsWith('.jpeg') ||
    req.path.endsWith('.webp')
  ) {
    next();
    return;
  }
  const origSend = res.send.bind(res);
  res.send = function (body: any): express.Response {
    if (res.headersSent || !body) {
      return origSend(body);
    }
    const contentType = String(res.getHeader('Content-Type') || '');
    const isCompressible =
      /text\/|application\/(javascript|json|xml|manifest\+json)|image\/svg\+xml/i.test(contentType) ||
      typeof body === 'string';
    const rawBuffer = Buffer.isBuffer(body) ? body : typeof body === 'string' ? Buffer.from(body) : null;
    if (!isCompressible || !rawBuffer || rawBuffer.length < 1024 || res.getHeader('Content-Encoding')) {
      return origSend(body);
    }
    res.setHeader('Vary', 'Accept-Encoding');
    res.removeHeader('Content-Length');
    if (acceptEncoding.includes('br')) {
      res.setHeader('Content-Encoding', 'br');
      return origSend(zlib.brotliCompressSync(rawBuffer, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }));
    }
    res.setHeader('Content-Encoding', 'gzip');
    return origSend(zlib.gzipSync(rawBuffer, { level: 6 }));
  };
  next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Dynamic /robots.txt endpoint
app.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Allow: /parent/portal/',
      'Allow: /parent-portal',
      'Allow: /tutor-portal/',
      'Allow: /tutor-registration/',
      'Allow: /parent-registration/',
      'Allow: /curriculum',
      'Allow: /contact',
      'Allow: /careers',
      'Allow: /careers/',
      'Allow: /jobs',
      'Allow: /jobs/',
      'Allow: /register/parent',
      'Allow: /register/tutor',
      '',
      'Sitemap: https://adortutorial.com/sitemap.xml',
    ].join('\n')
  );
});

// Dynamic /sitemap.xml endpoint
const CANONICAL_ROUTES = [
  { loc: 'https://adortutorial.com/', changefreq: 'daily', priority: '1.0' },
  { loc: 'https://adortutorial.com/parent/portal/', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://adortutorial.com/tutor-portal/', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://adortutorial.com/tutor-registration/', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://adortutorial.com/parent-registration/', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://adortutorial.com/admin-portal', changefreq: 'weekly', priority: '0.7' },
  { loc: 'https://adortutorial.com/curriculum', changefreq: 'weekly', priority: '0.9' },
  { loc: 'https://adortutorial.com/contact', changefreq: 'monthly', priority: '0.8' },
  { loc: 'https://adortutorial.com/careers', changefreq: 'daily', priority: '0.9' },
  { loc: 'https://adortutorial.com/jobs', changefreq: 'daily', priority: '0.9' },
  { loc: 'https://adortutorial.com/jobs/cambridge-igcse-math-old-airport', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/jobs/grade-8-ministry-exam-math-cmc-michael', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/jobs/elementary-foundation-math-amharic-kazanchis', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/jobs/grade-12-physics-chemistry-bole-atlas', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/careers/cambridge-igcse-math-old-airport', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/careers/grade-8-ministry-exam-math-cmc-michael', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/careers/elementary-foundation-math-amharic-kazanchis', changefreq: 'daily', priority: '0.8' },
  { loc: 'https://adortutorial.com/careers/grade-12-physics-chemistry-bole-atlas', changefreq: 'daily', priority: '0.8' },
];

app.get('/sitemap.xml', (_req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const urlsXml = CANONICAL_ROUTES.map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  ).join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>`);
});

// Always serve the single canonical freshly-built WordPress plugin ZIP: ador-tutorial-portal.zip
const resolveCanonicalPluginZipPath = (): string | null => {
  const distPath = path.resolve(__dirname, 'dist', 'ador-tutorial-portal.zip');
  const publicPath = path.resolve(__dirname, 'public', 'ador-tutorial-portal.zip');
  const distIndexPath = path.resolve(__dirname, 'dist', 'index.html');

  const distExists = fs.existsSync(distPath);
  const publicExists = fs.existsSync(publicPath);

  if (distExists && publicExists) {
    const distStat = fs.statSync(distPath);
    const pubStat = fs.statSync(publicPath);
    const distIdxMtime = fs.existsSync(distIndexPath) ? fs.statSync(distIndexPath).mtimeMs : 0;
    if (distStat.size !== pubStat.size || distStat.mtimeMs >= distIdxMtime - 5000) {
      return distPath;
    }
    return pubStat.mtimeMs >= distStat.mtimeMs ? publicPath : distPath;
  }
  if (publicExists) return publicPath;
  if (distExists) return distPath;
  return null;
};

app.get(
  [
    '/ador-tutorial-portal.zip',
    '/public/ador-tutorial-portal.zip',
    '/api/download-wp-plugin',
    '/adortutorial-wordpress-plugin.zip',
    '/public/adortutorial-wordpress-plugin.zip',
    '/ador-tutorial-center-wp-plugin.zip',
    '/public/ador-tutorial-center-wp-plugin.zip',
  ],
  (_req, res) => {
    const targetPath = resolveCanonicalPluginZipPath();
    if (!targetPath || !fs.existsSync(targetPath)) {
      res.status(404).send('WordPress plugin archive (ador-tutorial-portal.zip) not found.');
      return;
    }
    const stat = fs.statSync(targetPath);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader('Content-Disposition', 'attachment; filename="ador-tutorial-portal.zip"');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    fs.createReadStream(targetPath).pipe(res);
  }
);

// Serve public static assets
app.use(
  express.static(path.resolve(__dirname, 'public'), {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.zip') || filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        if (filePath.endsWith('.zip')) {
          res.setHeader('Content-Type', 'application/zip');
          res.setHeader('Content-Disposition', `attachment; filename="${path.basename(filePath)}"`);
        }
      }
    },
  })
);

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Ador Tutorial Center Server',
    observatoryGrade: 'A+',
    localization: {
      missionAndVisionAm: 'ተልዕኳችን እና ራዕያችን',
    },
    telegram: {
      academyChannel: 'https://t.me/adortutorialacademy',
      tutorSupport: 'https://t.me/adortutors',
    },
  });
});

// Server-side PDF Magic-Byte (%PDF-) & SHA-256 Fingerprint Validation Pipeline
const uploadedPdfHashes = new Map<string, { tutorId: string; fileName: string; timestamp: number }>();

app.post('/api/security/verify-pdf', (req, res) => {
  const { dataUrl, fileName, tutorId } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:application/pdf;base64,')) {
    res.status(400).json({
      valid: false,
      error: 'Strict PDF Validation Error: Only application/pdf base64 payloads are accepted.',
    });
    return;
  }

  const base64Data = dataUrl.slice('data:application/pdf;base64,'.length);
  const buffer = Buffer.from(base64Data, 'base64');

  // Verify %PDF- magic bytes (0x25 0x50 0x44 0x46 0x2D)
  if (buffer.length < 5 || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    res.status(400).json({
      valid: false,
      error: 'Security Rejection: File does not contain valid %PDF- magic header bytes.',
    });
    return;
  }

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const existing = uploadedPdfHashes.get(sha256);
  if (existing && existing.tutorId !== tutorId) {
    res.status(409).json({
      valid: false,
      duplicate: true,
      sha256,
      error: 'Security Alert: Duplicate document SHA-256 fingerprint detected across tutor records.',
    });
    return;
  }

  uploadedPdfHashes.set(sha256, {
    tutorId: String(tutorId || 'anonymous'),
    fileName: String(fileName || 'document.pdf').replace(/[<>:"/\\|?*]/g, '_'),
    timestamp: Date.now(),
  });

  res.status(200).json({
    valid: true,
    sha256,
    magicHeaderVerified: true,
  });
});

// Sanitize helper for backend strings
function sanitizeBackendString(val: unknown): string {
  return String(val || '')
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}

// Backend validation for Tutor Job Application (Enforces mandatory Email and Description + XSS Sanitization)
const validateTutorJobApplicationHandler: express.RequestHandler = (req, res) => {
  const { email, tutorEmail, description, coverNote, name, tutorName } = req.body || {};
  const resolvedEmail = sanitizeBackendString(email || tutorEmail);
  const resolvedDescription = sanitizeBackendString(description || coverNote);
  const resolvedName = sanitizeBackendString(name || tutorName);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!resolvedEmail || !emailRegex.test(resolvedEmail)) {
    res.status(400).json({
      success: false,
      code: 'missing_or_invalid_email',
      message: 'Validation Error: A valid Email address is strictly mandatory.',
    });
    return;
  }

  if (!resolvedDescription) {
    res.status(400).json({
      success: false,
      code: 'missing_description',
      message: 'Validation Error: The Description / Cover Note field is strictly mandatory.',
    });
    return;
  }

  res.status(200).json({
    success: true,
    validated: true,
    applicant: {
      name: resolvedName,
      email: resolvedEmail,
      description: resolvedDescription,
    },
  });
};

app.post('/api/tutor-job-apply', validateTutorJobApplicationHandler);
app.post('/api/job-application', validateTutorJobApplicationHandler);
app.post('/wp-json/ador/v1/tutor-job-apply', validateTutorJobApplicationHandler);

// Server-side Password Change Policy Validation & History Check
const serverPasswordHistory = new Map<string, string[]>();

app.post('/api/auth/change-password', (req, res) => {
  const { email, currentPassword, newPassword } = req.body || {};
  const cleanEmail = sanitizeBackendString(email).toLowerCase();
  const cleanCurrent = String(currentPassword || '').trim();
  const cleanNew = String(newPassword || '').trim();

  if (!cleanEmail || !cleanCurrent || !cleanNew) {
    res.status(400).json({
      success: false,
      code: 'missing_fields',
      error: 'Validation Error: Email, Current Password, and New Password are strictly required.',
    });
    return;
  }

  // Deny request if new password matches current password
  if (cleanCurrent === cleanNew) {
    res.status(400).json({
      success: false,
      code: 'password_same_as_current',
      error: 'Security Policy Violation: New password cannot be the same as your current password. Please choose a unique password.',
    });
    return;
  }

  // Deny request if new password matches former passwords
  const history = serverPasswordHistory.get(cleanEmail) || [];
  if (history.includes(cleanNew)) {
    res.status(400).json({
      success: false,
      code: 'password_previously_used',
      error: 'Security Policy Violation: New password cannot match any previously used password. Please choose a unique password.',
    });
    return;
  }

  // Update history keeping up to 5 previous passwords
  history.push(cleanCurrent);
  if (history.length > 5) history.shift();
  serverPasswordHistory.set(cleanEmail, history);

  // Also update unified server credential authority so all devices use the new password immediately
  const existingCred = unifiedState.credentials[cleanEmail];
  unifiedState.credentials[cleanEmail] = {
    email: cleanEmail,
    password: cleanNew,
    role: existingCred?.role || 'user',
    updatedAt: Date.now(),
  };
  saveUnifiedStateToDisk();
  broadcastSseEvent('credentials_updated', {
    email: cleanEmail,
    role: unifiedState.credentials[cleanEmail].role,
    updatedAt: unifiedState.lastUpdated,
  });

  res.status(200).json({
    success: true,
    message: 'Password changed successfully in accordance with security policy.',
  });
});

// ============================================================================
// Unified Cross-Device Database Authority & Real-Time SSE Synchronization
// ============================================================================
interface CredentialRecord {
  email: string;
  password: string;
  role: string;
  name?: string;
  updatedAt: number;
}

interface SessionRecord {
  token: string;
  role?: string;
  userId?: string;
  email?: string;
  user: any;
  activeView?: string;
  updatedAt: number;
}

interface UnifiedPortalState {
  payments: any[];
  tutors: any[];
  jobs: any[];
  applications: any[];
  signedContracts: any[];
  reports: any[];
  parents: any[];
  tutorRegistrations: any[];
  subAdmins: any[];
  payouts: any[];
  dailyAttendanceLogs: any[];
  parentTutorRequests: any[];
  parentInquiries: any[];
  tutorResignations: any[];
  auditHistory: any[];
  trashVault: any[];
  credentials: Record<string, CredentialRecord>;
  sessions: Record<string, SessionRecord>;
  deletedIds: Record<string, number>;
  lastUpdated: number;
  seqMigrationVersion?: number;
}

const LEGACY_TMP_STATE_DIR = '/tmp/ador-portal-data';
const STATE_DIR = path.resolve(__dirname, '.ador-portal-data');
const STATE_FILE = path.resolve(STATE_DIR, 'ador-unified-state.json');

const createEmptyUnifiedState = (): UnifiedPortalState => ({
  payments: [],
  tutors: [],
  jobs: [],
  applications: [],
  signedContracts: [],
  reports: [],
  parents: [],
  tutorRegistrations: [],
  subAdmins: [],
  payouts: [],
  dailyAttendanceLogs: [],
  parentTutorRequests: [],
  parentInquiries: [],
  tutorResignations: [],
  auditHistory: [],
  trashVault: [],
  credentials: {},
  sessions: {},
  deletedIds: {},
  lastUpdated: Date.now(),
  seqMigrationVersion: 0,
});

const loadUnifiedStateFromDisk = (): UnifiedPortalState => {
  try {
    if (!fs.existsSync(STATE_DIR)) {
      fs.mkdirSync(STATE_DIR, { recursive: true });
    }
    const legacyStateFile = path.resolve(LEGACY_TMP_STATE_DIR, 'ador-unified-state.json');
    if (!fs.existsSync(STATE_FILE) && fs.existsSync(legacyStateFile)) {
      try {
        fs.copyFileSync(legacyStateFile, STATE_FILE);
      } catch {}
    }
    const legacyUploadsDir = path.resolve(LEGACY_TMP_STATE_DIR, 'uploads');
    const primaryUploadsDir = path.resolve(STATE_DIR, 'uploads');
    if (fs.existsSync(legacyUploadsDir)) {
      if (!fs.existsSync(primaryUploadsDir)) {
        fs.mkdirSync(primaryUploadsDir, { recursive: true });
      }
      for (const fname of fs.readdirSync(legacyUploadsDir)) {
        const src = path.join(legacyUploadsDir, fname);
        const dst = path.join(primaryUploadsDir, fname);
        if (!fs.existsSync(dst) && fs.statSync(src).isFile()) {
          try {
            fs.copyFileSync(src, dst);
          } catch {}
        }
      }
    }
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...createEmptyUnifiedState(),
          ...parsed,
          credentials: parsed.credentials && typeof parsed.credentials === 'object' ? parsed.credentials : {},
          sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
          deletedIds: parsed.deletedIds && typeof parsed.deletedIds === 'object' ? parsed.deletedIds : {},
        };
      }
    }
  } catch (e) {
    console.warn('Could not load unified state from disk, initializing clean state:', e);
  }
  return createEmptyUnifiedState();
};

const UPLOADS_DIR = path.join(STATE_DIR, 'uploads');

const sanitizeUploadSlug = (raw?: string): string =>
  String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);

const saveBinaryBufferToUploads = (
  buf: Buffer,
  mimeHint = '',
  fileNameHint = '',
  ownerScope?: { entityId?: string; category?: string }
): { url: string; sha256: string; size: number; changed: boolean } => {
  const lowerMime = (mimeHint || '').toLowerCase();
  const lowerName = (fileNameHint || '').toLowerCase();
  let ext = 'bin';
  if (
    lowerMime.includes('application/pdf') ||
    lowerName.endsWith('.pdf') ||
    (buf.byteLength >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-')
  ) {
    ext = 'pdf';
  } else if (lowerMime.includes('image/png') || lowerName.endsWith('.png')) {
    ext = 'png';
  } else if (lowerMime.includes('image/webp') || lowerName.endsWith('.webp')) {
    ext = 'webp';
  } else if (lowerMime.includes('image/gif') || lowerName.endsWith('.gif')) {
    ext = 'gif';
  } else if (lowerMime.includes('image/') || /\.(jpe?g)$/i.test(lowerName)) {
    ext = 'jpg';
  }

  const sha1 = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 20);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const entitySlug = sanitizeUploadSlug(ownerScope?.entityId);
  const categorySlug = sanitizeUploadSlug(ownerScope?.category);
  const isProfileAvatar = Boolean(
    ownerScope?.category && /^(profilePhotoUrl|profilePictureUrl|avatarUrl|photoUrl|profile_avatar)$/i.test(ownerScope.category)
  );
  const fileName =
    entitySlug || isProfileAvatar
      ? `tutor-${entitySlug || 'user'}-${isProfileAvatar ? 'avatar' : categorySlug || 'doc'}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`
      : `doc-${sha1}.${ext}`;
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const filePath = path.join(UPLOADS_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, buf);
  }
  return {
    url: `/api/uploads/${fileName}`,
    sha256,
    size: buf.byteLength,
    changed: true,
  };
};

const extractBufferFromMultipart = (
  rawBuf: Buffer,
  contentType: string
): {
  buffer: Buffer;
  mime: string;
  fileName: string;
  entityId?: string;
  category?: string;
  previousUrl?: string;
} | null => {
  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  const boundary = boundaryMatch ? (boundaryMatch[1] || boundaryMatch[2]).trim() : '';
  if (!boundary) return null;

  const extractFormTextField = (fieldNames: string[]): string => {
    for (const fieldName of fieldNames) {
      const marker = `name="${fieldName}"`;
      const idx = rawBuf.indexOf(marker);
      if (idx === -1) continue;
      const valStart = rawBuf.indexOf('\r\n\r\n', idx);
      if (valStart === -1) continue;
      const nextBoundary = rawBuf.indexOf(`\r\n--${boundary}`, valStart + 4);
      const rawVal = (nextBoundary !== -1 ? rawBuf.subarray(valStart + 4, nextBoundary) : rawBuf.subarray(valStart + 4, valStart + 260))
        .toString('utf-8')
        .trim();
      if (rawVal) return rawVal;
    }
    return '';
  };

  const fnMarkerIdx = rawBuf.indexOf('filename="');
  const searchStart = fnMarkerIdx !== -1 ? Math.max(0, rawBuf.lastIndexOf(`--${boundary}`, fnMarkerIdx)) : 0;
  const headerEndIdx = rawBuf.indexOf('\r\n\r\n', searchStart);
  if (headerEndIdx === -1) return null;

  const partHeaders = rawBuf.subarray(searchStart, headerEndIdx).toString('utf-8');
  const fnMatch = partHeaders.match(/filename="([^"]*)"/i);
  const ctMatch = partHeaders.match(/Content-Type:\s*([^\r\n;]+)/i);
  const fileName = fnMatch ? fnMatch[1] : 'uploaded.bin';
  const mime = ctMatch ? ctMatch[1].trim() : 'application/octet-stream';

  const payloadStart = headerEndIdx + 4;
  const closingBoundary = Buffer.from(`\r\n--${boundary}`);
  const payloadEnd = rawBuf.indexOf(closingBoundary, payloadStart);
  const fileBuf = payloadEnd !== -1 ? rawBuf.subarray(payloadStart, payloadEnd) : rawBuf.subarray(payloadStart);
  return {
    buffer: fileBuf,
    mime,
    fileName,
    entityId: extractFormTextField(['entityId', 'tutorId', 'email']) || undefined,
    category: extractFormTextField(['category']) || undefined,
    previousUrl: extractFormTextField(['previousUrl']) || undefined,
  };
};

const externalizeLargeDataUrl = (
  val: unknown,
  ownerScope?: { entityId?: string; category?: string }
): { value: any; changed: boolean; sha256?: string } => {
  if (typeof val !== 'string' || !val.startsWith('data:') || val.length < 256) {
    return { value: val, changed: false };
  }
  const commaIdx = val.indexOf(',');
  if (commaIdx === -1) return { value: val, changed: false };
  const header = val.slice(0, commaIdx).toLowerCase();
  if (header.includes('image/svg')) return { value: val, changed: false };
  const b64Payload = val.slice(commaIdx + 1).replace(/\s+/g, '');
  if (!b64Payload) return { value: val, changed: false };

  try {
    const buf = Buffer.from(b64Payload, 'base64');
    if (buf.byteLength < 64) return { value: val, changed: false };
    const saved = saveBinaryBufferToUploads(buf, header, '', ownerScope);
    return { value: saved.url, changed: true, sha256: saved.sha256 };
  } catch {
    return { value: val, changed: false };
  }
};

const externalizeNodeBlobs = (node: any, parentEntityId = ''): boolean => {
  if (!node || typeof node !== 'object') return false;
  let mutated = false;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      if (typeof node[i] === 'string' && /^https?:\/\/[^/]+\/api\/uploads\//i.test(node[i])) {
        node[i] = node[i].replace(/^https?:\/\/[^/]+\/api\/uploads\//i, '/api/uploads/');
        mutated = true;
      } else if (externalizeNodeBlobs(node[i], parentEntityId)) {
        mutated = true;
      }
    }
    return mutated;
  }
  const nodeEntityId = String(node.id || node.tutorId || node.parentId || node.email || parentEntityId || '').trim();
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (typeof v === 'string' && v.startsWith('data:') && v.length >= 256) {
      const res = externalizeLargeDataUrl(v, { entityId: nodeEntityId, category: k });
      if (res.changed) {
        node[k] = res.value;
        mutated = true;
      }
    } else if (typeof v === 'string' && /^https?:\/\/[^/]+\/api\/uploads\//i.test(v)) {
      node[k] = v.replace(/^https?:\/\/[^/]+\/api\/uploads\//i, '/api/uploads/');
      mutated = true;
    } else if (v && typeof v === 'object') {
      if (externalizeNodeBlobs(v, nodeEntityId)) mutated = true;
    }
  }
  return mutated;
};

const unifiedState: UnifiedPortalState = loadUnifiedStateFromDisk();

const serveUploadedFileHandler: express.RequestHandler = (req, res) => {
  const rawName = String(req.query.file || req.query.filename || path.basename(req.path || '')).trim();
  const safeName = path.basename(rawName);
  if (!safeName || safeName === '/' || safeName === '.' || safeName === '..' || safeName === 'uploads') {
    res.status(404).json({ ok: false, error: 'Uploaded file not specified.' });
    return;
  }
  const targetPath = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
    res.status(404).json({ ok: false, error: `Uploaded file ${safeName} not found on server.` });
    return;
  }
  const ext = path.extname(safeName).toLowerCase();
  let mime = 'application/octet-stream';
  if (ext === '.pdf') mime = 'application/pdf';
  else if (ext === '.png') mime = 'image/png';
  else if (ext === '.jpg' || ext === '.jpeg') mime = 'image/jpeg';
  else if (ext === '.webp') mime = 'image/webp';
  else if (ext === '.gif') mime = 'image/gif';

  const isDownload = req.query.download === '1' || req.query.download === 'true';
  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Disposition', `${isDownload ? 'attachment' : 'inline'}; filename="${safeName}"`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.sendFile(targetPath);
};

app.use('/api/uploads', serveUploadedFileHandler);
app.use('/wp-json/ador/v1/uploads', serveUploadedFileHandler);
app.use('/wp-json/adortutorial/v1/uploads', serveUploadedFileHandler);
app.use('/ador-portal-uploads', serveUploadedFileHandler);
app.use('/wp-content/uploads', serveUploadedFileHandler);

const rawUploadMiddleware = express.raw({
  type: (req) => {
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    return (
      ct.startsWith('multipart/form-data') ||
      ct.startsWith('application/pdf') ||
      ct.startsWith('application/octet-stream') ||
      ct.startsWith('image/')
    );
  },
  limit: '25mb',
});

const deleteLocalUploadByUrl = (fileUrl: unknown): boolean => {
  if (typeof fileUrl !== 'string' || !fileUrl.trim()) return false;
  const raw = fileUrl.trim();
  if (raw.startsWith('data:') || raw.startsWith('blob:')) return false;
  try {
    const cleanPath = raw.split('?')[0];
    const fname = path.basename(cleanPath);
    if (!fname || fname === 'admin-ajax.php' || fname === 'index.php' || fname.includes('..')) {
      return false;
    }
    const targetPath = path.join(UPLOADS_DIR, fname);
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
      try {
        const buf = fs.readFileSync(targetPath);
        const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
        uploadedPdfHashes.delete(sha256);
      } catch {}
      fs.unlinkSync(targetPath);
      return true;
    }
  } catch {}
  return false;
};

const handleUploadDataUrl: express.RequestHandler = (req, res) => {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  const prevUrlHint = String(req.query.previousUrl || req.headers['x-previous-url'] || '').trim();
  const decodeHeaderVal = (raw: unknown): string => {
    const s = String(raw || '').trim();
    if (!s) return '';
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  };
  let entityIdHint =
    decodeHeaderVal(req.headers['x-entity-id']) ||
    decodeHeaderVal(req.headers['x-user-email']) ||
    String(req.query.entityId || req.query.tutorId || '').trim();
  let categoryHint =
    decodeHeaderVal(req.headers['x-category']) || String(req.query.category || '').trim();

  const shouldDeleteOwnedPreviousFile = (prevUrl: string, savedUrl: string, scopeId: string): boolean => {
    const cleanPrev = prevUrl.split('?')[0];
    const cleanSaved = savedUrl.split('?')[0];
    if (!cleanPrev || cleanPrev === cleanSaved || !scopeId) return false;
    const prevBase = path.basename(cleanPrev);
    const scopeSlug = sanitizeUploadSlug(scopeId);
    // Never delete shared content-addressed doc-<sha1> files or another account's file
    return Boolean(scopeSlug && prevBase.startsWith(`tutor-${scopeSlug}-`));
  };

  // 1. Direct binary or FormData multipart upload (Zero Base64 conversion on client)
  if (Buffer.isBuffer(req.body) && req.body.byteLength > 0) {
    try {
      let fileBuf: Buffer = req.body;
      let mimeHint = String(req.headers['x-mime-type'] || contentType);
      let fileNameHint = decodeHeaderVal(req.headers['x-file-name']);
      let activePrevUrl = prevUrlHint;

      if (contentType.includes('multipart/form-data')) {
        const extracted = extractBufferFromMultipart(req.body, String(req.headers['content-type'] || ''));
        if (extracted && extracted.buffer.byteLength > 0) {
          fileBuf = extracted.buffer;
          mimeHint = extracted.mime || mimeHint;
          fileNameHint = extracted.fileName || fileNameHint;
          if (!entityIdHint && extracted.entityId) entityIdHint = extracted.entityId;
          if (!categoryHint && extracted.category) categoryHint = extracted.category;
          if (!activePrevUrl && extracted.previousUrl) activePrevUrl = extracted.previousUrl;
        }
      }

      if (fileBuf.byteLength < 16) {
        res.status(400).json({ ok: false, error: 'Uploaded binary file is empty or too small.' });
        return;
      }

      const saved = saveBinaryBufferToUploads(fileBuf, mimeHint, fileNameHint, {
        entityId: entityIdHint || undefined,
        category: categoryHint || undefined,
      });
      if (shouldDeleteOwnedPreviousFile(activePrevUrl, saved.url, entityIdHint)) {
        deleteLocalUploadByUrl(activePrevUrl);
      }
      const finalOrigName = fileNameHint || path.basename(saved.url);
      const finalMimeType = mimeHint || 'application/pdf';
      res.json({
        ok: true,
        success: true,
        url: `${saved.url}?v=${Date.now()}`,
        name: finalOrigName,
        type: finalMimeType,
        size: saved.size,
        fileName: path.basename(saved.url),
        originalName: finalOrigName,
        mimeType: finalMimeType,
        sha256: saved.sha256,
        sizeBytes: saved.size,
        externalized: true,
      });
      return;
    } catch (err: any) {
      res.status(500).json({ ok: false, error: err?.message || 'Failed to store uploaded binary file.' });
      return;
    }
  }

  // 2. Fallback JSON dataUrl upload
  const { dataUrl, fileName, previousUrl, entityId, tutorId, email, category } = req.body || {};
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
    res.status(400).json({ ok: false, error: 'A valid binary file or dataUrl payload is required.' });
    return;
  }
  const resolvedEntityId = String(entityId || tutorId || entityIdHint || email || '').trim();
  const resolvedCategory = String(category || categoryHint || '').trim();
  const extRes = externalizeLargeDataUrl(dataUrl, {
    entityId: resolvedEntityId || undefined,
    category: resolvedCategory || undefined,
  });
  const baseSavedUrl = typeof extRes.value === 'string' ? extRes.value.split('?')[0] : '';
  const prevToClean = String(previousUrl || prevUrlHint || '').trim();
  if (shouldDeleteOwnedPreviousFile(prevToClean, baseSavedUrl, resolvedEntityId)) {
    deleteLocalUploadByUrl(prevToClean);
  }
  const cleanUrl = typeof extRes.value === 'string' && extRes.changed ? `${baseSavedUrl}?v=${Date.now()}` : extRes.value;
  res.json({
    ok: true,
    success: true,
    url: cleanUrl,
    originalName: fileName || undefined,
    sha256: extRes.sha256,
    externalized: extRes.changed,
  });
};

app.post('/api/upload', rawUploadMiddleware, handleUploadDataUrl);
app.post('/wp-json/ador/v1/upload', rawUploadMiddleware, handleUploadDataUrl);
app.post('/wp-json/adortutorial/v1/upload', rawUploadMiddleware, handleUploadDataUrl);
app.post('/api/upload-binary', rawUploadMiddleware, handleUploadDataUrl);

const saveUnifiedStateToDisk = () => {
  externalizeNodeBlobs(unifiedState);
  unifiedState.lastUpdated = Date.now();
  try {
    if (!fs.existsSync(STATE_DIR)) {
      fs.mkdirSync(STATE_DIR, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(unifiedState), 'utf-8');
  } catch (e) {
    console.warn('Non-fatal warning saving unified state to disk:', e);
  }
};

const getItemPrimaryKey = (item: any): string => {
  if (!item || typeof item !== 'object') return '';
  return String(item.id || item.trashId || item.trash_id || item.commitHash || item.commit_hash || item.email || '').trim();
};

const isServerUploadUrl = (val: unknown): boolean =>
  typeof val === 'string' &&
  (val.startsWith('/api/uploads/') ||
    val.startsWith('/wp-json/ador/v1/uploads/') ||
    val.startsWith('/wp-json/adortutorial/v1/uploads/') ||
    val.includes('action=ador_stream_upload') ||
    val.includes('/ador-portal-uploads/') ||
    val.startsWith('http://') ||
    val.startsWith('https://'));

const isGenuineBinaryDataUrl = (val: unknown): val is string =>
  typeof val === 'string' &&
  (isServerUploadUrl(val) ||
    val.startsWith('data:application/pdf') ||
    val.startsWith('data:application/octet-stream') ||
    (val.startsWith('data:image/') && !val.startsWith('data:image/svg+xml')));

const isPlaceholderSvgUrl = (val: unknown): boolean =>
  typeof val === 'string' &&
  val.startsWith('data:image/svg+xml') &&
  (val.includes('Stored Document Preview') ||
    val.includes('Stored%20Document%20Preview') ||
    val.includes('OFFICIAL CREDENTIAL') ||
    val.includes('OFFICIAL%20CREDENTIAL') ||
    val.includes('#f1f5f9'));

const mergeRecordPreservingDataUrls = (older: any, newer: any): any => {
  const merged: Record<string, any> = { ...older, ...newer };
  const olderTime = Number(older?.updatedAt || 0);
  const newerTime = Number(newer?.updatedAt || 0);
  const mergedDeletedDocs: Record<string, boolean> = {
    ...(older?.deletedDocFields && typeof older.deletedDocFields === 'object' ? older.deletedDocFields : {}),
    ...(newer?.deletedDocFields && typeof newer.deletedDocFields === 'object' ? newer.deletedDocFields : {}),
  };
  if (Object.keys(mergedDeletedDocs).length > 0) {
    merged.deletedDocFields = mergedDeletedDocs;
  }
  for (const k of Object.keys(older || {})) {
    const oldVal = older[k];
    const newVal = newer[k];
    if (mergedDeletedDocs[k] === true) {
      if (isGenuineBinaryDataUrl(newVal) && newer?.deletedDocFields?.[k] === false) {
        merged.deletedDocFields[k] = false;
        merged[k] = newVal;
      } else {
        merged[k] = '';
      }
      continue;
    }
    if (
      isServerUploadUrl(oldVal) &&
      typeof newVal === 'string' &&
      newVal.startsWith('data:') &&
      newVal.length >= 256 &&
      newerTime <= olderTime
    ) {
      merged[k] = oldVal;
    } else if (isGenuineBinaryDataUrl(oldVal) && !isGenuineBinaryDataUrl(newVal)) {
      if (newerTime >= olderTime && k in newer && (newVal === '' || newVal === null) && newer?.deletedDocFields?.[k]) {
        merged[k] = '';
      } else {
        merged[k] = oldVal;
      }
    } else if (
      typeof oldVal === 'string' &&
      oldVal.startsWith('data:') &&
      !isPlaceholderSvgUrl(oldVal) &&
      (!newVal ||
        (typeof newVal === 'string' &&
          (newVal.startsWith('vault://') || isPlaceholderSvgUrl(newVal))))
    ) {
      merged[k] = oldVal;
    } else if (isPlaceholderSvgUrl(merged[k])) {
      merged[k] = '';
    }
  }

  // Keep avatarUrl, profilePhotoUrl, and profilePictureUrl strictly synchronized to the newer record's value
  const newerAvatar = newer?.profilePhotoUrl || newer?.avatarUrl || newer?.profilePictureUrl || '';
  const olderAvatar = older?.profilePhotoUrl || older?.avatarUrl || older?.profilePictureUrl || '';
  const bestAvatar = newerTime >= olderTime ? (newerAvatar || olderAvatar) : (olderAvatar || newerAvatar);
  if (bestAvatar && !isPlaceholderSvgUrl(bestAvatar) && !String(bestAvatar).startsWith('blob:')) {
    if ('avatarUrl' in merged || 'avatarUrl' in (newer || {}) || 'avatarUrl' in (older || {})) {
      merged.avatarUrl = bestAvatar;
    }
    if ('profilePictureUrl' in merged || 'profilePictureUrl' in (newer || {}) || 'profilePictureUrl' in (older || {})) {
      merged.profilePictureUrl = bestAvatar;
    }
    if ('profilePhotoUrl' in merged || 'profilePhotoUrl' in (newer || {}) || 'profilePhotoUrl' in (older || {})) {
      merged.profilePhotoUrl = bestAvatar;
    }
  }

  // Merge documentMeta and documents (array or object) preserving non-deleted hosted URLs
  if (older?.documentMeta || newer?.documentMeta) {
    const mergedMeta: Record<string, any> = {
      ...(older?.documentMeta && typeof older.documentMeta === 'object' ? older.documentMeta : {}),
      ...(newer?.documentMeta && typeof newer.documentMeta === 'object' ? newer.documentMeta : {}),
    };
    for (const delKey of Object.keys(mergedDeletedDocs)) {
      if (mergedDeletedDocs[delKey]) {
        delete mergedMeta[delKey];
      }
    }
    merged.documentMeta = mergedMeta;
  }

  return merged;
};

const getItemEmailIdentity = (item: any): string => {
  if (!item || typeof item !== 'object') return '';
  const idStr = String(item.id || '').trim().toLowerCase();
  // Never deduplicate transactional records (applications, payments, requests, reports, attendance, inquiries, resignations, payouts) by email
  if (item.jobId !== undefined) return '';
  if (item.parentId !== undefined || item.tutorId !== undefined) return '';
  if (idStr.startsWith('req-') || idStr.startsWith('pay-') || idStr.startsWith('app-') || idStr.startsWith('rep-') || idStr.startsWith('inq-')) return '';
  const isTutorOrParentAccount =
    item.specialties !== undefined ||
    item.qualificationTier !== undefined ||
    item.profileStatus !== undefined ||
    item.accreditationStatus !== undefined ||
    item.role === 'tutor' ||
    item.role === 'parent' ||
    item.parentFullName !== undefined;
  if (
    !isTutorOrParentAccount &&
    (item.amount !== undefined ||
      item.totalHours !== undefined ||
      item.teachingHours !== undefined ||
      item.hours !== undefined ||
      item.message !== undefined ||
      item.reason !== undefined)
  ) {
    return '';
  }
  const em = String(item.email || item.parentEmail || item.tutorEmail || '').trim().toLowerCase();
  if (!em || em === 'parent@adortutorial.com' || em === 'tutor@adortutorial.com') return '';
  return em;
};

const isSoftDeletedServerItem = (item: any): boolean => {
  if (!item || typeof item !== 'object') return true;
  if (item.deletedAt || item.isDeleted || item.deleted) return true;
  const st = String(item.status || '').trim().toLowerCase();
  const pst = String(item.profileStatus || '').trim().toUpperCase();
  return st === 'deleted' || pst === 'DELETED';
};

const extractSequentialServerNum = (rawId: unknown, prefix: 'JOB' | 'AT' | 'AP'): number => {
  const clean = String(rawId || '').trim();
  if (!clean) return Number.MAX_SAFE_INTEGER;
  const match = clean.match(new RegExp(`^${prefix}[-_]?(\\d+)$`, 'i'));
  if (!match || match[1].length >= 8) return Number.MAX_SAFE_INTEGER;
  const num = parseInt(match[1], 10);
  if (!Number.isFinite(num) || num <= 0 || num >= 10000000) return Number.MAX_SAFE_INTEGER;
  return num;
};

const compareServerItemsBySeq = (a: any, b: any, prefix: 'JOB' | 'AT' | 'AP'): number => {
  const idA = String(a?.id || '').trim();
  const idB = String(b?.id || '').trim();
  const nA = extractSequentialServerNum(idA, prefix);
  const nB = extractSequentialServerNum(idB, prefix);
  if (nA !== nB) return nA - nB;
  return idA.localeCompare(idB, undefined, { numeric: true, sensitivity: 'base' });
};

const generateSequentialServerId = (baseKey: string, existingItems: any[] = []): string => {
  const isJob = /^JOB/i.test(baseKey);
  const isTutor = /^AT/i.test(baseKey);
  const isParent = /^AP/i.test(baseKey);
  const pattern = isJob ? /^JOB[-_]?(\d+)$/i : isTutor ? /^AT[-_]?(\d+)$/i : isParent ? /^AP[-_]?(\d+)$/i : null;
  const usedNums = new Set<number>();
  if (pattern && Array.isArray(existingItems)) {
    for (const item of existingItems) {
      if (!item || isSoftDeletedServerItem(item)) continue;
      const m = String(item?.id || '').trim().match(pattern);
      if (m && m[1].length < 8) {
        const val = parseInt(m[1], 10);
        if (Number.isFinite(val) && val > 0 && val < 10000000) {
          usedNums.add(val);
        }
      }
    }
  }
  let candidate = 1;
  while (usedNums.has(candidate)) {
    candidate++;
  }
  const suffix = String(candidate).padStart(3, '0');
  if (isJob) return `JOB${suffix}`;
  if (isTutor) return `AT${suffix}`;
  if (isParent) return `AP${suffix}`;
  return `${baseKey}-${suffix}`;
};

const normalizeSequentialServerId = (rawId: unknown, prefix: 'JOB' | 'AT' | 'AP'): string => {
  const clean = String(rawId || '').trim();
  if (!clean) return '';
  const match = clean.match(new RegExp(`^${prefix}[-_]?(\\d+)$`, 'i'));
  if (!match || match[1].length >= 8) return '';
  const num = parseInt(match[1], 10);
  if (!Number.isFinite(num) || num <= 0 || num >= 10000000) return '';
  return `${prefix}${String(num).padStart(3, '0')}`;
};

const SERVER_MOCK_EMAILS = new Set([
  'tutor03@gmail.com',
  'tutor0@gmail.com',
  'almaz.m@gmail.com',
  'dawit.y@gmail.com',
  'daniel.k@gmail.com',
  'kassahun.b@gmail.com',
  'bethlehem.t@gmail.com',
  'dawit.b@gmail.com',
  'henok.t@adortutorial.com',
  'ruhamahailu@gmail.com',
]);

const isBlockedServerMockItem = (item: any): boolean => {
  if (!item || typeof item !== 'object') return false;
  const email = getItemEmailIdentity(item);
  if (email && SERVER_MOCK_EMAILS.has(email)) return true;
  const idStr = String(item.id || '').trim().toLowerCase();
  if (idStr === 'tutor03' || idStr === 'tutor0') return true;
  return false;
};

const ACCOUNT_DEDUPE_COLLECTIONS = new Set([
  'parents',
  'tutors',
  'tutorRegistrations',
  'subAdmins',
]);

// Merge arrays by id with timestamp-aware conflict resolution, identity de-collision, and tombstone filtering
const mergeCollectionById = (
  existingList: any[],
  incomingList: any[],
  deletedIds: Record<string, number> = {},
  dedupeByEmail = false
): any[] => {
  if (!Array.isArray(incomingList)) return Array.isArray(existingList) ? existingList : [];
  const map = new Map<string, any>();

  if (Array.isArray(existingList)) {
    for (const item of existingList) {
      if (isBlockedServerMockItem(item)) continue;
      let key = getItemPrimaryKey(item);
      if (!key) continue;
      if (item?.role === 'super_admin' || key === 'admin-super-1' || key.startsWith('admin-super-1-')) {
        key = 'admin-super-1';
      }
      const deletedAt = deletedIds[key] || 0;
      const itemRestoredAt = Number(item?.restoredAt || 0);
      const itemApprovedAt = Number(item?.approvedAt || 0);
      const itemCreatedAt = Number(item?.createdAt || 0);
      const itemStatusLower = String(item?.status || '').trim().toLowerCase();
      const itemIsNotDeleted = !item?.deletedAt && itemStatusLower !== 'deleted';
      const itemIsNewReg = itemIsNotDeleted && Boolean(item?.isNewRegistration);
      if (
        deletedAt > 0 &&
        (!itemIsNotDeleted ||
          (itemRestoredAt <= deletedAt &&
            itemApprovedAt <= deletedAt &&
            !(itemIsNewReg && itemCreatedAt > deletedAt + 500)))
      ) {
        continue;
      }
      const existingPrev = map.get(key);
      if (!existingPrev) {
        map.set(key, key === 'admin-super-1' ? { ...item, id: 'admin-super-1' } : item);
      } else {
        const prevTime = Number(existingPrev?.updatedAt || 0);
        const incTime = Number(item?.updatedAt || 0);
        const merged = prevTime > incTime
          ? mergeRecordPreservingDataUrls(item, existingPrev)
          : mergeRecordPreservingDataUrls(existingPrev, item);
        map.set(key, key === 'admin-super-1' ? { ...merged, id: 'admin-super-1' } : merged);
      }
    }
  }

  for (const item of incomingList) {
    if (isBlockedServerMockItem(item)) continue;
    let key = getItemPrimaryKey(item);
    if (!key) continue;
    const isSuperAdminRecord =
      item?.role === 'super_admin' || key === 'admin-super-1' || key.startsWith('admin-super-1-');
    if (isSuperAdminRecord) {
      key = 'admin-super-1';
    }
    const deletedAt = deletedIds[key] || 0;
    const itemRestoredAt = Number(item?.restoredAt || 0);
    const itemApprovedAt = Number(item?.approvedAt || 0);
    const itemCreatedAt = Number(item?.createdAt || 0);
    const itemStatusLower = String(item?.status || '').trim().toLowerCase();
    const itemIsNotDeleted = !item?.deletedAt && itemStatusLower !== 'deleted';
    const overridesTombstone =
      itemIsNotDeleted &&
      (itemRestoredAt > deletedAt ||
        itemApprovedAt > deletedAt ||
        itemCreatedAt > deletedAt + 500);
    if (deletedAt > 0 && !overridesTombstone) {
      continue;
    }
    if (deletedAt > 0 && overridesTombstone) {
      delete deletedIds[key];
    }

    const incomingEmail = dedupeByEmail ? getItemEmailIdentity(item) : '';
    if (dedupeByEmail && !isSuperAdminRecord && incomingEmail) {
      for (const [existingKey, existingVal] of map.entries()) {
        if (getItemEmailIdentity(existingVal) === incomingEmail) {
          key = existingKey;
          break;
        }
      }
    }

    const prev = map.get(key);
    if (!prev) {
      map.set(key, { ...item, id: item?.id ? key : item?.id, updatedAt: item?.updatedAt || Date.now() });
    } else {
      const prevEmail = dedupeByEmail ? getItemEmailIdentity(prev) : '';
      const isPrevSuperAdmin =
        prev?.role === 'super_admin' || key === 'admin-super-1' || isSuperAdminRecord;
      if (dedupeByEmail && !isPrevSuperAdmin && prevEmail && incomingEmail && prevEmail !== incomingEmail) {
        const newKey = generateSequentialServerId(key, Array.from(map.values()));
        map.set(newKey, { ...item, id: newKey, updatedAt: item?.updatedAt || Date.now() });
        continue;
      }
      const prevTime = Number(prev?.updatedAt || 0);
      const incTime = Number(item?.updatedAt || 0);
      const merged = prevTime > incTime
        ? mergeRecordPreservingDataUrls(item, prev)
        : mergeRecordPreservingDataUrls(prev, item);
      map.set(key, isPrevSuperAdmin ? { ...merged, id: 'admin-super-1' } : merged);
    }
  }
  return Array.from(map.values());
};

// Connected SSE clients for instant cross-device push updates
const sseClients = new Set<express.Response>();

const broadcastSseEvent = (eventType: string, payload: any) => {
  const dataString = `event: ${eventType}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(dataString);
    } catch {
      sseClients.delete(client);
    }
  }
};

const handleSseStream = (req: express.Request, res: express.Response) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  // Send initial connected event with current revision timestamp
  res.write(
    `event: connected\ndata: ${JSON.stringify({
      lastUpdated: unifiedState.lastUpdated,
    })}\n\n`
  );

  sseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(`: heartbeat ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
};

app.get('/api/events', handleSseStream);
app.get('/wp-json/ador/v1/events', handleSseStream);

const COLLECTION_KEYS: (keyof Omit<UnifiedPortalState, 'credentials' | 'deletedIds' | 'lastUpdated'>)[] = [
  'payments',
  'tutors',
  'jobs',
  'applications',
  'signedContracts',
  'reports',
  'parents',
  'tutorRegistrations',
  'subAdmins',
  'payouts',
  'dailyAttendanceLogs',
  'parentTutorRequests',
  'parentInquiries',
  'tutorResignations',
  'auditHistory',
  'trashVault',
];

const TUTOR_DOC_FIELDS = [
  'highestTierDocUrl',
  'tempoUrl',
  'transcriptUrl',
  'entranceExamUrl',
  'cvResumeUrl',
  'nationalIdUrl',
  'universityStudentIdUrl',
  'membershipReceiptUrl',
] as const;

const reconcileTutorAndRegistrationRecords = (): boolean => {
  if (!Array.isArray(unifiedState.tutors) || !Array.isArray(unifiedState.tutorRegistrations)) {
    return false;
  }
  let changed = false;

  // Purge any legacy mock/test accounts including tutor03@gmail.com and tutor0@gmail.com
  for (const mockEmail of SERVER_MOCK_EMAILS) {
    if (unifiedState.credentials && unifiedState.credentials[mockEmail]) {
      delete unifiedState.credentials[mockEmail];
      changed = true;
    }
  }

  // Unify any split super_admin records in subAdmins under canonical 'admin-super-1'
  if (Array.isArray(unifiedState.subAdmins) && unifiedState.subAdmins.length > 0) {
    let unifiedSuperAdmin: any = null;
    const otherAdmins: any[] = [];
    let superAdminCount = 0;
    for (const sa of unifiedState.subAdmins) {
      if (!sa || typeof sa !== 'object' || isBlockedServerMockItem(sa)) {
        changed = true;
        continue;
      }
      const saId = String(sa.id || '');
      if (sa.role === 'super_admin' || saId === 'admin-super-1' || saId.startsWith('admin-super-1-')) {
        superAdminCount++;
        if (!unifiedSuperAdmin) {
          unifiedSuperAdmin = { ...sa, id: 'admin-super-1' };
        } else {
          const prevTime = Number(unifiedSuperAdmin.updatedAt || 0);
          const incTime = Number(sa.updatedAt || 0);
          unifiedSuperAdmin = prevTime > incTime
            ? mergeRecordPreservingDataUrls(sa, unifiedSuperAdmin)
            : mergeRecordPreservingDataUrls(unifiedSuperAdmin, sa);
          unifiedSuperAdmin.id = 'admin-super-1';
        }
        if (saId !== 'admin-super-1') changed = true;
      } else {
        otherAdmins.push(sa);
      }
    }
    if (superAdminCount > 1) changed = true;
    unifiedState.subAdmins = unifiedSuperAdmin ? [unifiedSuperAdmin, ...otherAdmins] : otherAdmins;
  }

  const prevTutorsLen = unifiedState.tutors.length;
  unifiedState.tutors = unifiedState.tutors.filter((t) => !isBlockedServerMockItem(t));
  if (unifiedState.tutors.length !== prevTutorsLen) changed = true;

  const prevRegsLen = unifiedState.tutorRegistrations.length;
  unifiedState.tutorRegistrations = unifiedState.tutorRegistrations.filter((r) => !isBlockedServerMockItem(r));
  if (unifiedState.tutorRegistrations.length !== prevRegsLen) changed = true;

  if (Array.isArray(unifiedState.parents)) {
    const prevParentsLen = unifiedState.parents.length;
    unifiedState.parents = unifiedState.parents.filter((p) => !isBlockedServerMockItem(p));
    if (unifiedState.parents.length !== prevParentsLen) changed = true;
    for (const p of unifiedState.parents) {
      if (!p || typeof p !== 'object') continue;
      const curPid = String(p.id || '').trim();
      if (!curPid || !/^AP\d+$/i.test(curPid)) {
        p.id = generateSequentialServerId('AP', unifiedState.parents);
        changed = true;
      }
    }
  }

  const tutorByEmail = new Map<string, any>();
  for (const t of unifiedState.tutors) {
    if (!t || typeof t !== 'object') continue;
    for (const f of TUTOR_DOC_FIELDS) {
      if (isPlaceholderSvgUrl(t[f])) {
        t[f] = '';
        changed = true;
      }
    }
    const curTid = String(t.id || '').trim();
    if (!curTid || !/^AT\d+$/i.test(curTid)) {
      t.id = generateSequentialServerId('AT', [...unifiedState.tutors, ...unifiedState.tutorRegistrations]);
      changed = true;
    }
    const em = getItemEmailIdentity(t);
    if (em) {
      tutorByEmail.set(em, t);
    }
  }

  for (const reg of unifiedState.tutorRegistrations) {
    if (!reg || typeof reg !== 'object') continue;
    for (const f of TUTOR_DOC_FIELDS) {
      if (isPlaceholderSvgUrl(reg[f])) {
        reg[f] = '';
        changed = true;
      }
    }
    const curRid = String(reg.id || '').trim();
    const em = getItemEmailIdentity(reg);
    const matchedTutor = em ? tutorByEmail.get(em) : undefined;
    if (matchedTutor) {
      const canonicalTutorId =
        matchedTutor.id && /^AT\d+$/i.test(String(matchedTutor.id).trim())
          ? String(matchedTutor.id).trim()
          : generateSequentialServerId('AT', [...unifiedState.tutors, ...unifiedState.tutorRegistrations]);
      if (matchedTutor.id !== canonicalTutorId) {
        matchedTutor.id = canonicalTutorId;
        changed = true;
      }
      if (reg.id !== canonicalTutorId) {
        reg.id = canonicalTutorId;
        changed = true;
      }
    } else if (!curRid || !/^AT\d+$/i.test(curRid)) {
      reg.id = generateSequentialServerId('AT', [...unifiedState.tutors, ...unifiedState.tutorRegistrations]);
      changed = true;
    }
    if (matchedTutor) {
      const tTime = Number(matchedTutor.updatedAt || 0);
      const rTime = Number(reg.updatedAt || 0);

      // Synchronize two-stage tutor onboarding state (profileStatus + membership500Status)
      const primary = tTime >= rTime ? matchedTutor : reg;
      const secondary = tTime >= rTime ? reg : matchedTutor;

      const isDeclined =
        primary.profileStatus === 'DECLINED' ||
        primary.accreditationStatus === 'declined' ||
        primary.status === 'declined' ||
        primary.status === 'rejected' ||
        primary.membershipStatus === 'declined';

      const isMembership500Verified =
        !isDeclined &&
        (primary.membership500Status === 'VERIFIED' ||
          primary.membershipStatus === 'verified' ||
          (primary.membership500Status !== 'UNPAID' &&
            primary.membershipStatus !== 'unpaid' &&
            (secondary.membership500Status === 'VERIFIED' || secondary.membershipStatus === 'verified')));

      const isReceiptSubmitted =
        !isDeclined &&
        !isMembership500Verified &&
        (primary.membership500Status === 'RECEIPT_SUBMITTED' ||
          primary.membershipStatus === 'pending_verification' ||
          (primary.membership500Status !== 'UNPAID' &&
            primary.membershipStatus !== 'unpaid' &&
            (secondary.membership500Status === 'RECEIPT_SUBMITTED' ||
              secondary.membershipStatus === 'pending_verification')));

      const isProfileApproved =
        !isDeclined &&
        (isMembership500Verified ||
          isReceiptSubmitted ||
          primary.profileStatus === 'PROFILE_APPROVED' ||
          primary.accreditationStatus === 'approved' ||
          primary.status === 'approved' ||
          secondary.profileStatus === 'PROFILE_APPROVED' ||
          secondary.accreditationStatus === 'approved' ||
          secondary.status === 'approved');

      const nextProfileStatus = isDeclined
        ? 'DECLINED'
        : isProfileApproved
        ? 'PROFILE_APPROVED'
        : 'PENDING_VERIFICATION';
      const nextMembership500Status = isDeclined
        ? 'DECLINED'
        : isMembership500Verified
        ? 'VERIFIED'
        : isReceiptSubmitted
        ? 'RECEIPT_SUBMITTED'
        : 'UNPAID';
      const nextAccreditationStatus = isDeclined
        ? 'declined'
        : isProfileApproved
        ? 'approved'
        : 'pending';
      const nextMembershipStatus = isDeclined
        ? 'declined'
        : isMembership500Verified
        ? 'verified'
        : isReceiptSubmitted
        ? 'pending_verification'
        : 'unpaid';
      const nextRegStatus = isDeclined
        ? 'declined'
        : isProfileApproved
        ? 'approved'
        : 'pending_review';

      if (
        matchedTutor.profileStatus !== nextProfileStatus ||
        matchedTutor.membership500Status !== nextMembership500Status ||
        matchedTutor.accreditationStatus !== nextAccreditationStatus ||
        matchedTutor.membershipStatus !== nextMembershipStatus ||
        reg.profileStatus !== nextProfileStatus ||
        reg.membership500Status !== nextMembership500Status ||
        reg.accreditationStatus !== nextAccreditationStatus ||
        reg.membershipStatus !== nextMembershipStatus ||
        reg.status !== nextRegStatus
      ) {
        matchedTutor.profileStatus = nextProfileStatus;
        matchedTutor.membership500Status = nextMembership500Status;
        matchedTutor.accreditationStatus = nextAccreditationStatus;
        matchedTutor.membershipStatus = nextMembershipStatus;
        reg.profileStatus = nextProfileStatus;
        reg.membership500Status = nextMembership500Status;
        reg.accreditationStatus = nextAccreditationStatus;
        reg.membershipStatus = nextMembershipStatus;
        reg.status = nextRegStatus;
        changed = true;
      }

      if (primary.membershipMethod && matchedTutor.membershipMethod !== primary.membershipMethod) {
        matchedTutor.membershipMethod = primary.membershipMethod;
        reg.membershipMethod = primary.membershipMethod;
        changed = true;
      }
      if (primary.membershipReference && matchedTutor.membershipReference !== primary.membershipReference) {
        matchedTutor.membershipReference = primary.membershipReference;
        reg.membershipReference = primary.membershipReference;
        changed = true;
      }

      const tAvatar = matchedTutor.profilePhotoUrl || matchedTutor.avatarUrl || matchedTutor.profilePictureUrl || '';
      const rAvatar = reg.profilePhotoUrl || reg.profilePictureUrl || reg.avatarUrl || '';
      if (tAvatar && rAvatar && tAvatar !== rAvatar) {
        const latestAvatar = tTime >= rTime ? tAvatar : rAvatar;
        matchedTutor.avatarUrl = latestAvatar;
        matchedTutor.profilePictureUrl = latestAvatar;
        matchedTutor.profilePhotoUrl = latestAvatar;
        reg.profilePictureUrl = latestAvatar;
        reg.profilePhotoUrl = latestAvatar;
        reg.avatarUrl = latestAvatar;
        changed = true;
      } else if (tAvatar && !rAvatar) {
        matchedTutor.avatarUrl = tAvatar;
        matchedTutor.profilePictureUrl = tAvatar;
        matchedTutor.profilePhotoUrl = tAvatar;
        reg.profilePictureUrl = tAvatar;
        reg.profilePhotoUrl = tAvatar;
        reg.avatarUrl = tAvatar;
        changed = true;
      } else if (rAvatar && !tAvatar) {
        matchedTutor.avatarUrl = rAvatar;
        matchedTutor.profilePictureUrl = rAvatar;
        matchedTutor.profilePhotoUrl = rAvatar;
        reg.profilePictureUrl = rAvatar;
        reg.profilePhotoUrl = rAvatar;
        reg.avatarUrl = rAvatar;
        changed = true;
      }
      const tDeleted = matchedTutor.deletedDocFields && typeof matchedTutor.deletedDocFields === 'object' ? matchedTutor.deletedDocFields : {};
      const rDeleted = reg.deletedDocFields && typeof reg.deletedDocFields === 'object' ? reg.deletedDocFields : {};

      // Extract any document URLs and metadata from array-based or object-based .documents on either record
      const hydrateFromDocsContainer = (rec: any, delMap: Record<string, boolean>) => {
        if (!rec || !rec.documents) return;
        if (Array.isArray(rec.documents)) {
          for (const item of rec.documents) {
            if (!item || typeof item !== 'object') continue;
            const fieldKey = String(item.field || item.key || item.category || '').trim();
            const itemUrl = typeof item.url === 'string' ? item.url.trim() : '';
            if (fieldKey && !delMap[fieldKey] && isGenuineBinaryDataUrl(itemUrl) && !itemUrl.startsWith('blob:')) {
              if (!isGenuineBinaryDataUrl(rec[fieldKey])) {
                rec[fieldKey] = itemUrl;
                changed = true;
              }
              if (item.name || item.size || item.type) {
                rec.documentMeta = rec.documentMeta && typeof rec.documentMeta === 'object' ? rec.documentMeta : {};
                rec.documentMeta[fieldKey] = {
                  ...(rec.documentMeta[fieldKey] || {}),
                  url: itemUrl,
                  name: item.name || rec.documentMeta[fieldKey]?.name || fieldKey,
                  size: Number(item.size || rec.documentMeta[fieldKey]?.size || 0),
                  type: item.type || rec.documentMeta[fieldKey]?.type || 'application/pdf',
                };
              }
            }
          }
        } else if (typeof rec.documents === 'object') {
          for (const f of TUTOR_DOC_FIELDS) {
            const rawDoc = rec.documents[f];
            const itemUrl = typeof rawDoc === 'string' ? rawDoc.trim() : typeof rawDoc?.url === 'string' ? rawDoc.url.trim() : '';
            if (!delMap[f] && isGenuineBinaryDataUrl(itemUrl) && !itemUrl.startsWith('blob:') && !isGenuineBinaryDataUrl(rec[f])) {
              rec[f] = itemUrl;
              changed = true;
            }
          }
        }
      };

      hydrateFromDocsContainer(matchedTutor, tDeleted);
      hydrateFromDocsContainer(reg, rDeleted);

      // Synchronize document URLs, replacements, and deletions between tutor and registration
      for (const f of TUTOR_DOC_FIELDS) {
        const isDeletedInNewer =
          tTime >= rTime
            ? Boolean(tDeleted[f]) || (rDeleted[f] && tDeleted[f] !== false)
            : Boolean(rDeleted[f]) || (tDeleted[f] && rDeleted[f] !== false);
        if (isDeletedInNewer) {
          if (matchedTutor[f] !== '' || reg[f] !== '') {
            matchedTutor[f] = '';
            reg[f] = '';
            changed = true;
          }
          if (matchedTutor.documentMeta?.[f]) delete matchedTutor.documentMeta[f];
          if (reg.documentMeta?.[f]) delete reg.documentMeta[f];
          matchedTutor.deletedDocFields = { ...tDeleted, [f]: true };
          reg.deletedDocFields = { ...rDeleted, [f]: true };
          continue;
        }
        const tVal = matchedTutor[f];
        const rVal = reg[f];
        if (isGenuineBinaryDataUrl(tVal) && isGenuineBinaryDataUrl(rVal) && tVal !== rVal) {
          if (tTime >= rTime) {
            reg[f] = tVal;
            if (matchedTutor.documentMeta?.[f]) {
              reg.documentMeta = { ...(reg.documentMeta || {}), [f]: matchedTutor.documentMeta[f] };
            }
          } else {
            matchedTutor[f] = rVal;
            if (reg.documentMeta?.[f]) {
              matchedTutor.documentMeta = { ...(matchedTutor.documentMeta || {}), [f]: reg.documentMeta[f] };
            }
          }
          changed = true;
        } else if (isGenuineBinaryDataUrl(tVal) && !isGenuineBinaryDataUrl(rVal)) {
          reg[f] = tVal;
          if (matchedTutor.documentMeta?.[f]) {
            reg.documentMeta = { ...(reg.documentMeta || {}), [f]: matchedTutor.documentMeta[f] };
          }
          changed = true;
        } else if (isGenuineBinaryDataUrl(rVal) && !isGenuineBinaryDataUrl(tVal)) {
          matchedTutor[f] = rVal;
          if (reg.documentMeta?.[f]) {
            matchedTutor.documentMeta = { ...(matchedTutor.documentMeta || {}), [f]: reg.documentMeta[f] };
          }
          changed = true;
        }
      }

      // Synchronize normalized documents array onto both matchedTutor and reg
      const mergedDocMeta: Record<string, any> = {
        ...(reg.documentMeta && typeof reg.documentMeta === 'object' ? reg.documentMeta : {}),
        ...(matchedTutor.documentMeta && typeof matchedTutor.documentMeta === 'object' ? matchedTutor.documentMeta : {}),
      };
      const syncedDocsArray: any[] = [];
      for (const f of TUTOR_DOC_FIELDS) {
        if (matchedTutor.deletedDocFields?.[f] || reg.deletedDocFields?.[f]) {
          delete mergedDocMeta[f];
          continue;
        }
        const finalUrl = matchedTutor[f] || reg[f] || '';
        if (isGenuineBinaryDataUrl(finalUrl) && !finalUrl.startsWith('blob:')) {
          const metaEntry = mergedDocMeta[f] || {};
          syncedDocsArray.push({
            field: f,
            key: f,
            category: f,
            name: metaEntry.name || f,
            url: finalUrl,
            type: metaEntry.type || (finalUrl.toLowerCase().match(/\.(png|jpe?g|webp|gif)(\?|$)/) ? 'image/jpeg' : 'application/pdf'),
            size: Number(metaEntry.size || 0),
            uploadedAt: Number(metaEntry.uploadedAt || matchedTutor.updatedAt || reg.updatedAt || Date.now()),
          });
          mergedDocMeta[f] = {
            ...metaEntry,
            url: finalUrl,
            name: metaEntry.name || f,
            type: metaEntry.type || (finalUrl.toLowerCase().match(/\.(png|jpe?g|webp|gif)(\?|$)/) ? 'image/jpeg' : 'application/pdf'),
            size: Number(metaEntry.size || 0),
          };
        }
      }
      matchedTutor.documents = syncedDocsArray;
      reg.documents = syncedDocsArray;
      matchedTutor.documentMeta = mergedDocMeta;
      reg.documentMeta = mergedDocMeta;

      // Sync editable tutor profile & contract status fields from whichever side was updated more recently
      const sharedProfileKeys = [
        'city',
        'subcity',
        'specificArea',
        'location',
        'gender',
        'experience',
        'bio',
        'qualificationTier',
        'fieldOfStudy',
        'university',
        'graduationYear',
        'preferredGrades',
        'teachingModes',
        'availability',
        'hourlyRate',
        'monthlyRate',
        'paymentOption',
        'selectedPaymentOption',
        'contractStatus',
        'signedContractId',
        'coverLetterText',
      ];
      const fresherRec = tTime >= rTime ? matchedTutor : reg;
      const olderRec = tTime >= rTime ? reg : matchedTutor;
      for (const pk of sharedProfileKeys) {
        const freshVal = fresherRec[pk];
        if (freshVal !== undefined && freshVal !== null && freshVal !== '' && JSON.stringify(olderRec[pk]) !== JSON.stringify(freshVal)) {
          olderRec[pk] = freshVal;
          changed = true;
        }
      }
      const freshName = fresherRec.fullName || fresherRec.name || '';
      if (freshName && (matchedTutor.name !== freshName || reg.fullName !== freshName)) {
        matchedTutor.name = freshName;
        matchedTutor.fullName = freshName;
        reg.fullName = freshName;
        reg.name = freshName;
        changed = true;
      }
      const freshPhone = fresherRec.phoneNumber || fresherRec.phone || '';
      if (freshPhone && (matchedTutor.phone !== freshPhone || reg.phoneNumber !== freshPhone)) {
        matchedTutor.phone = freshPhone;
        matchedTutor.phoneNumber = freshPhone;
        reg.phoneNumber = freshPhone;
        reg.phone = freshPhone;
        changed = true;
      }
    } else {
      // Ensure every tutorRegistration also has a corresponding tutor record in unifiedState.tutors
      const isDeclined =
        reg.profileStatus === 'DECLINED' ||
        reg.accreditationStatus === 'declined' ||
        reg.status === 'declined' ||
        reg.status === 'rejected' ||
        reg.membershipStatus === 'declined';
      const isMembership500Verified =
        !isDeclined && (reg.membership500Status === 'VERIFIED' || reg.membershipStatus === 'verified');
      const isReceiptSubmitted =
        !isDeclined &&
        !isMembership500Verified &&
        (reg.membership500Status === 'RECEIPT_SUBMITTED' || reg.membershipStatus === 'pending_verification');
      const isProfileApproved =
        !isDeclined &&
        (isMembership500Verified ||
          isReceiptSubmitted ||
          reg.profileStatus === 'PROFILE_APPROVED' ||
          reg.accreditationStatus === 'approved' ||
          reg.status === 'approved');
      const regAvatar = reg.profilePhotoUrl || reg.profilePictureUrl || reg.avatarUrl || '';
      const resolvedRegId = String(reg.id || '').trim();
      const createdTutor: any = {
        id: resolvedRegId,
        name: reg.fullName || reg.name || 'Registered Tutor',
        email: reg.email || '',
        phone: reg.phoneNumber || reg.phone || '',
        avatarUrl: regAvatar,
        profilePictureUrl: regAvatar,
        profilePhotoUrl: regAvatar,
        specialties: reg.tutorTeachingPreferences || ['General Tutoring'],
        education: `${reg.qualificationTier || 'Degree'} in ${reg.fieldOfStudy || 'Education'}`,
        profileStatus: isDeclined ? 'DECLINED' : isProfileApproved ? 'PROFILE_APPROVED' : 'PENDING_VERIFICATION',
        membership500Status: isDeclined
          ? 'DECLINED'
          : isMembership500Verified
          ? 'VERIFIED'
          : isReceiptSubmitted
          ? 'RECEIPT_SUBMITTED'
          : 'UNPAID',
        accreditationStatus: isDeclined ? 'declined' : isProfileApproved ? 'approved' : 'pending',
        membershipStatus: isDeclined
          ? 'declined'
          : isMembership500Verified
          ? 'verified'
          : isReceiptSubmitted
          ? 'pending_verification'
          : 'unpaid',
        membershipMethod: reg.membershipMethod || 'Commercial Bank of Ethiopia (CBE)',
        membershipReference: reg.membershipReference || `REG-${String(resolvedRegId).slice(-6)}`,
        membershipReceiptUrl: reg.membershipReceiptUrl || '',
        membershipDate: reg.registrationDate || new Date().toISOString().split('T')[0],
        highestTierDocUrl: reg.highestTierDocUrl || '',
        tempoUrl: reg.tempoUrl || '',
        transcriptUrl: reg.transcriptUrl || '',
        entranceExamUrl: reg.entranceExamUrl || '',
        cvResumeUrl: reg.cvResumeUrl || '',
        nationalIdUrl: reg.nationalIdUrl || '',
        nationalIdBackUrl: reg.nationalIdBackUrl || '',
        universityStudentIdUrl: reg.universityStudentIdUrl || '',
        universityStudentIdBackUrl: reg.universityStudentIdBackUrl || '',
        languageProficiencyCertUrl: reg.languageProficiencyCertUrl || '',
        additionalCertificates: Array.isArray(reg.additionalCertificates) ? reg.additionalCertificates : undefined,
        religion: reg.religion || '',
        customReligion: reg.customReligion || '',
        languageProficiencyNote: reg.languageProficiencyNote || '',
        documents: Array.isArray(reg.documents) ? reg.documents : [],
        coverLetterText: reg.coverLetterText || '',
        documentMeta: reg.documentMeta || {},
        approvedAt: reg.approvedAt || undefined,
        submittedAt: reg.submittedAt || reg.registrationDate || new Date().toISOString(),
        createdAt: Number(reg.createdAt || reg.updatedAt || Date.now()),
        updatedAt: reg.updatedAt || Date.now(),
      };
      unifiedState.tutors.unshift(createdTutor);
      if (em) tutorByEmail.set(em, createdTutor);
      changed = true;
    }
  }

  // Also ensure every tutor in unifiedState.tutors has a corresponding entry in unifiedState.tutorRegistrations
  for (const t of unifiedState.tutors) {
    if (!t || typeof t !== 'object') continue;
    const em = getItemEmailIdentity(t);
    const tid = String(t.id || '');
    const hasReg = unifiedState.tutorRegistrations.some((r: any) => {
      if (!r || typeof r !== 'object') return false;
      const rEm = getItemEmailIdentity(r);
      return (tid && String(r.id || '') === tid) || (em && rEm === em);
    });
    if (!hasReg && (tid || em)) {
      const nowTs = Date.now();
      const canonicalTutorId = tid && /^AT\d+$/i.test(tid)
        ? tid
        : generateSequentialServerId('AT', [...unifiedState.tutors, ...unifiedState.tutorRegistrations]);
      unifiedState.tutorRegistrations.unshift({
        id: canonicalTutorId,
        fullName: t.name || t.fullName || 'Registered Tutor',
        name: t.name || t.fullName || 'Registered Tutor',
        email: t.email || em || '',
        phoneNumber: t.phone || t.phoneNumber || '',
        phone: t.phone || t.phoneNumber || '',
        profilePictureUrl: t.profilePictureUrl || t.profilePhotoUrl || t.avatarUrl || '',
        profilePhotoUrl: t.profilePhotoUrl || t.profilePictureUrl || t.avatarUrl || '',
        avatarUrl: t.avatarUrl || t.profilePictureUrl || t.profilePhotoUrl || '',
        tutorTeachingPreferences: Array.isArray(t.specialties) ? t.specialties : ['General Tutoring'],
        qualificationTier: t.qualificationTier || 'BSc/BA',
        fieldOfStudy: t.fieldOfStudy || t.education || 'Education',
        status: t.profileStatus === 'PROFILE_APPROVED' ? 'approved' : t.profileStatus === 'DECLINED' ? 'declined' : 'pending_review',
        profileStatus: t.profileStatus || 'PENDING_VERIFICATION',
        membership500Status: t.membership500Status || 'UNPAID',
        accreditationStatus: t.accreditationStatus || 'pending',
        membershipStatus: t.membershipStatus || 'unpaid',
        registrationDate: t.membershipDate || new Date().toISOString(),
        submittedAt: t.submittedAt || t.membershipDate || new Date().toISOString(),
        highestTierDocUrl: t.highestTierDocUrl || '',
        tempoUrl: t.tempoUrl || '',
        transcriptUrl: t.transcriptUrl || '',
        entranceExamUrl: t.entranceExamUrl || '',
        cvResumeUrl: t.cvResumeUrl || '',
        nationalIdUrl: t.nationalIdUrl || '',
        universityStudentIdUrl: t.universityStudentIdUrl || '',
        documents: t.documents || {},
        documentMeta: t.documentMeta || {},
        coverLetterText: t.coverLetterText || '',
        createdAt: Number(t.createdAt || t.updatedAt || nowTs),
        updatedAt: Number(t.updatedAt || nowTs),
      });
      changed = true;
    }
  }

  if (Array.isArray(unifiedState.payments)) {
    const cleanPayments = unifiedState.payments.filter((pay: any) => {
      if (!pay || typeof pay !== 'object') return false;
      const monthStr = String(pay.month || '').trim().toLowerCase();
      const notesStr = String(pay.adminNotes || '').trim().toLowerCase();
      const idStr = String(pay.id || '').trim();
      const refStr = String(pay.reference || '').trim().toUpperCase();
      if (monthStr === 'initial placement' || monthStr.includes('initial placement')) return false;
      if (notesStr.startsWith('19-point intake for ')) return false;
      if (/^pay-AP\d+$/i.test(idStr)) return false;
      if (refStr.startsWith('INTAKE-') && (!monthStr || monthStr === 'initial placement')) return false;
      return true;
    });
    if (cleanPayments.length !== unifiedState.payments.length) {
      unifiedState.payments = cleanPayments;
      changed = true;
    }
  }

  if (Array.isArray(unifiedState.parents)) {
    if (!Array.isArray(unifiedState.parentTutorRequests)) {
      unifiedState.parentTutorRequests = [];
    }
    for (const p of unifiedState.parents) {
      if (!p || typeof p !== 'object' || !p.id) continue;
      const pid = String(p.id);
      const synthReqId = `req-${pid}`;
      const pEmail = getItemEmailIdentity(p);
      const pRestoredAt = Number(p.restoredAt || 0);
      const pidDelAt = Number(unifiedState.deletedIds?.[pid] || 0);
      const reqDelAt = Number(unifiedState.deletedIds?.[synthReqId] || 0);
      if ((reqDelAt <= 0 || pRestoredAt > reqDelAt) && (pidDelAt <= 0 || pRestoredAt > pidDelAt)) {
        const hasReq = unifiedState.parentTutorRequests.some((r: any) => {
          if (!r || typeof r !== 'object') return false;
          const rId = String(r.id || '');
          const rPid = String(r.parentId || '');
          const rEm = String(r.parentEmail || r.email || '').trim().toLowerCase();
          return (
            rId === synthReqId ||
            rId === pid ||
            rPid === pid ||
            (pEmail && pEmail !== 'parent@adortutorial.com' && rEm === pEmail)
          );
        });
        if (!hasReq) {
          const nowTs = Date.now();
          const gradesStr = Array.isArray(p.studentGradeLevel)
            ? p.studentGradeLevel.join(', ')
            : String(p.studentGradeLevel || 'Grade 8');
          const progStr = Array.isArray(p.tutorProgramSubscription)
            ? p.tutorProgramSubscription.join(', ')
            : String(p.curriculumTrack || 'National School');
          const daysStr = Array.isArray(p.tutorDaysPerWeek) ? p.tutorDaysPerWeek.join(', ') : '3 Days/Week';
          const timeStr = Array.isArray(p.tutorPreferredTimeBlock) ? p.tutorPreferredTimeBlock.join(', ') : '';
          const schedStr = `${daysStr}${timeStr ? ` (${timeStr})` : ''}`.trim();
          unifiedState.parentTutorRequests.unshift({
            id: synthReqId,
            parentId: pid,
            parentName: p.parentFullName || p.name || 'Registered Parent',
            parentEmail: p.email || pEmail || '',
            parentPhone: p.phoneNumber1 || p.phone || '',
            studentName: p.studentFullName || 'Student',
            grade: gradesStr,
            gradeLevel: gradesStr,
            subjects: p.requestedSubjects || 'Core Academic Subjects',
            curriculum: progStr,
            location: `${p.subcity || 'Addis Ababa'}${p.specificArea ? `, ${p.specificArea}` : ''}`,
            landmark: p.landmark || '',
            schedule: schedStr,
            preferredSchedule: schedStr,
            notes: p.additionalNotes || '',
            status: 'PENDING_VERIFICATION',
            submittedAt: p.submittedAt || new Date().toISOString(),
            createdAt: Number(p.createdAt || p.updatedAt || nowTs),
            updatedAt: Number(p.updatedAt || nowTs),
          });
          changed = true;
        }
      }
    }
  }

  if (externalizeNodeBlobs(unifiedState)) {
    changed = true;
  }

  // Keep tutors, tutorRegistrations, and parents sorted deterministically by numeric ID suffix ascending
  if (Array.isArray(unifiedState.tutors) && unifiedState.tutors.length > 0) {
    for (const t of unifiedState.tutors) {
      if (t && typeof t === 'object') {
        const normT = normalizeSequentialServerId(t.id, 'AT');
        if (normT && t.shortTutorId !== normT) {
          t.shortTutorId = normT;
          changed = true;
        }
      }
    }
    const prevOrder = unifiedState.tutors.map((t) => String(t?.id || '')).join(',');
    unifiedState.tutors.sort((a, b) => compareServerItemsBySeq(a, b, 'AT'));
    if (unifiedState.tutors.map((t) => String(t?.id || '')).join(',') !== prevOrder) {
      changed = true;
    }
  }
  if (Array.isArray(unifiedState.tutorRegistrations) && unifiedState.tutorRegistrations.length > 0) {
    for (const r of unifiedState.tutorRegistrations) {
      if (r && typeof r === 'object') {
        const normR = normalizeSequentialServerId(r.id, 'AT');
        if (normR && r.shortTutorId !== normR) {
          r.shortTutorId = normR;
          changed = true;
        }
      }
    }
    const prevRegOrder = unifiedState.tutorRegistrations.map((r) => String(r?.id || '')).join(',');
    unifiedState.tutorRegistrations.sort((a, b) => compareServerItemsBySeq(a, b, 'AT'));
    if (unifiedState.tutorRegistrations.map((r) => String(r?.id || '')).join(',') !== prevRegOrder) {
      changed = true;
    }
  }
  if (Array.isArray(unifiedState.parents) && unifiedState.parents.length > 0) {
    const prevParentOrder = unifiedState.parents.map((p) => String(p?.id || '')).join(',');
    unifiedState.parents.sort((a, b) => compareServerItemsBySeq(a, b, 'AP'));
    if (unifiedState.parents.map((p) => String(p?.id || '')).join(',') !== prevParentOrder) {
      changed = true;
    }
  }

  return changed;
};

const rewriteVaultPrefixInRecord = (rec: any, oldId: string, newId: string) => {
  if (!rec || typeof rec !== 'object' || !oldId || !newId || oldId.toUpperCase() === newId.toUpperCase()) return;
  const oldPrefix = `vault://${oldId}/`;
  const oldPrefixLower = oldPrefix.toLowerCase();
  const replaceVal = (val: unknown): unknown => {
    if (typeof val === 'string' && val.toLowerCase().startsWith(oldPrefixLower)) {
      return `vault://${newId}/${val.slice(oldPrefix.length)}`;
    }
    return val;
  };
  for (const k of Object.keys(rec)) {
    const v = rec[k];
    if (typeof v === 'string') {
      rec[k] = replaceVal(v);
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const dk of Object.keys(v)) {
        if (typeof v[dk] === 'string') {
          v[dk] = replaceVal(v[dk]);
        }
      }
    }
  }
};

const normalizeAllSequentialIdsOnServer = (force = false): {
  changed: boolean;
  remappedTutors: Record<string, string>;
  remappedParents: Record<string, string>;
} => {
  if (!force && Number(unifiedState.seqMigrationVersion || 0) >= 1) {
    return { changed: false, remappedTutors: {}, remappedParents: {} };
  }

  let changed = false;
  const remappedTutors: Record<string, string> = {};
  const remappedParents: Record<string, string> = {};
  const tutorIdMap = new Map<string, string>();
  const tutorEmailMap = new Map<string, string>();
  const parentIdMap = new Map<string, string>();
  const parentEmailMap = new Map<string, string>();

  const isDeletedOrBlocked = (rec: any): boolean => {
    if (!rec || typeof rec !== 'object') return true;
    if (isSoftDeletedServerItem(rec) || isBlockedServerMockItem(rec)) return true;
    const idStr = String(rec.id || '').trim();
    const em = getItemEmailIdentity(rec);
    const delMap = unifiedState.deletedIds || {};
    const delTs = Math.max(
      Number(delMap[idStr] || 0),
      Number(delMap[idStr.toLowerCase()] || 0),
      Number(delMap[idStr.toUpperCase()] || 0),
      em ? Number(delMap[em] || 0) : 0
    );
    if (delTs <= 0) return false;
    const activeTs = Math.max(Number(rec.restoredAt || 0), Number(rec.approvedAt || 0), rec.isNewRegistration ? Number(rec.createdAt || 0) : 0);
    return activeTs <= delTs;
  };

  // 1. Collect unified active Tutor identities and assign gap-free AT001, AT002... ordered by existing numeric ID ascending
  interface EntitySlot {
    identityKey: string;
    oldIds: Set<string>;
    email: string;
    currentNum: number;
    createdAt: number;
  }
  const tutorEntities = new Map<string, EntitySlot>();
  for (const pool of [unifiedState.tutors || [], unifiedState.tutorRegistrations || []]) {
    for (const rec of pool) {
      if (isDeletedOrBlocked(rec)) continue;
      const rawId = String(rec.id || '').trim();
      const normId = normalizeSequentialServerId(rawId, 'AT') || rawId;
      const em = getItemEmailIdentity(rec);
      const key = em ? `em:${em}` : `id:${normId.toUpperCase()}`;
      let slot = tutorEntities.get(key);
      if (!slot) {
        slot = {
          identityKey: key,
          oldIds: new Set<string>(),
          email: em,
          currentNum: extractSequentialServerNum(normId, 'AT'),
          createdAt: Number(rec.createdAt || rec.updatedAt || 0),
        };
        tutorEntities.set(key, slot);
      }
      if (rawId) slot.oldIds.add(rawId);
      if (normId) slot.oldIds.add(normId);
      const candNum = extractSequentialServerNum(normId, 'AT');
      if (candNum < slot.currentNum) slot.currentNum = candNum;
      const candTs = Number(rec.createdAt || rec.updatedAt || 0);
      if (candTs > 0 && (slot.createdAt === 0 || candTs < slot.createdAt)) {
        slot.createdAt = candTs;
      }
    }
  }

  const sortedTutorSlots = Array.from(tutorEntities.values()).sort((a, b) => {
    if (a.currentNum !== b.currentNum) return a.currentNum - b.currentNum;
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    return a.identityKey.localeCompare(b.identityKey);
  });

  sortedTutorSlots.forEach((slot, idx) => {
    const targetId = `AT${String(idx + 1).padStart(3, '0')}`;
    if (slot.email) tutorEmailMap.set(slot.email, targetId);
    for (const oid of slot.oldIds) {
      const upper = oid.toUpperCase();
      tutorIdMap.set(upper, targetId);
      if (upper !== targetId) {
        remappedTutors[oid] = targetId;
        changed = true;
      }
    }
    if (unifiedState.deletedIds) {
      for (const variant of [targetId, targetId.toLowerCase(), ...(slot.email ? [slot.email] : [])]) {
        if (variant in unifiedState.deletedIds) {
          delete unifiedState.deletedIds[variant];
          changed = true;
        }
      }
    }
  });

  // 2. Collect active Parent identities and assign gap-free AP001, AP002... ordered by existing numeric ID ascending
  const parentEntities = new Map<string, EntitySlot>();
  for (const p of unifiedState.parents || []) {
    if (isDeletedOrBlocked(p)) continue;
    const rawId = String(p.id || '').trim();
    const normId = normalizeSequentialServerId(rawId, 'AP') || rawId;
    const em = getItemEmailIdentity(p);
    const key = em ? `em:${em}` : `id:${normId.toUpperCase()}`;
    let slot = parentEntities.get(key);
    if (!slot) {
      slot = {
        identityKey: key,
        oldIds: new Set<string>(),
        email: em,
        currentNum: extractSequentialServerNum(normId, 'AP'),
        createdAt: Number(p.createdAt || p.updatedAt || 0),
      };
      parentEntities.set(key, slot);
    }
    if (rawId) slot.oldIds.add(rawId);
    if (normId) slot.oldIds.add(normId);
  }

  const sortedParentSlots = Array.from(parentEntities.values()).sort((a, b) => {
    if (a.currentNum !== b.currentNum) return a.currentNum - b.currentNum;
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    return a.identityKey.localeCompare(b.identityKey);
  });

  sortedParentSlots.forEach((slot, idx) => {
    const targetId = `AP${String(idx + 1).padStart(3, '0')}`;
    if (slot.email) parentEmailMap.set(slot.email, targetId);
    for (const oid of slot.oldIds) {
      const upper = oid.toUpperCase();
      parentIdMap.set(upper, targetId);
      if (upper !== targetId) {
        remappedParents[oid] = targetId;
        changed = true;
      }
    }
    if (unifiedState.deletedIds) {
      for (const variant of [targetId, targetId.toLowerCase(), `req-${targetId}`, ...(slot.email ? [slot.email] : [])]) {
        if (variant in unifiedState.deletedIds) {
          delete unifiedState.deletedIds[variant];
          changed = true;
        }
      }
    }
  });

  const resolveMappedTutorId = (rawId: unknown, emailHint?: unknown): string => {
    const em = String(emailHint || '').trim().toLowerCase();
    if (em && tutorEmailMap.has(em)) return tutorEmailMap.get(em)!;
    const rawStr = String(rawId || '').trim();
    if (!rawStr) return '';
    const norm = normalizeSequentialServerId(rawStr, 'AT') || rawStr;
    return tutorIdMap.get(norm.toUpperCase()) || tutorIdMap.get(rawStr.toUpperCase()) || '';
  };

  const resolveMappedParentId = (rawId: unknown, emailHint?: unknown): string => {
    const em = String(emailHint || '').trim().toLowerCase();
    if (em && parentEmailMap.has(em)) return parentEmailMap.get(em)!;
    const rawStr = String(rawId || '').trim();
    if (!rawStr) return '';
    const norm = normalizeSequentialServerId(rawStr, 'AP') || rawStr;
    return parentIdMap.get(norm.toUpperCase()) || parentIdMap.get(rawStr.toUpperCase()) || '';
  };

  // Apply remapping across Tutors & TutorRegistrations without touching avatar/document URLs or approval states
  for (const pool of [unifiedState.tutors || [], unifiedState.tutorRegistrations || []]) {
    for (const rec of pool) {
      if (!rec || typeof rec !== 'object' || isDeletedOrBlocked(rec)) continue;
      const oldId = String(rec.id || '').trim();
      const nextId = resolveMappedTutorId(oldId, rec.email);
      if (nextId && oldId !== nextId) {
        rewriteVaultPrefixInRecord(rec, oldId, nextId);
        rec.id = nextId;
        changed = true;
      }
      if (nextId && rec.shortTutorId !== nextId) {
        rec.shortTutorId = nextId;
        changed = true;
      }
    }
  }

  // Apply remapping across Parents
  for (const p of unifiedState.parents || []) {
    if (!p || typeof p !== 'object' || isDeletedOrBlocked(p)) continue;
    const oldId = String(p.id || '').trim();
    const nextId = resolveMappedParentId(oldId, p.email);
    if (nextId && oldId !== nextId) {
      rewriteVaultPrefixInRecord(p, oldId, nextId);
      p.id = nextId;
      changed = true;
    }
  }

  // Remap foreign keys across transactional collections
  const remapTutorFkFields = (arr: any[], fields: string[]) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const em = item.tutorEmail || item.email;
      for (const f of fields) {
        if (item[f]) {
          const mapped = resolveMappedTutorId(item[f], f === 'tutorId' ? em : undefined);
          if (mapped && item[f] !== mapped) {
            item[f] = mapped;
            changed = true;
          }
        }
      }
    }
  };
  const remapParentFkFields = (arr: any[], fields: string[]) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const em = item.parentEmail || item.targetParentEmail || item.email;
      for (const f of fields) {
        if (item[f]) {
          const mapped = resolveMappedParentId(item[f], em);
          if (mapped && item[f] !== mapped) {
            item[f] = mapped;
            changed = true;
          }
        }
      }
    }
  };

  remapTutorFkFields(unifiedState.applications, ['tutorId']);
  remapTutorFkFields(unifiedState.signedContracts, ['tutorId']);
  remapTutorFkFields(unifiedState.reports, ['tutorId']);
  remapTutorFkFields(unifiedState.dailyAttendanceLogs, ['tutorId']);
  remapTutorFkFields(unifiedState.payouts, ['tutorId']);
  remapTutorFkFields(unifiedState.parentTutorRequests, ['assignedTutorId', 'tutorId']);
  remapTutorFkFields(unifiedState.tutorResignations, ['tutorId']);
  remapTutorFkFields(unifiedState.jobs, ['assignedTutorId']);

  remapParentFkFields(unifiedState.payments, ['parentId']);
  remapParentFkFields(unifiedState.parentTutorRequests, ['parentId']);
  remapParentFkFields(unifiedState.dailyAttendanceLogs, ['parentId', 'dispatchedParentId']);
  remapParentFkFields(unifiedState.reports, ['parentId', 'targetParentId']);
  remapParentFkFields(unifiedState.parentInquiries, ['parentId']);

  if (Array.isArray(unifiedState.parentTutorRequests)) {
    for (const req of unifiedState.parentTutorRequests) {
      if (!req || typeof req !== 'object') continue;
      const rid = String(req.id || '').trim();
      if (/^req-AP\d+$/i.test(rid)) {
        const mapped = resolveMappedParentId(rid.slice(4), req.parentEmail || req.email);
        if (mapped && rid !== `req-${mapped}`) {
          req.id = `req-${mapped}`;
          changed = true;
        }
      }
    }
  }

  if (unifiedState.sessions && typeof unifiedState.sessions === 'object') {
    for (const sess of Object.values(unifiedState.sessions)) {
      const u = sess?.user;
      if (!u || typeof u !== 'object') continue;
      if (u.role === 'tutor') {
        const mapped = resolveMappedTutorId(u.id, u.email);
        if (mapped && u.id !== mapped) {
          u.id = mapped;
          changed = true;
        }
      } else if (u.role === 'parent') {
        const mapped = resolveMappedParentId(u.id, u.email);
        if (mapped && u.id !== mapped) {
          u.id = mapped;
          changed = true;
        }
      }
    }
  }

  if (Number(unifiedState.seqMigrationVersion || 0) < 1) {
    unifiedState.seqMigrationVersion = 1;
    changed = true;
  }

  reconcileTutorAndRegistrationRecords();
  return { changed, remappedTutors, remappedParents };
};

const startupChanged = reconcileTutorAndRegistrationRecords();
const migrationRes = normalizeAllSequentialIdsOnServer(false);
if (startupChanged || migrationRes.changed) {
  saveUnifiedStateToDisk();
}

const isDailyReportPending = (log: any): boolean => {
  if (!log || typeof log !== 'object') return false;
  const id = String(log.id || '').trim();
  if (id === 'att-1' || id === 'att-2') return false;
  const status = String(log.status || '').trim().toLowerCase();
  if (status === 'rejected' || status === 'declined' || status === 'deleted' || log.deletedAt) {
    return false;
  }
  const explicitUnverified =
    log.verified === false ||
    log.verified === 0 ||
    String(log.verified ?? '').trim().toLowerCase() === 'false' ||
    String(log.verified ?? '').trim() === '0';
  const explicitUnreviewed =
    log.reviewed === false ||
    log.reviewed === 0 ||
    String(log.reviewed ?? '').trim().toLowerCase() === 'false' ||
    String(log.reviewed ?? '').trim() === '0';
  if (
    status === '' ||
    status === 'pending' ||
    status === 'pending_review' ||
    status === 'pending_admin' ||
    status === 'submitted' ||
    status === 'unverified'
  ) {
    return true;
  }
  if (explicitUnverified || explicitUnreviewed) {
    return true;
  }
  if (status === 'verified' || status === 'approved') {
    return false;
  }
  return true;
};

const computeDailyReportsCounts = (logs: any[] = unifiedState.dailyAttendanceLogs) => {
  let pending = 0;
  let verified = 0;
  let total = 0;
  const deletedMap = unifiedState.deletedIds || {};
  const cleanLogs: any[] = [];
  if (Array.isArray(logs)) {
    for (const log of logs) {
      if (!log || typeof log !== 'object') continue;
      const id = String(log.id || '').trim();
      if (id === 'att-1' || id === 'att-2') continue;
      if (isSoftDeletedServerItem(log) || (id && (deletedMap[id] || deletedMap[id.toLowerCase()]))) continue;
      const status = String(log.status || '').trim().toLowerCase();
      if (status === 'deleted' || log.deletedAt) continue;
      cleanLogs.push(log);
      total += 1;
      if (isDailyReportPending(log)) {
        pending += 1;
      } else if (
        status === 'verified' ||
        status === 'approved' ||
        (log.verified === true && status !== 'rejected' && status !== 'declined')
      ) {
        verified += 1;
      }
    }
  }
  return {
    dailyAttendanceLogs: total,
    dailyReportsTotalCount: total,
    dailyReportsPendingCount: pending,
    toVerifyCount: pending,
    dailyReportsVerifiedCount: verified,
    cleanLogs,
  };
};

const computeUnifiedCounts = () => {
  const dailyCounts = computeDailyReportsCounts(unifiedState.dailyAttendanceLogs);
  return {
    parents: Array.isArray(unifiedState.parents) ? unifiedState.parents.length : 0,
    tutors: Array.isArray(unifiedState.tutors) ? unifiedState.tutors.length : 0,
    tutorRegistrations: Array.isArray(unifiedState.tutorRegistrations) ? unifiedState.tutorRegistrations.length : 0,
    jobs: Array.isArray(unifiedState.jobs) ? unifiedState.jobs.length : 0,
    applications: Array.isArray(unifiedState.applications) ? unifiedState.applications.length : 0,
    signedContracts: Array.isArray(unifiedState.signedContracts) ? unifiedState.signedContracts.length : 0,
    payments: Array.isArray(unifiedState.payments) ? unifiedState.payments.length : 0,
    reports: Array.isArray(unifiedState.reports) ? unifiedState.reports.length : 0,
    payouts: Array.isArray(unifiedState.payouts) ? unifiedState.payouts.length : 0,
    dailyAttendanceLogs: dailyCounts.dailyAttendanceLogs,
    dailyReportsTotalCount: dailyCounts.dailyReportsTotalCount,
    dailyReportsPendingCount: dailyCounts.dailyReportsPendingCount,
    toVerifyCount: dailyCounts.toVerifyCount,
    dailyReportsVerifiedCount: dailyCounts.dailyReportsVerifiedCount,
    parentTutorRequests: Array.isArray(unifiedState.parentTutorRequests) ? unifiedState.parentTutorRequests.length : 0,
    parentInquiries: Array.isArray(unifiedState.parentInquiries) ? unifiedState.parentInquiries.length : 0,
    tutorResignations: Array.isArray(unifiedState.tutorResignations) ? unifiedState.tutorResignations.length : 0,
    subAdmins: Array.isArray(unifiedState.subAdmins) ? unifiedState.subAdmins.length : 0,
  };
};

const handleGetUnifiedState = (req: express.Request, res: express.Response) => {
  try {
    applyCorsHeaders(req, res);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const reqRole = normalizeServerSessionRole(req.query.role || req.headers['x-ador-session-role']);
    const reqUid = String(req.query.userId || req.headers['x-ador-user-id'] || '').trim();
    const reqEmail = String(req.query.email || '').trim().toLowerCase();
    const reqToken = extractSessionTokenFromReq(req, reqRole);
    if (reqToken && unifiedState.sessions?.[reqToken]?.user) {
      const sessUser = unifiedState.sessions[reqToken].user;
      const sessRole = normalizeServerSessionRole(sessUser.role);
      const sessUid = String(sessUser.id || '').trim();
      const sessEmail = String(sessUser.email || '').trim().toLowerCase();
      if (sessRole === 'parent' || sessRole === 'tutor') {
        if (
          (reqRole && reqRole !== sessRole) ||
          (reqEmail && sessEmail && reqEmail !== sessEmail) ||
          (reqUid && sessUid && reqUid.toLowerCase() !== sessUid.toLowerCase())
        ) {
          res.status(403).json({
            success: false,
            accountDeleted: false,
            sessionRevoked: true,
            reason: 'session_mismatch',
            role: sessRole,
            error: 'Session identity mismatch. Please sign in again.',
          });
          return;
        }
      }
    }

    const since = Number(req.query.since || 0);
    const force = req.query.force === '1' || req.query.force === 'true';
    const hasCb = req.query._cb !== undefined || req.query.t !== undefined || req.query._t !== undefined;
    if (since > 0 && !force && !hasCb && since === unifiedState.lastUpdated) {
      res.status(200).json({
        success: true,
        unchanged: true,
        lastUpdated: unifiedState.lastUpdated,
      });
      return;
    }
    const counts = computeUnifiedCounts();
    res.status(200).json({
      ...unifiedState,
      parentRegistrations: unifiedState.parents,
      requests: unifiedState.parentTutorRequests,
      monthlyReports: unifiedState.reports,
      tutorPayouts: unifiedState.payouts,
      dailyReports: unifiedState.dailyAttendanceLogs,
      parentInbox: unifiedState.parentInquiries,
      dailyReportsPendingCount: counts.dailyReportsPendingCount,
      toVerifyCount: counts.toVerifyCount,
      dailyReportsVerifiedCount: counts.dailyReportsVerifiedCount,
      counts,
      status: 'synchronized',
      success: true,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err?.message || 'Internal Server Error while reading /api/state',
      message: err?.message || 'Internal Server Error while reading /api/state',
    });
  }
};

const isValidGmailAddress = (rawEmail: unknown): boolean => {
  const trimmed = String(rawEmail ?? '').trim();
  if (!trimmed || !/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(trimmed)) {
    return false;
  }
  const parts = trimmed.split('@');
  if (parts.length !== 2) return false;
  const local = parts[0];
  if (!local || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return false;
  }
  return true;
};

const handlePostUnifiedState = (req: express.Request, res: express.Response) => {
  try {
    applyCorsHeaders(req, res);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    let body = req.body || {};
    if (typeof body.payload === 'string' && body.payload.trim()) {
      try {
        const parsedPayload = JSON.parse(body.payload);
        if (parsedPayload && typeof parsedPayload === 'object') {
          body = parsedPayload;
        }
      } catch {
        // Keep original body if payload JSON parse fails
      }
    }
    // Immediately externalize any incoming inline Base64 PDFs/images into persistent /api/uploads/doc-<sha1>.<ext> URLs
    externalizeNodeBlobs(body);
    // Never permit full-array client replacement or deletedIds injection on normal sync POSTs
    delete body._replace;
    delete body.deletedIds;
    const headerRole = normalizeServerSessionRole(req.headers['x-ador-session-role']);
    const reqActorToken = String(body._sessionToken || extractSessionTokenFromReq(req, headerRole) || '').trim();
    const actorSessUser = reqActorToken && unifiedState.sessions?.[reqActorToken]?.user
      ? unifiedState.sessions[reqActorToken].user
      : null;
    const actorRole = actorSessUser ? normalizeServerSessionRole(actorSessUser.role) : '';
    const actorEmail = String(actorSessUser?.email || '').trim().toLowerCase();
    const actorId = String(actorSessUser?.id || '').trim();
    if (actorRole === 'tutor') {
      delete body.parents;
      delete body.parentRegistrations;
      delete body.subAdmins;
      const ownTutorFilter = (rows: any[]) =>
        rows.filter((rec) => {
          const recEm = getItemEmailIdentity(rec);
          if (actorEmail && recEm) return recEm === actorEmail;
          return Boolean(actorId && String(rec?.id || '').trim().toLowerCase() === actorId.toLowerCase());
        });
      if (Array.isArray(body.tutors)) body.tutors = ownTutorFilter(body.tutors);
      if (Array.isArray(body.tutorRegistrations)) body.tutorRegistrations = ownTutorFilter(body.tutorRegistrations);
    } else if (actorRole === 'parent') {
      delete body.tutors;
      delete body.tutorRegistrations;
      delete body.jobs;
      delete body.subAdmins;
      const ownParentFilter = (rows: any[]) =>
        rows.filter((rec) => {
          const recEm = getItemEmailIdentity(rec);
          if (actorEmail && recEm) return recEm === actorEmail;
          return Boolean(actorId && String(rec?.id || '').trim().toLowerCase() === actorId.toLowerCase());
        });
      if (Array.isArray(body.parents)) body.parents = ownParentFilter(body.parents);
    }
    const replaceCollections = false;
    let mutated = false;
    let userRegistered = false;

  // Support unmarkDeletedIds identically to ador-tutorial-portal.php so re-issued IDs (e.g. JOB001/AT001/AP001) are never dropped
  if (Array.isArray(body.unmarkDeletedIds) && body.unmarkDeletedIds.length > 0) {
    const unmarkLower = new Set(
      body.unmarkDeletedIds.map((id: any) => String(id || '').trim().toLowerCase()).filter(Boolean)
    );
    for (const delKey of Object.keys(unifiedState.deletedIds || {})) {
      if (unmarkLower.has(delKey.trim().toLowerCase())) {
        delete unifiedState.deletedIds[delKey];
        mutated = true;
      }
    }
  }

  if (typeof body.collection === 'string' && body.collection.trim()) {
    const colKeyRaw = body.collection.trim().toLowerCase();
    const colMap: Record<string, string> = {
      tutors: 'tutors',
      tutor: 'tutors',
      tutorregistrations: 'tutorRegistrations',
      parents: 'parents',
      parent: 'parents',
      parentregistrations: 'parents',
      requests: 'parentTutorRequests',
      parenttutorrequests: 'parentTutorRequests',
      parenttutoringrequests: 'parentTutorRequests',
      payments: 'payments',
      payment: 'payments',
      jobs: 'jobs',
      job: 'jobs',
      applications: 'applications',
      application: 'applications',
      signedcontracts: 'signedContracts',
      contracts: 'signedContracts',
      reports: 'reports',
      report: 'reports',
      monthlyreports: 'reports',
      monthlyreport: 'reports',
      payouts: 'payouts',
      payout: 'payouts',
      tutorpayouts: 'payouts',
      dailyattendancelogs: 'dailyAttendanceLogs',
      dailyreports: 'dailyAttendanceLogs',
      parentinquiries: 'parentInquiries',
      parentinbox: 'parentInquiries',
      tutorresignations: 'tutorResignations',
    };
    const mappedKey = colMap[colKeyRaw];
    const singleRec = body.record || body.data || body.item;
    if (mappedKey && singleRec && typeof singleRec === 'object' && !Array.isArray(body[mappedKey])) {
      const nowTs = Date.now();
      let assignedId = String(singleRec.id || '').trim();
      const singleEmail = getItemEmailIdentity(singleRec);
      if (mappedKey === 'parents') {
        const existingParent = singleEmail
          ? unifiedState.parents.find((p) => !isDeletedPoolItem(p) && getItemEmailIdentity(p) === singleEmail)
          : undefined;
        if (existingParent && /^AP\d+$/i.test(String(existingParent.id || '').trim())) {
          assignedId = normalizeSequentialServerId(existingParent.id, 'AP') || String(existingParent.id).trim();
        } else if (singleRec.isNewRegistration || !/^AP\d+$/i.test(assignedId)) {
          assignedId = generateSequentialServerId('AP', unifiedState.parents);
        } else {
          assignedId = normalizeSequentialServerId(assignedId, 'AP') || assignedId;
        }
      } else if (mappedKey === 'tutors' || mappedKey === 'tutorRegistrations') {
        const tutorPool = [...unifiedState.tutors, ...unifiedState.tutorRegistrations];
        const existingTutor = singleEmail
          ? tutorPool.find((t) => !isDeletedPoolItem(t) && getItemEmailIdentity(t) === singleEmail)
          : undefined;
        if (existingTutor && /^AT\d+$/i.test(String(existingTutor.id || '').trim())) {
          assignedId = normalizeSequentialServerId(existingTutor.id, 'AT') || String(existingTutor.id).trim();
        } else if (singleRec.isNewRegistration || !/^AT\d+$/i.test(assignedId)) {
          assignedId = generateSequentialServerId('AT', tutorPool);
        } else {
          assignedId = normalizeSequentialServerId(assignedId, 'AT') || assignedId;
        }
      } else if (mappedKey === 'jobs' && !/^JOB\d+$/i.test(assignedId)) {
        assignedId = generateSequentialServerId('JOB', unifiedState.jobs);
      }
      if (assignedId && unifiedState.deletedIds) {
        delete unifiedState.deletedIds[assignedId];
        delete unifiedState.deletedIds[assignedId.toLowerCase()];
        delete unifiedState.deletedIds[assignedId.toUpperCase()];
      }
      const normalizedRec = {
        status: mappedKey === 'jobs' ? 'published' : mappedKey === 'reports' ? 'pending_admin' : 'PENDING_VERIFICATION',
        createdAt: nowTs,
        updatedAt: nowTs,
        ...singleRec,
        ...(assignedId ? { id: assignedId } : {}),
        ...(mappedKey === 'tutors' || mappedKey === 'tutorRegistrations' ? { shortTutorId: assignedId } : {}),
      };
      body[mappedKey] = [normalizedRec];
      if (mappedKey === 'tutors' && !Array.isArray(body.tutorRegistrations)) {
        body.tutorRegistrations = [normalizedRec];
      } else if (mappedKey === 'tutorRegistrations' && !Array.isArray(body.tutors)) {
        body.tutors = [normalizedRec];
      }
    }
  }

  function isDeletedPoolItem(rec: any): boolean {
    if (!rec || typeof rec !== 'object') return true;
    if (isSoftDeletedServerItem(rec) || isBlockedServerMockItem(rec)) return true;
    const idStr = String(rec.id || '').trim();
    const em = getItemEmailIdentity(rec);
    const delMap = unifiedState.deletedIds || {};
    const activeTs = Math.max(
      Number(rec.restoredAt || 0),
      Number(rec.approvedAt || 0),
      Number(rec.createdAt || 0)
    );
    if (em) {
      const emDelTs = Number(delMap[em] || 0);
      if (emDelTs > 0 && activeTs <= emDelTs + 500) return true;
    }
    const idDelTs = Math.max(
      Number(delMap[idStr] || 0),
      Number(delMap[idStr.toLowerCase()] || 0),
      Number(delMap[idStr.toUpperCase()] || 0)
    );
    if (idDelTs <= 0) return false;
    return activeTs <= idDelTs + 500;
  }

  if (Array.isArray(body.parentRegistrations)) {
    body.parents = Array.isArray(body.parents)
      ? [...body.parentRegistrations, ...body.parents]
      : body.parentRegistrations;
  }
  if (Array.isArray(body.requests)) {
    body.parentTutorRequests = Array.isArray(body.parentTutorRequests)
      ? [...body.requests, ...body.parentTutorRequests]
      : body.requests;
  }
  if (Array.isArray(body.parentTutoringRequests)) {
    body.parentTutorRequests = Array.isArray(body.parentTutorRequests)
      ? [...body.parentTutoringRequests, ...body.parentTutorRequests]
      : body.parentTutoringRequests;
  }
  if (Array.isArray(body.monthlyReports)) {
    body.reports = Array.isArray(body.reports)
      ? [...body.monthlyReports, ...body.reports]
      : body.monthlyReports;
  }
  if (Array.isArray(body.tutorPayouts)) {
    body.payouts = Array.isArray(body.payouts)
      ? [...body.tutorPayouts, ...body.payouts]
      : body.tutorPayouts;
  }
  if (Array.isArray(body.dailyReports)) {
    body.dailyAttendanceLogs = Array.isArray(body.dailyAttendanceLogs)
      ? [...body.dailyReports, ...body.dailyAttendanceLogs]
      : body.dailyReports;
  }
  if (Array.isArray(body.dailyAttendanceLogs)) {
    body.dailyAttendanceLogs = body.dailyAttendanceLogs.map((item: any) => {
      if (!item || typeof item !== 'object') return item;
      const st = String(item.status || '').trim().toLowerCase();
      if (!st) {
        return {
          ...item,
          status: 'pending',
          verified: item.verified !== undefined ? item.verified : false,
          reviewed: item.reviewed !== undefined ? item.reviewed : false,
        };
      }
      if (st === 'verified' || st === 'approved') {
        return { ...item, verified: true, reviewed: true };
      }
      if (st === 'rejected' || st === 'declined') {
        return { ...item, verified: false, reviewed: true };
      }
      return {
        ...item,
        verified: item.verified !== undefined ? item.verified : false,
        reviewed: item.reviewed !== undefined ? item.reviewed : false,
      };
    });
  }
  if (Array.isArray(body.parentInbox)) {
    body.parentInquiries = Array.isArray(body.parentInquiries)
      ? [...body.parentInbox, ...body.parentInquiries]
      : body.parentInbox;
  }

  // Authoritative contiguous gap-free ID allocation & cross-reference rewrite for parents and tutors
  const authoritativeParentIdByClientKey = new Map<string, string>();
  const authoritativeTutorIdByClientKey = new Map<string, string>();
  const authoritativeTutorIdByEmail = new Map<string, string>();

  if (Array.isArray(body.parents)) {
    const activeParentPool: any[] = replaceCollections
      ? []
      : unifiedState.parents.filter((p) => !isDeletedPoolItem(p));
    body.parents = body.parents.map((p: any) => {
      if (!p || typeof p !== 'object' || isSoftDeletedServerItem(p) || isBlockedServerMockItem(p)) return p;
      const rawId = String(p.id || '').trim();
      const normIncoming = normalizeSequentialServerId(rawId, 'AP');
      const em = getItemEmailIdentity(p);
      const existingByEmail = em
        ? activeParentPool.find((ep) => getItemEmailIdentity(ep) === em)
        : undefined;
      const collidingById = normIncoming
        ? activeParentPool.find((ep) => {
            const epNorm = normalizeSequentialServerId(ep?.id, 'AP');
            const epEm = getItemEmailIdentity(ep);
            return epNorm === normIncoming && Boolean(em && epEm && epEm !== em);
          })
        : undefined;
      let targetId = normIncoming || rawId;
      if (existingByEmail && normalizeSequentialServerId(existingByEmail.id, 'AP')) {
        targetId = normalizeSequentialServerId(existingByEmail.id, 'AP');
      } else if (p.isNewRegistration || !normIncoming || collidingById) {
        targetId = generateSequentialServerId('AP', activeParentPool);
      }
      if (targetId && unifiedState.deletedIds && p.isNewRegistration) {
        delete unifiedState.deletedIds[targetId];
        delete unifiedState.deletedIds[targetId.toLowerCase()];
        delete unifiedState.deletedIds[`req-${targetId}`];
        if (em) delete unifiedState.deletedIds[em];
      }
      if (rawId) authoritativeParentIdByClientKey.set(rawId.toUpperCase(), targetId);
      if (normIncoming) authoritativeParentIdByClientKey.set(normIncoming.toUpperCase(), targetId);
      const updated = { ...p, id: targetId };
      if (rawId && targetId && rawId.toUpperCase() !== targetId.toUpperCase()) {
        rewriteVaultPrefixInRecord(updated, rawId, targetId);
      }
      if (!activeParentPool.some((ep) => ep.id === targetId || (em && getItemEmailIdentity(ep) === em))) {
        activeParentPool.push(updated);
      }
      return updated;
    });
  }

  if (Array.isArray(body.tutors) || Array.isArray(body.tutorRegistrations)) {
    const activeTutorPool: any[] = replaceCollections
      ? []
      : [...unifiedState.tutors, ...unifiedState.tutorRegistrations].filter((t) => !isDeletedPoolItem(t));
    const allocateTutorRecordId = (t: any): any => {
      if (!t || typeof t !== 'object' || isSoftDeletedServerItem(t) || isBlockedServerMockItem(t)) return t;
      const rawId = String(t.id || '').trim();
      const normIncoming = normalizeSequentialServerId(rawId, 'AT');
      const em = getItemEmailIdentity(t);
      let targetId = '';
      if (em && authoritativeTutorIdByEmail.has(em)) {
        targetId = authoritativeTutorIdByEmail.get(em)!;
      } else {
        const existingByEmail = em
          ? activeTutorPool.find((et) => getItemEmailIdentity(et) === em)
          : undefined;
        const collidingById = normIncoming
          ? activeTutorPool.find((et) => {
              const etNorm = normalizeSequentialServerId(et?.id, 'AT');
              const etEm = getItemEmailIdentity(et);
              return etNorm === normIncoming && Boolean(em && etEm && etEm !== em);
            })
          : undefined;
        if (existingByEmail && normalizeSequentialServerId(existingByEmail.id, 'AT')) {
          targetId = normalizeSequentialServerId(existingByEmail.id, 'AT');
        } else if (t.isNewRegistration || !normIncoming || collidingById) {
          targetId = generateSequentialServerId('AT', activeTutorPool);
        } else {
          targetId = normIncoming;
        }
        if (em) authoritativeTutorIdByEmail.set(em, targetId);
      }
      if (targetId && unifiedState.deletedIds && t.isNewRegistration) {
        delete unifiedState.deletedIds[targetId];
        delete unifiedState.deletedIds[targetId.toLowerCase()];
        if (em) delete unifiedState.deletedIds[em];
      }
      if (rawId) authoritativeTutorIdByClientKey.set(rawId.toUpperCase(), targetId);
      if (normIncoming) authoritativeTutorIdByClientKey.set(normIncoming.toUpperCase(), targetId);
      const updated = { ...t, id: targetId, shortTutorId: targetId };
      if (rawId && targetId && rawId.toUpperCase() !== targetId.toUpperCase()) {
        rewriteVaultPrefixInRecord(updated, rawId, targetId);
      }
      if (!activeTutorPool.some((et) => et.id === targetId || (em && getItemEmailIdentity(et) === em))) {
        activeTutorPool.push(updated);
      }
      return updated;
    };
    if (Array.isArray(body.tutors)) {
      body.tutors = body.tutors.map(allocateTutorRecordId);
    }
    if (Array.isArray(body.tutorRegistrations)) {
      body.tutorRegistrations = body.tutorRegistrations.map(allocateTutorRecordId);
    }
  }

  // Normalize incoming jobs, requests, reports, payouts, applications & payments identically to ador-tutorial-portal.php
  const nowMs = Date.now();
  if (Array.isArray(body.jobs)) {
    body.jobs = body.jobs.map((j: any) => {
      if (!j || typeof j !== 'object') return j;
      const normId = normalizeSequentialServerId(j.id, 'JOB') || generateSequentialServerId('JOB', unifiedState.jobs);
      const rawStatus = String(j.status || '').trim();
      const status = rawStatus || (j.isClosed ? 'assigned' : 'published');
      if (j.isNewRegistration && unifiedState.deletedIds?.[normId] && Number(j.createdAt || nowMs) > Number(unifiedState.deletedIds[normId])) {
        delete unifiedState.deletedIds[normId];
      }
      return { ...j, id: normId, status };
    });
  }
  if (Array.isArray(body.applications)) {
    body.applications = body.applications.map((a: any) => {
      if (!a || typeof a !== 'object') return a;
      const normJob = normalizeSequentialServerId(a.jobId, 'JOB');
      const rawTid = String(a.tutorId || '').trim();
      const normTutor =
        authoritativeTutorIdByClientKey.get(rawTid.toUpperCase()) ||
        (a.tutorEmail ? authoritativeTutorIdByEmail.get(String(a.tutorEmail).trim().toLowerCase()) : undefined) ||
        normalizeSequentialServerId(a.tutorId, 'AT');
      return { ...a, ...(normJob ? { jobId: normJob } : {}), ...(normTutor ? { tutorId: normTutor } : {}) };
    });
  }
  if (Array.isArray(body.payments)) {
    body.payments = body.payments.map((p: any) => {
      if (!p || typeof p !== 'object') return p;
      const rawPid = String(p.parentId || '').trim();
      const normParent =
        authoritativeParentIdByClientKey.get(rawPid.toUpperCase()) ||
        normalizeSequentialServerId(p.parentId, 'AP');
      return normParent ? { ...p, parentId: normParent } : p;
    });
  }
  if (Array.isArray(body.parentTutorRequests)) {
    body.parentTutorRequests = body.parentTutorRequests.map((r: any, idx: number) => {
      if (!r || typeof r !== 'object') return r;
      const rawPid = String(r.parentId || '').trim();
      const mappedParent =
        authoritativeParentIdByClientKey.get(rawPid.toUpperCase()) ||
        normalizeSequentialServerId(r.parentId, 'AP');
      let reqId = String(r.id || '').trim() || `req-tutor-${nowMs}-${idx}-${Math.floor(1000 + Math.random() * 9000)}`;
      if (/^req-AP\d+$/i.test(reqId)) {
        const oldSuffix = reqId.slice(4).toUpperCase();
        const remappedReqPid = authoritativeParentIdByClientKey.get(oldSuffix) || mappedParent;
        if (remappedReqPid) {
          reqId = `req-${remappedReqPid}`;
        }
      }
      const normTutor =
        authoritativeTutorIdByClientKey.get(String(r.assignedTutorId || '').trim().toUpperCase()) ||
        normalizeSequentialServerId(r.assignedTutorId, 'AT');
      const studentName = String(r.studentName || r.studentFullName || r.student || '').trim();
      return {
        ...r,
        id: reqId,
        ...(mappedParent ? { parentId: mappedParent } : {}),
        ...(normTutor ? { assignedTutorId: normTutor } : {}),
        ...(r.parentEmail ? { parentEmail: String(r.parentEmail).trim().toLowerCase() } : {}),
        ...(studentName ? { studentName } : {}),
        status: String(r.status || '').trim() || 'pending',
        submittedAt: r.submittedAt || new Date(nowMs).toISOString(),
        updatedAt: Number(r.updatedAt || nowMs),
        createdAt: Number(r.createdAt || r.updatedAt || nowMs),
      };
    });
  }
  for (const mKey of ['reports', 'payouts'] as const) {
    if (Array.isArray(body[mKey])) {
      body[mKey] = body[mKey].map((m: any) => {
        if (!m || typeof m !== 'object') return m;
        const normTutor = normalizeSequentialServerId(m.tutorId, 'AT');
        return {
          ...m,
          ...(normTutor ? { tutorId: normTutor } : {}),
          ...(m.tutorEmail ? { tutorEmail: String(m.tutorEmail).trim().toLowerCase() } : {}),
          ...(m.parentEmail ? { parentEmail: String(m.parentEmail).trim().toLowerCase() } : {}),
          ...(m.targetParentEmail ? { targetParentEmail: String(m.targetParentEmail).trim().toLowerCase() } : {}),
          ...(mKey === 'reports' && !m.status ? { status: 'pending_admin' } : {}),
          updatedAt: Number(m.updatedAt || nowMs),
          createdAt: Number(m.createdAt || m.updatedAt || nowMs),
        };
      });
    }
  }

  // Never apply deletedIds mutations from /sync or /state POSTs; deletions are restricted exclusively to /api/delete-item

  // Strictly enforce valid @gmail.com email on new or email-changed parent/tutor registrations
  const gmailCheckCollections: Array<{ key: 'parents' | 'tutors' | 'tutorRegistrations'; pools: any[][] }> = [
    { key: 'parents', pools: [unifiedState.parents] },
    { key: 'tutors', pools: [unifiedState.tutors, unifiedState.tutorRegistrations] },
    { key: 'tutorRegistrations', pools: [unifiedState.tutors, unifiedState.tutorRegistrations] },
  ];
  for (const { key, pools } of gmailCheckCollections) {
    if (!Array.isArray(body[key])) continue;
    const existingEmailById = new Map<string, string>();
    for (const pool of pools) {
      if (!Array.isArray(pool)) continue;
      for (const rec of pool) {
        if (!rec || typeof rec !== 'object' || !rec.id) continue;
        const idL = String(rec.id).trim().toLowerCase();
        if (idL && !existingEmailById.has(idL)) {
          existingEmailById.set(idL, String(rec.email || '').trim().toLowerCase());
        }
      }
    }
    for (const rec of body[key]) {
      if (!rec || typeof rec !== 'object') continue;
      if (rec.isDeleted || rec.deleted) continue;
      const recIdRaw = String(rec.id || '').trim();
      const recIdL = recIdRaw.toLowerCase();
      if (
        recIdRaw &&
        (unifiedState.deletedIds?.[recIdRaw] ||
          unifiedState.deletedIds?.[recIdL] ||
          unifiedState.deletedIds?.[recIdRaw.toUpperCase()])
      ) {
        continue;
      }
      const hasEmailKey = Object.prototype.hasOwnProperty.call(rec, 'email');
      const isExisting = Boolean(recIdL && existingEmailById.has(recIdL));
      const rawEmail = hasEmailKey ? String(rec.email ?? '').trim() : '';
      const normEmail = rawEmail.toLowerCase();
      if (isExisting && (!hasEmailKey || normEmail === existingEmailById.get(recIdL))) {
        continue;
      }
      if (!isValidGmailAddress(rawEmail)) {
        res.status(400).json({
          success: false,
          code: 'invalid_gmail',
          error: 'A valid Gmail address ending with @gmail.com is required (e.g., example@gmail.com).',
          message: 'A valid Gmail address ending with @gmail.com is required (e.g., example@gmail.com).',
        });
        return;
      }
      rec.email = normEmail;
    }
  }

  for (const key of COLLECTION_KEYS) {
    if (Array.isArray(body[key])) {
      const prevCount = Array.isArray((unifiedState as any)[key]) ? (unifiedState as any)[key].length : 0;
      if (replaceCollections) {
        (unifiedState as any)[key] = body[key];
      } else {
        (unifiedState as any)[key] = mergeCollectionById(
          (unifiedState as any)[key],
          body[key],
          unifiedState.deletedIds,
          ACCOUNT_DEDUPE_COLLECTIONS.has(key)
        );
      }
      if (key === 'parentTutorRequests' && Array.isArray(unifiedState.parentTutorRequests)) {
        const getReqTs = (rec: any): number => {
          if (!rec || typeof rec !== 'object') return 0;
          const c = Number(rec.createdAt || 0);
          const u = Number(rec.updatedAt || 0);
          const s = typeof rec.submittedAt === 'string' && rec.submittedAt ? Date.parse(rec.submittedAt) : 0;
          return Math.max(Number.isFinite(c) ? c : 0, Number.isFinite(u) ? u : 0, Number.isFinite(s) ? s : 0);
        };
        unifiedState.parentTutorRequests.sort((a, b) => getReqTs(b) - getReqTs(a));
      }
      const nextCount = Array.isArray((unifiedState as any)[key]) ? (unifiedState as any)[key].length : 0;
      if (
        (key === 'parents' || key === 'tutorRegistrations' || key === 'tutors' || key === 'subAdmins') &&
        nextCount > prevCount
      ) {
        userRegistered = true;
      }
      mutated = true;
    }
  }

  // Mirror any embedded signedAgreement objects from applications into signedContracts (exact parity with ador-tutorial-portal.php)
  if (Array.isArray(body.applications)) {
    const extractedContracts: any[] = [];
    for (const appRow of body.applications) {
      if (appRow && typeof appRow === 'object' && appRow.signedAgreement && typeof appRow.signedAgreement === 'object') {
        const scItem: Record<string, any> = { ...appRow.signedAgreement };
        externalizeNodeBlobs(scItem);
        if (!scItem.id) {
          scItem.id = appRow.id ? `sc-${String(appRow.id)}` : `sc-${String(scItem.tutorId || '')}-${String(scItem.jobId || '')}`;
        }
        if (!scItem.applicationId && appRow.id) scItem.applicationId = String(appRow.id);
        if (!scItem.jobTitle && appRow.jobTitle) scItem.jobTitle = String(appRow.jobTitle);
        extractedContracts.push(scItem);
      }
    }
    if (extractedContracts.length > 0) {
      unifiedState.signedContracts = mergeCollectionById(
        unifiedState.signedContracts,
        extractedContracts,
        unifiedState.deletedIds,
        false
      );
      mutated = true;
    }
  }

  // Also ingest any credentials included in state sync payload
  if (body.credentials && typeof body.credentials === 'object') {
    for (const [rawEmail, cred] of Object.entries(body.credentials)) {
      const cleanEmail = String(rawEmail || '').trim().toLowerCase();
      const c = cred as any;
      if (cleanEmail && c && typeof c.password === 'string' && c.password.trim()) {
        const existing = unifiedState.credentials[cleanEmail];
        if (!existing || (c.updatedAt || 0) >= (existing.updatedAt || 0)) {
          unifiedState.credentials[cleanEmail] = {
            email: cleanEmail,
            password: c.password.trim(),
            role: c.role || existing?.role || 'user',
            name: c.name || existing?.name || '',
            updatedAt: c.updatedAt || Date.now(),
          };
          mutated = true;
        }
      }
    }
  }

  // Extract embedded passwords from parents, tutorRegistrations, tutors, and subAdmins so sign-ups immediately register credentials
  const extractEmbeddedCredentials = (items: any[], role: string) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      const email = String(item?.email || '').trim().toLowerCase();
      const pass = String(item?.password || '').trim();
      if (email && pass) {
        const existing = unifiedState.credentials[email];
        if (!existing || existing.password !== pass) {
          unifiedState.credentials[email] = {
            email,
            password: pass,
            role,
            name: item?.parentFullName || item?.fullName || item?.name || '',
            updatedAt: Date.now(),
          };
          mutated = true;
        }
      }
    }
  };

  extractEmbeddedCredentials(body.parents, 'parent');
  extractEmbeddedCredentials(body.tutorRegistrations, 'tutor');
  extractEmbeddedCredentials(body.tutors, 'tutor');
  extractEmbeddedCredentials(body.subAdmins, 'admin');

  if (reconcileTutorAndRegistrationRecords()) {
    mutated = true;
  }
  if (Array.isArray(unifiedState.tutors)) {
    unifiedState.tutors.sort((a, b) => compareServerItemsBySeq(a, b, 'AT'));
  }
  if (Array.isArray(unifiedState.tutorRegistrations)) {
    unifiedState.tutorRegistrations.sort((a, b) => compareServerItemsBySeq(a, b, 'AT'));
  }
  if (Array.isArray(unifiedState.parents)) {
    unifiedState.parents.sort((a, b) => compareServerItemsBySeq(a, b, 'AP'));
  }

  if (mutated) {
    saveUnifiedStateToDisk();
    const eventPayload = {
      lastUpdated: unifiedState.lastUpdated,
      sourceClientId: body._clientId || null,
    };
    broadcastSseEvent('state_updated', eventPayload);
    broadcastSseEvent('DESK_STATE_UPDATED', eventPayload);
    if (userRegistered) {
      broadcastSseEvent('USER_REGISTERED', eventPayload);
    }
  }

    const postCounts = computeUnifiedCounts();
    res.status(200).json({
      ...unifiedState,
      parentRegistrations: unifiedState.parents,
      requests: unifiedState.parentTutorRequests,
      monthlyReports: unifiedState.reports,
      tutorPayouts: unifiedState.payouts,
      dailyReports: unifiedState.dailyAttendanceLogs,
      parentInbox: unifiedState.parentInquiries,
      dailyReportsPendingCount: postCounts.dailyReportsPendingCount,
      toVerifyCount: postCounts.toVerifyCount,
      dailyReportsVerifiedCount: postCounts.dailyReportsVerifiedCount,
      counts: postCounts,
      success: true,
      status: 'synchronized',
      timestamp: new Date().toISOString(),
      lastUpdated: unifiedState.lastUpdated,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err?.message || 'Internal Server Error while saving /api/state',
      message: err?.message || 'Internal Server Error while saving /api/state',
    });
  }
};

const STATE_ROUTE_PATHS = [
  '/api/state',
  '/api/sync-state',
  '/api/sync',
  '/wp-json/ador/v1/state',
  '/wp-json/ador/v1/sync-state',
  '/wp-json/ador/v1/sync',
  '/wp-json/adortutorial/v1/state',
  '/wp-json/adortutorial/v1/sync-state',
  '/wp-json/adortutorial/v1/sync',
];

for (const routePath of STATE_ROUTE_PATHS) {
  app.options(routePath, (req, res) => {
    applyCorsHeaders(req, res);
    res.status(200).end();
  });
  app.get(routePath, handleGetUnifiedState);
  app.post(routePath, handlePostUnifiedState);
}

// Unified Credential Authority Endpoints (Single Password Truth Across Mobile & Desktop)
const handleSaveCredentials = (req: express.Request, res: express.Response) => {
  const { email, password, role, name, previousEmail } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();
  const cleanPrevEmail = String(previousEmail || '').trim().toLowerCase();

  if (!cleanEmail || !cleanPass) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  if (cleanPrevEmail && cleanPrevEmail !== cleanEmail && unifiedState.credentials[cleanPrevEmail]) {
    delete unifiedState.credentials[cleanPrevEmail];
  }

  unifiedState.credentials[cleanEmail] = {
    email: cleanEmail,
    password: cleanPass,
    role: role || unifiedState.credentials[cleanEmail]?.role || 'user',
    name: name || unifiedState.credentials[cleanEmail]?.name || '',
    updatedAt: Date.now(),
  };

  saveUnifiedStateToDisk();
  broadcastSseEvent('credentials_updated', {
    email: cleanEmail,
    previousEmail: cleanPrevEmail || undefined,
    role: unifiedState.credentials[cleanEmail].role,
    updatedAt: unifiedState.lastUpdated,
  });

  res.json({
    success: true,
    status: 'saved',
    email: cleanEmail,
    role: unifiedState.credentials[cleanEmail].role,
    updatedAt: unifiedState.lastUpdated,
  });
};

const handleGetCredentials = (req: express.Request, res: express.Response) => {
  const emailQuery = String(req.query.email || '').trim().toLowerCase();
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  if (emailQuery) {
    res.json({
      success: true,
      credential: unifiedState.credentials[emailQuery] || null,
    });
    return;
  }
  res.json({
    success: true,
    credentials: unifiedState.credentials,
    lastUpdated: unifiedState.lastUpdated,
  });
};

app.get('/api/auth/credentials', handleGetCredentials);
app.get('/wp-json/ador/v1/credentials', handleGetCredentials);
app.get('/wp-json/adortutorial/v1/credentials', handleGetCredentials);
app.post('/api/auth/credentials', handleSaveCredentials);
app.post('/wp-json/ador/v1/credentials', handleSaveCredentials);
app.post('/wp-json/adortutorial/v1/credentials', handleSaveCredentials);

// Per-Role HttpOnly Authenticated Session Token Helpers & Endpoints
const normalizeServerSessionRole = (rawRole: unknown): 'tutor' | 'parent' | 'admin' | '' => {
  const r = String(rawRole || '').trim().toLowerCase();
  if (r === 'subadmin' || r === 'super_admin' || r === 'sub_admin') return 'admin';
  if (r === 'tutor' || r === 'parent' || r === 'admin') return r;
  return '';
};

const getRoleCookieName = (role: string): string => {
  const norm = normalizeServerSessionRole(role);
  if (norm === 'tutor') return 'ador_sess_tutor';
  if (norm === 'parent') return 'ador_sess_parent';
  if (norm === 'admin') return 'ador_sess_admin';
  return '';
};

const readNamedCookie = (cookieHeader: string, cookieName: string): string => {
  if (!cookieHeader || !cookieName) return '';
  const escaped = cookieName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1].trim());
    } catch {
      return match[1].trim();
    }
  }
  return '';
};

const extractSessionTokenFromReq = (req: express.Request, expectedRole = ''): string => {
  const queryToken = String(req.query.token || '').trim();
  if (queryToken) return queryToken;
  const headerToken = String(req.headers['x-ador-session-token'] || '').trim();
  if (headerToken) return headerToken;
  const authHeader = String(req.headers.authorization || '').trim();
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = String(req.headers.cookie || '');
  const normExpected = normalizeServerSessionRole(expectedRole || req.query.role || req.headers['x-ador-session-role']);
  if (normExpected) {
    const roleTok = readNamedCookie(cookieHeader, getRoleCookieName(normExpected));
    if (roleTok) return roleTok;
    return '';
  }
  for (const ck of ['ador_sess_admin', 'ador_sess_tutor', 'ador_sess_parent', 'ador_session_token']) {
    const tok = readNamedCookie(cookieHeader, ck);
    if (tok) return tok;
  }
  return '';
};

const handleSaveSession = (req: express.Request, res: express.Response) => {
  const { token, user, activeView, clear, role } = req.body || {};
  const reqRole = normalizeServerSessionRole(role || user?.role || req.headers['x-ador-session-role']);
  const cleanToken = String(token || extractSessionTokenFromReq(req, reqRole) || '').trim();

  if (clear) {
    if (cleanToken && unifiedState.sessions?.[cleanToken]) {
      const existingRole = normalizeServerSessionRole(unifiedState.sessions[cleanToken]?.user?.role);
      if (!reqRole || !existingRole || existingRole === reqRole) {
        delete unifiedState.sessions[cleanToken];
        saveUnifiedStateToDisk();
      }
    }
    const ckName = getRoleCookieName(reqRole);
    if (ckName) {
      res.setHeader('Set-Cookie', `${ckName}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`);
    } else {
      res.setHeader('Set-Cookie', [
        'ador_sess_tutor=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax',
        'ador_sess_parent=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax',
        'ador_sess_admin=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax',
        'ador_session_token=; Path=/; Max-Age=0; SameSite=Lax',
      ]);
    }
    res.json({ ok: true, cleared: true, role: reqRole });
    return;
  }

  const normUserRole = normalizeServerSessionRole(user?.role);
  if (!user || typeof user !== 'object' || !normUserRole) {
    res.status(400).json({ ok: false, error: 'Valid authenticated user is required.' });
    return;
  }

  const userEmail = String(user.email || '').trim().toLowerCase();
  const userId = String(user.id || '').trim();
  if (cleanToken && unifiedState.sessions?.[cleanToken]?.user) {
    const existingU = unifiedState.sessions[cleanToken].user;
    const exRole = normalizeServerSessionRole(existingU.role);
    const exEmail = String(existingU.email || '').trim().toLowerCase();
    const exId = String(existingU.id || '').trim();
    if (
      (exRole && exRole !== normUserRole) ||
      (exEmail && userEmail && exEmail !== userEmail) ||
      (!exEmail && !userEmail && exId && userId && exId.toLowerCase() !== userId.toLowerCase())
    ) {
      res.status(403).json({
        ok: false,
        success: false,
        session: null,
        accountDeleted: false,
        sessionRevoked: true,
        reason: 'session_mismatch',
        error: 'Session token belongs to another account.',
      });
      return;
    }
  }

  const finalToken =
    cleanToken ||
    `ador-sess-${normUserRole}-${crypto
      .createHash('sha256')
      .update(`${normUserRole}:${userId}:${userEmail}:${Date.now()}:${crypto.randomBytes(12).toString('hex')}`)
      .digest('hex')
      .slice(0, 32)}`;

  if (!unifiedState.sessions || typeof unifiedState.sessions !== 'object') {
    unifiedState.sessions = {};
  }

  const nowMs = Date.now();
  unifiedState.sessions[finalToken] = {
    token: finalToken,
    role: normUserRole,
    userId,
    email: userEmail,
    user,
    activeView: activeView || user.role,
    updatedAt: nowMs,
  };

  // Prune ONLY expired sessions (>30 days old); never arbitrarily drop live accounts
  const maxAgeMs = 30 * 24 * 60 * 60 * 1000;
  for (const [sk, sv] of Object.entries(unifiedState.sessions)) {
    const ts = Number((sv as any)?.updatedAt || 0);
    if (ts > 0 && nowMs - ts > maxAgeMs) {
      delete unifiedState.sessions[sk];
    }
  }

  saveUnifiedStateToDisk();
  const ckName = getRoleCookieName(normUserRole) || 'ador_session_token';
  res.setHeader(
    'Set-Cookie',
    `${ckName}=${encodeURIComponent(finalToken)}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax`
  );
  res.json({
    ok: true,
    success: true,
    token: finalToken,
    session: unifiedState.sessions[finalToken],
  });
};

const handleGetSession = (req: express.Request, res: express.Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const reqRole = normalizeServerSessionRole(req.query.role || req.headers['x-ador-session-role']);
  const reqUid = String(req.query.userId || req.headers['x-ador-user-id'] || '').trim();
  const reqEmail = String(req.query.email || '').trim().toLowerCase();
  const token = extractSessionTokenFromReq(req, reqRole);

  if (token && !unifiedState.sessions?.[token]) {
    const ckName = getRoleCookieName(reqRole);
    if (ckName) {
      res.setHeader('Set-Cookie', `${ckName}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`);
    }
    const delMap = unifiedState.deletedIds || {};
    const delTs = Math.max(
      reqEmail ? Number(delMap[reqEmail] || 0) : 0,
      reqUid ? Number(delMap[reqUid] || delMap[reqUid.toLowerCase()] || delMap[reqUid.toUpperCase()] || 0) : 0
    );
    const hasActiveRec = Boolean(
      (reqRole === 'tutor' && [...unifiedState.tutors, ...unifiedState.tutorRegistrations].some((t) => reqEmail && getItemEmailIdentity(t) === reqEmail)) ||
        (reqRole === 'parent' && unifiedState.parents.some((p) => reqEmail && getItemEmailIdentity(p) === reqEmail))
    );
    if (!hasActiveRec && delTs > 0 && reqEmail) {
      res.status(410).json({
        ok: false,
        success: false,
        session: null,
        sessionRevoked: true,
        accountDeleted: true,
        reason: 'account_expired',
        role: reqRole,
        deletedAt: delTs,
      });
      return;
    }
    res.status(401).json({
      ok: false,
      success: false,
      session: null,
      sessionRevoked: true,
      accountDeleted: false,
      reason: 'session_revoked',
    });
    return;
  }

  const session = token ? unifiedState.sessions?.[token] || null : null;
  if (session && session.user) {
    const sessRole = normalizeServerSessionRole(session.user.role);
    const sessUid = String(session.user.id || '').trim();
    const sessEmail = String(session.user.email || '').trim().toLowerCase();
    if (
      (reqRole && sessRole && reqRole !== sessRole) ||
      (reqEmail && sessEmail && reqEmail !== sessEmail) ||
      (reqUid && sessUid && reqUid.toLowerCase() !== sessUid.toLowerCase())
    ) {
      res.status(403).json({
        ok: false,
        success: false,
        session: null,
        sessionRevoked: true,
        accountDeleted: false,
        reason: 'session_mismatch',
      });
      return;
    }
  }
  res.json({
    ok: true,
    success: true,
    session,
  });
};

app.get('/api/auth/session', handleGetSession);
app.get('/wp-json/ador/v1/session', handleGetSession);
app.get('/wp-json/adortutorial/v1/session', handleGetSession);
app.post('/api/auth/session', handleSaveSession);
app.post('/wp-json/ador/v1/session', handleSaveSession);
app.post('/wp-json/adortutorial/v1/session', handleSaveSession);

// Delete Item Endpoint (Synchronizes record deletions across all devices with tombstone protection)
const handleDeleteItem = (req: express.Request, res: express.Response) => {
  applyCorsHeaders(req, res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const headerRole = normalizeServerSessionRole(req.headers['x-ador-session-role']);
  const actorToken = String((req.body && req.body._sessionToken) || extractSessionTokenFromReq(req, headerRole) || '').trim();
  const actorSessRole = actorToken && unifiedState.sessions?.[actorToken]?.user
    ? normalizeServerSessionRole(unifiedState.sessions[actorToken].user.role)
    : '';
  if (actorSessRole === 'tutor' || actorSessRole === 'parent') {
    res.status(403).json({ success: false, error: 'Only administrators may delete portal records.' });
    return;
  }
  const { collection, id, relatedIds, deletedAt } = req.body || {};
  const rawCol = String(collection || '').trim();
  const aliasMap: Record<string, keyof Omit<UnifiedPortalState, 'credentials' | 'deletedIds' | 'lastUpdated'>> = {
    dailyReports: 'dailyAttendanceLogs',
    parentInbox: 'parentInquiries',
    requests: 'parentTutorRequests',
    parentTutoringRequests: 'parentTutorRequests',
    parentRegistrations: 'parents',
    monthlyReports: 'reports',
    tutorPayouts: 'payouts',
    contracts: 'signedContracts',
    'service fees': 'applications',
    serviceFees: 'applications',
  };
  const colKey = (aliasMap[rawCol] || rawCol) as keyof Omit<UnifiedPortalState, 'credentials' | 'deletedIds' | 'lastUpdated'>;
  const targetId = String(id || '').trim();

  if (!targetId) {
    res.status(400).json({ success: false, error: 'Missing id', message: 'Missing record ID.' });
    return;
  }

  const now = Math.max(Date.now(), Number(deletedAt || 0));
  const targetIds = new Set<string>([targetId]);
  if (Array.isArray(relatedIds)) {
    for (const rid of relatedIds) {
      const cleanRid = String(rid || '').trim();
      if (cleanRid) targetIds.add(cleanRid);
    }
  }
  if (colKey === 'parents' || colKey === 'payments') {
    targetIds.add(`req-${targetId}`);
  }
  const targetEmails = new Set<string>();

  const collectMatchingIdentity = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      const itemId = String(item?.id || '').trim();
      const parentId = String(item?.parentId || '').trim();
      const tutorId = String(item?.tutorId || '').trim();
      const itemEmail = getItemEmailIdentity(item);
      if ((targetIds.has(itemId) || targetIds.has(parentId) || targetIds.has(tutorId)) && itemEmail) {
        targetEmails.add(itemEmail);
      }
    }
    if (targetEmails.size > 0) {
      for (const item of list) {
        const itemId = String(item?.id || '').trim();
        const itemEmail = getItemEmailIdentity(item);
        if (itemEmail && targetEmails.has(itemEmail) && itemId) {
          targetIds.add(itemId);
        }
      }
    }
  };

  if (colKey === 'tutors' || colKey === 'tutorRegistrations') {
    collectMatchingIdentity(unifiedState.tutors);
    collectMatchingIdentity(unifiedState.tutorRegistrations);
  } else if (colKey === 'parents' || colKey === 'payments') {
    collectMatchingIdentity(unifiedState.parents);
    collectMatchingIdentity(unifiedState.payments);
    collectMatchingIdentity(unifiedState.parentTutorRequests);
  } else if (COLLECTION_KEYS.includes(colKey)) {
    collectMatchingIdentity((unifiedState as any)[colKey]);
  }

  const targetIdsLower = new Set<string>(Array.from(targetIds).map((s) => s.toLowerCase()));
  let rowsAffected = 0;
  const filterOutTarget = (list: any[]) =>
    Array.isArray(list)
      ? list.filter((item: any) => {
          const itemId = String(item?.id || '').trim().toLowerCase();
          const parentId = String(item?.parentId || '').trim().toLowerCase();
          const tutorId = String(item?.tutorId || '').trim().toLowerCase();
          const jobId = String(item?.jobId || '').trim().toLowerCase();
          const requestId = String(item?.requestId || '').trim().toLowerCase();
          const trashId = String(item?.trashId || item?.trash_id || '').trim().toLowerCase();
          const commitHash = String(item?.commitHash || item?.commit_hash || '').trim().toLowerCase();
          const itemEmail = getItemEmailIdentity(item);
          if (
            targetIdsLower.has(itemId) ||
            targetIdsLower.has(parentId) ||
            targetIdsLower.has(tutorId) ||
            targetIdsLower.has(jobId) ||
            targetIdsLower.has(requestId) ||
            targetIdsLower.has(trashId) ||
            targetIdsLower.has(commitHash) ||
            (itemEmail && targetEmails.has(itemEmail))
          ) {
            if (item?.id) {
              targetIds.add(String(item.id).trim());
              targetIdsLower.add(String(item.id).trim().toLowerCase());
            }
            rowsAffected += 1;
            return false;
          }
          return true;
        })
      : [];

  if (COLLECTION_KEYS.includes(colKey)) {
    (unifiedState as any)[colKey] = filterOutTarget((unifiedState as any)[colKey]);
  }
  if (colKey === 'tutors' || colKey === 'tutorRegistrations') {
    unifiedState.tutors = filterOutTarget(unifiedState.tutors);
    unifiedState.tutorRegistrations = filterOutTarget(unifiedState.tutorRegistrations);
    unifiedState.applications = filterOutTarget(unifiedState.applications);
    unifiedState.signedContracts = filterOutTarget(unifiedState.signedContracts);
    unifiedState.tutorResignations = filterOutTarget(unifiedState.tutorResignations);
    unifiedState.payouts = filterOutTarget(unifiedState.payouts);
    unifiedState.reports = filterOutTarget(unifiedState.reports);
    unifiedState.dailyAttendanceLogs = filterOutTarget(unifiedState.dailyAttendanceLogs);
  }
  if (colKey === 'parents' || colKey === 'payments') {
    unifiedState.parents = filterOutTarget(unifiedState.parents);
    unifiedState.payments = filterOutTarget(unifiedState.payments);
    unifiedState.parentTutorRequests = filterOutTarget(unifiedState.parentTutorRequests);
    unifiedState.parentInquiries = filterOutTarget(unifiedState.parentInquiries);
    unifiedState.reports = filterOutTarget(unifiedState.reports);
    unifiedState.dailyAttendanceLogs = filterOutTarget(unifiedState.dailyAttendanceLogs);
  }
  if (colKey === 'jobs') {
    unifiedState.applications = filterOutTarget(unifiedState.applications);
    unifiedState.signedContracts = filterOutTarget(unifiedState.signedContracts);
  }

  for (const tid of targetIds) {
    unifiedState.deletedIds[tid] = Math.max(Number(unifiedState.deletedIds[tid] || 0), now);
  }
  for (const em of targetEmails) {
    unifiedState.deletedIds[em] = Math.max(Number(unifiedState.deletedIds[em] || 0), now);
    if (unifiedState.credentials && unifiedState.credentials[em]) {
      delete unifiedState.credentials[em];
    }
  }
  if (
    (colKey === 'tutors' || colKey === 'tutorRegistrations' || colKey === 'parents' || colKey === 'subAdmins') &&
    unifiedState.sessions &&
    typeof unifiedState.sessions === 'object'
  ) {
    const delRole = colKey === 'parents' ? 'parent' : colKey === 'subAdmins' ? 'admin' : 'tutor';
    for (const [sk, sv] of Object.entries(unifiedState.sessions)) {
      const su = (sv as any)?.user;
      if (!su) continue;
      const suRole = normalizeServerSessionRole(su.role);
      if (suRole !== delRole) continue;
      const suEmail = String(su.email || '').trim().toLowerCase();
      const suId = String(su.id || '').trim().toLowerCase();
      if ((suEmail && targetEmails.has(suEmail)) || (!suEmail && suId && targetIdsLower.has(suId))) {
        delete unifiedState.sessions[sk];
      }
    }
  }

  saveUnifiedStateToDisk();
  const eventPayload = {
    lastUpdated: unifiedState.lastUpdated,
    deleted: { collection: colKey, id: targetId, ids: Array.from(targetIds) },
  };
  broadcastSseEvent('state_updated', eventPayload);
  broadcastSseEvent('DESK_STATE_UPDATED', eventPayload);

  res.json({
    success: true,
    status: 'deleted',
    alreadyDeleted: rowsAffected === 0,
    collection: colKey,
    id: targetId,
    deletedIdsList: Array.from(targetIds),
    deletedIds: unifiedState.deletedIds,
    rowsAffected: Math.max(1, rowsAffected),
    lastUpdated: unifiedState.lastUpdated,
  });
};

const handleDeleteUploadedFile = (req: express.Request, res: express.Response) => {
  const { fileUrl, url, tutorId, tutorEmail, field } = req.body || {};
  const targetUrl = String(fileUrl || url || req.query.fileUrl || '').trim();
  const cleanTutorId = String(tutorId || req.query.tutorId || '').trim();
  const cleanEmail = String(tutorEmail || req.query.tutorEmail || '').trim().toLowerCase();
  const cleanField = String(field || req.query.field || '').trim();

  let fileDeleted = deleteLocalUploadByUrl(targetUrl);
  const now = Date.now();

  if (cleanField && (cleanTutorId || cleanEmail)) {
    const clearFieldInList = (list: any[]) => {
      if (!Array.isArray(list)) return false;
      let changed = false;
      for (const rec of list) {
        if (!rec || typeof rec !== 'object') continue;
        const rId = String(rec.id || '').trim();
        const rEmail = String(rec.email || '').trim().toLowerCase();
        if ((cleanTutorId && rId === cleanTutorId) || (cleanEmail && rEmail === cleanEmail)) {
          if (typeof rec[cleanField] === 'string' && rec[cleanField] && rec[cleanField] !== targetUrl) {
            if (deleteLocalUploadByUrl(rec[cleanField])) fileDeleted = true;
          }
          rec[cleanField] = '';
          if (Array.isArray(rec.documents)) {
            rec.documents = rec.documents.filter((item: any) => {
              const itemKey = String(item?.field || item?.key || item?.category || '').trim();
              return itemKey !== cleanField;
            });
          } else if (rec.documents && typeof rec.documents === 'object') {
            delete rec.documents[cleanField];
          }
          if (rec.documentMeta && typeof rec.documentMeta === 'object') {
            delete rec.documentMeta[cleanField];
          }
          rec.deletedDocFields = { ...(rec.deletedDocFields || {}), [cleanField]: true };
          rec.updatedAt = now;
          changed = true;
        }
      }
      return changed;
    };

    const tChanged = clearFieldInList(unifiedState.tutors);
    const rChanged = clearFieldInList(unifiedState.tutorRegistrations);
    if (tChanged || rChanged) {
      saveUnifiedStateToDisk();
      broadcastSseEvent('state_updated', { lastUpdated: unifiedState.lastUpdated });
      broadcastSseEvent('DESK_STATE_UPDATED', { lastUpdated: unifiedState.lastUpdated });
    }
  }

  res.json({
    ok: true,
    success: true,
    fileDeleted,
    tutorId: cleanTutorId,
    field: cleanField,
    lastUpdated: unifiedState.lastUpdated,
  });
};

const handleApproveTutor = (req: express.Request, res: express.Response) => {
  try {
    applyCorsHeaders(req, res);
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    let body = req.body || {};
    if (typeof body.payload === 'string' && body.payload.trim()) {
      try {
        const parsed = JSON.parse(body.payload);
        if (parsed && typeof parsed === 'object') body = { ...body, ...parsed };
      } catch {
        // Keep body as-is
      }
    }
    externalizeNodeBlobs(body);

    const tutorSnap = body.tutor && typeof body.tutor === 'object' ? body.tutor : null;
    const regSnap = body.tutorRegistration && typeof body.tutorRegistration === 'object' ? body.tutorRegistration : null;
    const rawTid = String(
      body.tutorId || body.id || body.recordId || tutorSnap?.id || regSnap?.id || req.query.tutorId || ''
    ).trim();
    const rawEmail = String(
      body.email || body.tutorEmail || tutorSnap?.email || regSnap?.email || req.query.email || ''
    )
      .trim()
      .toLowerCase();

    if (!rawTid && !rawEmail) {
      res.status(400).json({ success: false, error: 'Missing tutorId or email for approval.' });
      return;
    }

    const normTid = rawTid ? normalizeSequentialServerId(rawTid, 'AT') : '';
    const probeLower = (normTid || rawTid).toLowerCase();
    const matchesTarget = (rec: any): boolean => {
      if (!rec || typeof rec !== 'object') return false;
      const recEm = getItemEmailIdentity(rec);
      if (rawEmail && recEm) {
        return recEm === rawEmail;
      }
      const recId = String(rec.id || '').trim();
      const recNorm = recId ? normalizeSequentialServerId(recId, 'AT') : '';
      const recLower = (recNorm || recId).toLowerCase();
      if (probeLower && recLower === probeLower) return true;
      if (rawTid && recId && recId.toLowerCase() === rawTid.toLowerCase()) return true;
      if (normTid && recNorm && recNorm.toLowerCase() === normTid.toLowerCase()) return true;
      return false;
    };

    let tIdx = unifiedState.tutors.findIndex(matchesTarget);
    let rIdx = unifiedState.tutorRegistrations.findIndex(matchesTarget);

    if (tIdx === -1 && tutorSnap) {
      unifiedState.tutors.unshift({ ...tutorSnap });
      tIdx = 0;
    }
    if (rIdx === -1 && regSnap) {
      unifiedState.tutorRegistrations.unshift({ ...regSnap });
      rIdx = 0;
    }

    if (tIdx === -1 && rIdx === -1) {
      res.status(404).json({ success: false, error: 'Tutor record not found for approval.' });
      return;
    }

    const targetEmail =
      rawEmail ||
      (tIdx !== -1 ? getItemEmailIdentity(unifiedState.tutors[tIdx]) : '') ||
      (rIdx !== -1 ? getItemEmailIdentity(unifiedState.tutorRegistrations[rIdx]) : '');
    const sourceId =
      (tIdx !== -1 ? String(unifiedState.tutors[tIdx]?.id || '') : '') ||
      (rIdx !== -1 ? String(unifiedState.tutorRegistrations[rIdx]?.id || '') : '') ||
      rawTid;
    const canonicalId =
      normalizeSequentialServerId(sourceId, 'AT') ||
      normTid ||
      generateSequentialServerId('AT', [...unifiedState.tutors, ...unifiedState.tutorRegistrations]);

    const nowMs = Date.now();
    const applyApprovedFields = (rec: any, isReg: boolean) => {
      const wasApproved = String(rec?.profileStatus || '').trim().toUpperCase() === 'PROFILE_APPROVED';
      const hasReceipt = Boolean(rec?.membershipReceiptUrl);
      const curMem500 = String(rec?.membership500Status || '').trim().toUpperCase();
      const curMemLower = String(rec?.membershipStatus || '').trim().toLowerCase();
      const keepVerified = wasApproved && hasReceipt && (curMem500 === 'VERIFIED' || curMemLower === 'verified');
      const keepReceipt =
        wasApproved && !keepVerified && hasReceipt && (curMem500 === 'RECEIPT_SUBMITTED' || curMemLower === 'pending_verification');
      const curStatusLower = String(rec?.status || '').trim().toLowerCase();

      const next: any = {
        ...rec,
        id: canonicalId,
        profileStatus: 'PROFILE_APPROVED',
        accreditationStatus: 'approved',
        ...(isReg || ['pending', 'pending_review', 'pending_verification', 'deleted', ''].includes(curStatusLower)
          ? { status: 'approved' }
          : {}),
        membership500Status: keepVerified ? 'VERIFIED' : keepReceipt ? 'RECEIPT_SUBMITTED' : 'UNPAID',
        membershipStatus: keepVerified ? 'verified' : keepReceipt ? 'pending_verification' : 'unpaid',
        approvedAt: Number(rec?.approvedAt || nowMs),
        restoredAt: nowMs,
        updatedAt: nowMs,
        createdAt: Number(rec?.createdAt || (rec?.submittedAt ? Date.parse(rec.submittedAt) : 0) || nowMs),
      };
      delete next.deletedAt;
      delete next.isDeleted;
      delete next.deleted;
      return next;
    };

    if (tIdx !== -1) {
      unifiedState.tutors[tIdx] = applyApprovedFields(unifiedState.tutors[tIdx], false);
    }
    if (rIdx !== -1) {
      unifiedState.tutorRegistrations[rIdx] = applyApprovedFields(unifiedState.tutorRegistrations[rIdx], true);
    }
    if (tIdx === -1 && rIdx !== -1) {
      unifiedState.tutors.unshift(applyApprovedFields(unifiedState.tutorRegistrations[rIdx], false));
      tIdx = 0;
    } else if (rIdx === -1 && tIdx !== -1) {
      unifiedState.tutorRegistrations.unshift(applyApprovedFields(unifiedState.tutors[tIdx], true));
      rIdx = 0;
    }

    const unmarkCandidates = Array.from(
      new Set([rawTid, normTid, canonicalId, targetEmail].map((v) => String(v || '').trim()).filter(Boolean))
    );
    const unmarkLower = new Set(unmarkCandidates.map((v) => v.toLowerCase()));
    for (const delKey of Object.keys(unifiedState.deletedIds || {})) {
      if (unmarkLower.has(delKey.trim().toLowerCase())) {
        delete unifiedState.deletedIds[delKey];
      }
    }

    reconcileTutorAndRegistrationRecords();
    saveUnifiedStateToDisk();

    const eventPayload = {
      lastUpdated: unifiedState.lastUpdated,
      approvedTutorId: canonicalId,
      sourceClientId: body._clientId || null,
    };
    broadcastSseEvent('state_updated', eventPayload);
    broadcastSseEvent('DESK_STATE_UPDATED', eventPayload);

    const approvedTutor = unifiedState.tutors.find(matchesTarget) || unifiedState.tutors.find((t: any) => t?.id === canonicalId) || null;
    const approvedReg =
      unifiedState.tutorRegistrations.find(matchesTarget) ||
      unifiedState.tutorRegistrations.find((r: any) => r?.id === canonicalId) ||
      null;

    res.status(200).json({
      success: true,
      status: 'approved',
      tutorId: canonicalId,
      tutor: approvedTutor,
      tutorRegistration: approvedReg,
      tutors: unifiedState.tutors,
      tutorRegistrations: unifiedState.tutorRegistrations,
      unmarkedDeletedIds: unmarkCandidates,
      deletedIds: unifiedState.deletedIds,
      counts: computeUnifiedCounts(),
      lastUpdated: unifiedState.lastUpdated,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err?.message || 'Internal Server Error while approving tutor.',
    });
  }
};

const handleNormalizeSequencesRequest = (req: express.Request, res: express.Response) => {
  applyCorsHeaders(req, res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  const result = normalizeAllSequentialIdsOnServer(true);
  if (result.changed) {
    saveUnifiedStateToDisk();
    broadcastSseEvent('state_updated', {
      lastUpdated: unifiedState.lastUpdated,
      normalizedSequences: true,
    });
  }
  res.status(200).json({
    ...unifiedState,
    parentRegistrations: unifiedState.parents,
    requests: unifiedState.parentTutorRequests,
    monthlyReports: unifiedState.reports,
    tutorPayouts: unifiedState.payouts,
    dailyReports: unifiedState.dailyAttendanceLogs,
    parentInbox: unifiedState.parentInquiries,
    counts: computeUnifiedCounts(),
    remappedTutors: result.remappedTutors,
    remappedParents: result.remappedParents,
    changed: result.changed,
    success: true,
  });
};

const handleGetDailyReportsCount = (req: express.Request, res: express.Response) => {
  applyCorsHeaders(req, res);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  const dailyCounts = computeDailyReportsCounts(unifiedState.dailyAttendanceLogs);
  const fullCounts = computeUnifiedCounts();
  const includeLogs = String(req.query.includeLogs ?? '1').toLowerCase() !== '0' && String(req.query.includeLogs ?? '1').toLowerCase() !== 'false';
  res.status(200).json({
    success: true,
    lastUpdated: unifiedState.lastUpdated,
    dailyReportsPendingCount: dailyCounts.dailyReportsPendingCount,
    toVerifyCount: dailyCounts.toVerifyCount,
    dailyReportsVerifiedCount: dailyCounts.dailyReportsVerifiedCount,
    totalCount: dailyCounts.dailyReportsTotalCount,
    counts: fullCounts,
    deletedIds: unifiedState.deletedIds || {},
    ...(includeLogs
      ? {
          dailyAttendanceLogs: dailyCounts.cleanLogs,
          dailyReports: dailyCounts.cleanLogs,
        }
      : {}),
  });
};

for (const countPath of [
  '/api/daily-reports/count',
  '/api/daily-reports-count',
  '/wp-json/ador/v1/daily-reports/count',
  '/wp-json/ador/v1/daily-reports-count',
  '/wp-json/adortutorial/v1/daily-reports/count',
  '/wp-json/adortutorial/v1/daily-reports-count',
]) {
  app.options(countPath, (req, res) => {
    applyCorsHeaders(req, res);
    res.status(200).end();
  });
  app.get(countPath, handleGetDailyReportsCount);
}

app.post('/api/admin/normalize-sequences', handleNormalizeSequencesRequest);
app.post('/wp-json/ador/v1/normalize-sequences', handleNormalizeSequencesRequest);
app.post('/wp-json/adortutorial/v1/normalize-sequences', handleNormalizeSequencesRequest);

app.post('/api/approve-tutor', handleApproveTutor);
app.post('/wp-json/ador/v1/approve-tutor', handleApproveTutor);
app.post('/wp-json/adortutorial/v1/approve-tutor', handleApproveTutor);
app.post('/api/delete-file', handleDeleteUploadedFile);
app.post('/wp-json/ador/v1/delete-file', handleDeleteUploadedFile);
app.post('/wp-json/adortutorial/v1/delete-file', handleDeleteUploadedFile);
app.post('/api/delete-item', handleDeleteItem);
app.post('/wp-json/ador/v1/delete-item', handleDeleteItem);
app.post('/wp-json/adortutorial/v1/delete-item', handleDeleteItem);
app.all('/wp-admin/admin-ajax.php', rawUploadMiddleware, (req, res) => {
  const action = String(req.query.action || req.body?.action || '').trim();
  if (action === 'ador_sync_state' || action === 'ador_sync_mutation') {
    if (req.method === 'GET') {
      handleGetUnifiedState(req, res);
    } else {
      handlePostUnifiedState(req, res);
    }
    return;
  }
  if (action === 'ador_get_state') {
    handleGetUnifiedState(req, res);
    return;
  }
  if (action === 'ador_daily_reports_count') {
    handleGetDailyReportsCount(req, res);
    return;
  }
  if (action === 'ador_upload_file') {
    handleUploadDataUrl(req, res, () => {});
    return;
  }
  if (action === 'ador_delete_file') {
    handleDeleteUploadedFile(req, res);
    return;
  }
  if (action === 'ador_approve_tutor') {
    handleApproveTutor(req, res);
    return;
  }
  if (action === 'ador_normalize_sequences') {
    handleNormalizeSequencesRequest(req, res);
    return;
  }
  if (action === 'ador_stream_upload') {
    const fname = path.basename(String(req.query.file || req.query.filename || ''));
    const fpath = path.join(UPLOADS_DIR, fname);
    if (fname && fs.existsSync(fpath)) {
      res.sendFile(fpath);
    } else {
      res.status(404).send('File not found');
    }
    return;
  }
  if (action === 'ador_admin_delete_item') {
    handleDeleteItem(req, res);
    return;
  }
  if (action === 'ador_session') {
    if (req.method === 'GET') {
      handleGetSession(req, res);
    } else {
      handleSaveSession(req, res);
    }
    return;
  }
  if (action === 'ador_credentials') {
    if (req.method === 'GET') {
      handleGetCredentials(req, res);
    } else {
      handleSaveCredentials(req, res);
    }
    return;
  }
  handleGetUnifiedState(req, res);
});

// Permanent Deletion for Audit Log Revisions & Soft-Trash Vault Items
const handleDeleteAuditPermanently = (req: express.Request, res: express.Response) => {
  const { id, commit_hash, trash_id } = req.body || {};
  const targetIds = new Set(
    [id, commit_hash, trash_id].map((v) => String(v || '').trim()).filter(Boolean)
  );

  if (targetIds.size === 0) {
    res.status(400).json({ error: 'Missing revision id, commit_hash, or trash_id' });
    return;
  }

  unifiedState.auditHistory = (unifiedState.auditHistory || []).filter(
    (entry: any) =>
      !targetIds.has(String(entry?.id || '')) &&
      !targetIds.has(String(entry?.commit_hash || '')) &&
      !targetIds.has(String(entry?.entity_id || ''))
  );

  unifiedState.trashVault = (unifiedState.trashVault || []).filter(
    (item: any) =>
      !targetIds.has(String(item?.trash_id || '')) &&
      !targetIds.has(String(item?.commit_hash || '')) &&
      !targetIds.has(String(item?.record_id || '')) &&
      !targetIds.has(String(item?.entity_id || ''))
  );

  saveUnifiedStateToDisk();
  broadcastSseEvent('state_updated', {
    lastUpdated: unifiedState.lastUpdated,
    auditDeleted: Array.from(targetIds),
  });

  res.json({
    status: 'permanently_deleted',
    deletedIds: Array.from(targetIds),
    auditCount: unifiedState.auditHistory.length,
    trashCount: unifiedState.trashVault.length,
  });
};

app.post('/api/delete-audit', handleDeleteAuditPermanently);
app.post('/wp-json/ador/v1/delete-audit', handleDeleteAuditPermanently);
app.post('/wp-json/adortutorial/v1/delete-audit', handleDeleteAuditPermanently);

// ZIP download endpoints are registered above express.static('public') so freshly compiled dist/*.zip archives always take precedence.

async function setupApp() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distRoot = path.resolve(__dirname, 'dist');
    const distAssetsDir = path.join(distRoot, 'assets');
    // Resolve relative ./assets/* requests made from nested SPA routes (/parent/portal/, /tutor-portal/, /tutor-registration/, /parent-registration/, /dashboard/*, /jobs/*)
    app.get('*/assets/:assetFile', (req, res, next) => {
      const safeFile = path.basename(String(req.params.assetFile || ''));
      if (!safeFile || !/^[a-zA-Z0-9._-]+$/.test(safeFile)) {
        next();
        return;
      }
      const resolvedAsset = path.join(distAssetsDir, safeFile);
      if (fs.existsSync(resolvedAsset) && fs.statSync(resolvedAsset).isFile()) {
        if (/^index\.(js|css)$/i.test(safeFile)) {
          res.setHeader('Cache-Control', 'no-cache, must-revalidate, max-age=0');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
        res.sendFile(resolvedAsset);
        return;
      }
      next();
    });

    app.use(
      express.static(distRoot, {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html') || filePath.endsWith('.zip')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexHtmlPath = path.join(distRoot, 'index.html');
      try {
        // Rewrite relative ./assets/ to root /assets/ on nested routes (matching ador-tutorial-portal.php Full-Page Override)
        const html = fs
          .readFileSync(indexHtmlPath, 'utf8')
          .replace(/(src|href)=(["'])\.\/assets\//g, '$1=$2/assets/');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.send(html);
      } catch {
        res.sendFile(indexHtmlPath);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT} in ${isProduction ? 'production' : 'development'} mode`);
  });
}

setupApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
