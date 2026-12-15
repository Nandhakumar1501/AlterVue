import dns from 'node:dns/promises';
import net from 'node:net';

export interface UrlValidationResult {
  valid: boolean;
  isDemo: boolean;
  resolvedUrl: string;
  error?: string;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata',
]);

export function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4) return true;
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }
  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (
      normalized === '::1' ||
      normalized === '::' ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe80')
    ) {
      return true;
    }
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(normalized.slice(7));
    }
    return false;
  }
  return true;
}

export async function validateScanTarget(
  rawUrl: string,
  apiPort: number
): Promise<UrlValidationResult> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, isDemo: false, resolvedUrl: '', error: 'Please enter a website URL.' };
  }

  // Trusted bundled NovaCart demo targets
  if (trimmed === 'demo://novacart' || trimmed === 'novacart') {
    return {
      valid: true,
      isDemo: true,
      resolvedUrl: `http://127.0.0.1:${apiPort}/novacart-demo`,
    };
  }
  if (trimmed === 'demo://novacart-improved') {
    return {
      valid: true,
      isDemo: true,
      resolvedUrl: `http://127.0.0.1:${apiPort}/novacart-demo/improved`,
    };
  }

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return {
      valid: false,
      isDemo: false,
      resolvedUrl: '',
      error: 'Invalid URL format. Example: https://example.com',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      isDemo: false,
      resolvedUrl: '',
      error: 'Only HTTP and HTTPS protocols are supported.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith('.local')) {
    return {
      valid: false,
      isDemo: false,
      resolvedUrl: '',
      error: 'Localhost and internal hostnames are blocked for scanner safety.',
    };
  }

  if (net.isIP(hostname) && isPrivateOrReservedIp(hostname)) {
    return {
      valid: false,
      isDemo: false,
      resolvedUrl: '',
      error: 'Private, loopback, and link-local IP addresses are blocked.',
    };
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return {
          valid: false,
          isDemo: false,
          resolvedUrl: '',
          error: 'Target resolves to a private or reserved IP address.',
        };
      }
    }
  } catch {
    return {
      valid: false,
      isDemo: false,
      resolvedUrl: '',
      error: `Could not resolve hostname "${hostname}". Check the URL and try again.`,
    };
  }

  return {
    valid: true,
    isDemo: false,
    resolvedUrl: parsed.toString(),
  };
}
