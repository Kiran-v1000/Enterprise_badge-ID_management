import QRCode from 'qrcode';
import bwipjs from 'bwip-js/node';

/** Generates a QR code as a PNG data URL for the given signed payload. */
export function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 320,
    color: { dark: '#0B1220', light: '#FFFFFF' },
  });
}

/** Generates a QR code as a raw PNG buffer (for PDF embedding). */
export function generateQrBuffer(payload: string): Promise<Buffer> {
  return QRCode.toBuffer(payload, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 320,
  });
}

/** Generates a Code128 barcode PNG buffer from the badge number. */
export function generateBarcodeBuffer(value: string): Promise<Buffer> {
  return bwipjs.toBuffer({
    bcid: 'code128',
    text: value,
    scale: 3,
    height: 10,
    includetext: true,
    textxalign: 'center',
  });
}

export async function generateBarcodeDataUrl(value: string): Promise<string> {
  const buf = await generateBarcodeBuffer(value);
  return `data:image/png;base64,${buf.toString('base64')}`;
}
