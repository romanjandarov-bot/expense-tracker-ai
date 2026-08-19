export type CloudService = 'googleSheets' | 'dropbox' | 'onedrive' | 'email';

export const SERVICE_META: Record<
  CloudService,
  { name: string; description: string; defaultAccountLabel: string }
> = {
  googleSheets: {
    name: 'Google Sheets',
    description: 'Push exports straight into a live spreadsheet',
    defaultAccountLabel: 'Google Account',
  },
  dropbox: {
    name: 'Dropbox',
    description: 'Save a copy to your Dropbox automatically',
    defaultAccountLabel: 'Personal Dropbox',
  },
  onedrive: {
    name: 'OneDrive',
    description: 'Save a copy to your Microsoft OneDrive',
    defaultAccountLabel: 'Personal OneDrive',
  },
  email: {
    name: 'Email',
    description: 'Send a formatted copy to any inbox',
    defaultAccountLabel: 'Email delivery',
  },
};

export const CLOUD_SERVICES = Object.keys(SERVICE_META) as CloudService[];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Simulates the latency of a real OAuth/API round trip. No network calls are made —
// nothing here actually talks to Google, Dropbox, Microsoft, or an email provider.
export async function simulateConnect(accountLabel: string): Promise<{ accountLabel: string }> {
  await delay(850 + Math.random() * 500);
  return { accountLabel };
}

export async function simulateDisconnect(): Promise<void> {
  await delay(300);
}

export async function simulateDeliver(service: CloudService): Promise<void> {
  await delay(1000 + Math.random() * 600);
  void service;
}

export async function simulateEmailSend(address: string): Promise<void> {
  await delay(900 + Math.random() * 500);
  void address;
}
