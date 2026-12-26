import QRCode from 'qrcode';

export async function generateQrDataUrl(
  text: string,
  options?: {
    width?: number;
    margin?: number;
    color?: { dark: string; light: string };
  }
): Promise<string> {
  try {
    return await QRCode.toDataURL(text, {
      width: options?.width || 300,
      margin: options?.margin ?? 2,
      color: {
        dark: options?.color?.dark || '#1A1A1A',
        light: options?.color?.light || '#FFFFFF'
      },
      errorCorrectionLevel: 'H'
    });
  } catch (err) {
    console.error('Failed to generate QR code', err);
    return '';
  }
}

export function buildTableOrderUrl(tableNumber: string, token: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const cleanNum = tableNumber.padStart(2, '0');
  return `${origin}/?table=${cleanNum}&token=${encodeURIComponent(token)}`;
}

export function buildUpiPaymentUri(params: {
  vpa: string;
  name: string;
  amount: number;
  transactionRef?: string;
  note?: string;
}): string {
  const { vpa, name, amount, transactionRef, note } = params;
  const searchParams = new URLSearchParams({
    pa: vpa,
    pn: name,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note || `Demo Momos Dine-In Bill ${transactionRef || ''}`
  });
  if (transactionRef) {
    searchParams.set('tr', transactionRef);
  }
  return `upi://pay?${searchParams.toString()}`;
}
