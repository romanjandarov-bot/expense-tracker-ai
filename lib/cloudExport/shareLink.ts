import QRCode from 'qrcode';

export interface ShareLink {
  id: string;
  url: string;
  templateName: string;
  createdAt: string;
  expiresAt: string;
  views: number;
}

// Demo-only: the domain isn't live, so the link is illustrative rather than
// something that resolves. The QR code below is real and really does encode it.
const SHARE_DOMAIN = 'expense-tracker.app/share';

export function createShareLink(templateName: string, expiresInDays = 7): ShareLink {
  const id = (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`).slice(0, 8);
  const now = new Date();
  const expires = new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000);
  return {
    id,
    url: `https://${SHARE_DOMAIN}/${id}`,
    templateName,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    views: 0,
  };
}

export function generateQrCodeDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 220,
    margin: 1,
    color: { dark: '#1e1b4b', light: '#00000000' },
  });
}
