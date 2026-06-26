import PDFDocument from 'pdfkit';
import { generateQrBuffer, generateBarcodeBuffer } from './qrService.js';

export interface BadgePdfData {
  badgeNumber: string;
  type: string;
  status: string;
  holderName: string;
  jobTitle?: string | null;
  department?: string | null;
  company?: string;
  issueDate: Date;
  expiryDate: Date;
  qrPayload: string;
  photoBuffer?: Buffer | null;
}

// Standard CR80 ID card @ 3x for crisp print (153 x 243 pt portrait).
const CARD_W = 153.6;
const CARD_H = 243.6;

/** Renders a single, print-ready badge PDF and resolves with the buffer. */
export async function renderBadgePdf(data: BadgePdfData): Promise<Buffer> {
  const [qr, barcode] = await Promise.all([
    generateQrBuffer(data.qrPayload),
    generateBarcodeBuffer(data.badgeNumber),
  ]);

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: [CARD_W, CARD_H], margin: 0 });
    const chunks: Buffer[] = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header band
    doc.rect(0, 0, CARD_W, 46).fill('#0B1220');
    doc.fillColor('#FFFFFF').fontSize(11).font('Helvetica-Bold').text('EBIMS', 12, 12);
    doc.fillColor('#7DD3FC').fontSize(6).font('Helvetica').text('ENTERPRISE IDENTITY', 12, 28);
    doc
      .fillColor('#94A3B8')
      .fontSize(6)
      .text(data.type, 0, 16, { width: CARD_W - 12, align: 'right' });

    // Photo
    const photoY = 56;
    if (data.photoBuffer) {
      doc.save().roundedRect(CARD_W / 2 - 30, photoY, 60, 60, 8).clip();
      doc.image(data.photoBuffer, CARD_W / 2 - 30, photoY, { width: 60, height: 60 });
      doc.restore();
    } else {
      doc.roundedRect(CARD_W / 2 - 30, photoY, 60, 60, 8).fill('#E2E8F0');
      doc.fillColor('#64748B').fontSize(7).text('NO PHOTO', CARD_W / 2 - 30, photoY + 26, {
        width: 60,
        align: 'center',
      });
    }

    // Name + role
    let y = photoY + 70;
    doc.fillColor('#0B1220').fontSize(10).font('Helvetica-Bold').text(data.holderName, 8, y, {
      width: CARD_W - 16,
      align: 'center',
    });
    y += 14;
    if (data.jobTitle) {
      doc.fillColor('#475569').fontSize(7).font('Helvetica').text(data.jobTitle, 8, y, {
        width: CARD_W - 16,
        align: 'center',
      });
      y += 10;
    }
    if (data.department) {
      doc.fillColor('#0EA5E9').fontSize(6).text(data.department.toUpperCase(), 8, y, {
        width: CARD_W - 16,
        align: 'center',
      });
      y += 12;
    }

    // QR
    const qrSize = 58;
    doc.image(qr, CARD_W / 2 - qrSize / 2, y, { width: qrSize, height: qrSize });
    y += qrSize + 4;

    // Badge no + dates
    doc.fillColor('#0B1220').fontSize(7).font('Helvetica-Bold').text(data.badgeNumber, 8, y, {
      width: CARD_W - 16,
      align: 'center',
    });
    y += 10;
    doc
      .fillColor('#64748B')
      .fontSize(5.5)
      .font('Helvetica')
      .text(
        `Issued ${data.issueDate.toLocaleDateString()}   •   Expires ${data.expiryDate.toLocaleDateString()}`,
        8,
        y,
        { width: CARD_W - 16, align: 'center' },
      );

    // Barcode footer
    doc.image(barcode, 12, CARD_H - 26, { width: CARD_W - 24, height: 18 });

    doc.end();
  });
}
