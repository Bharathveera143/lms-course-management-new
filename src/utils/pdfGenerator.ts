import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { imageSize } from 'image-size';

export async function generatePremiumGoldBlueCertificate(
  studentName: string,
  courseTitle: string,
  uniqueCode: string,
  instructorName: string,
  qrCodePath: string,
): Promise<string> {
  const templatePath = path.join(
    __dirname,
    '../assets/Gemini_Generated_Image_59fsdo59fsdo59fs.png',
  );
  const outputDir = path.join(__dirname, '../../uploads/certificates');
  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
  const pdfPath = path.join(outputDir, `${uniqueCode}.pdf`);

  const dims = imageSize(fs.readFileSync(templatePath));
  if (!dims.width || !dims.height) throw new Error('Unable to read template image size');

  const pageWidth = 842; // landscape A4
  const pageHeight = 595;

  const doc = new PDFDocument({ size: [pageWidth, pageHeight], margin: 0 });
  const stream = fs.createWriteStream(pdfPath);
  doc.pipe(stream);

  // Fit background image to page
  const imgRatio = dims.width / dims.height;
  const pageRatio = pageWidth / pageHeight;
  let imgWidth = pageWidth,
    imgHeight = pageHeight,
    imgX = 0,
    imgY = 0;
  if (imgRatio > pageRatio) {
    imgHeight = pageHeight;
    imgWidth = imgHeight * imgRatio;
    imgX = (pageWidth - imgWidth) / 2;
  } else {
    imgWidth = pageWidth;
    imgHeight = imgWidth / imgRatio;
    imgY = (pageHeight - imgHeight) / 2;
  }
  doc.image(templatePath, imgX, imgY, { width: imgWidth, height: imgHeight });

  // Safe zone
  const safeX = pageWidth * 0.18;
  const safeWidth = pageWidth * 0.64;
  const safeTop = pageHeight * 0.42;

  const nameFontSize = Math.round(pageHeight * 0.055);
  const courseFontSize = Math.round(pageHeight * 0.032);
  const smallFontSize = Math.round(pageHeight * 0.021);
  const gold = '#C5A02E';

  // Student name
  let y = safeTop;
  doc
    .font('Helvetica-Bold')
    .fontSize(nameFontSize)
    .fillColor('#1A1A1A')
    .text(studentName, safeX, y, { width: safeWidth, align: 'center' });

  // Line under name
  doc
    .moveTo(pageWidth / 2 - safeWidth * 0.3, y + nameFontSize + 5)
    .lineTo(pageWidth / 2 + safeWidth * 0.3, y + nameFontSize + 5)
    .strokeColor(gold)
    .lineWidth(1.5)
    .stroke();

  // Course title
  y += nameFontSize + 25;
  doc
    .font('Helvetica')
    .fontSize(courseFontSize)
    .fillColor('#333333')
    .text(`has successfully completed the course:`, safeX, y, {
      width: safeWidth,
      align: 'center',
    });

  y += courseFontSize + 5;
  doc
    .font('Helvetica-BoldOblique')
    .fontSize(courseFontSize * 1.2)
    .fillColor('#003366')
    .text(`"${courseTitle}"`, safeX, y, { width: safeWidth, align: 'center' });

  // Footer block under course title (moved slightly down)
  const footerY = y + courseFontSize * 2 + 20; // moved down 20px
  const blockWidth = pageWidth * 0.28;

  // Adjusted 25% from edges
  const leftX = pageWidth * 0.25;
  const rightX = pageWidth * 0.75 - blockWidth;

  // Left block: Instructor + Certificate ID
  doc
    .font('Helvetica-Bold')
    .fontSize(smallFontSize)
    .fillColor('#111')
    .text(instructorName, leftX, footerY, { width: blockWidth, align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(smallFontSize * 0.9)
    .fillColor('#555')
    .text('Instructor', leftX, footerY + smallFontSize * 0.8, {
      width: blockWidth,
      align: 'center',
    });

  const certY = footerY + smallFontSize * 2 + 10; // moved Certificate ID slightly down
  doc
    .font('Helvetica-Oblique')
    .fontSize(smallFontSize * 0.9)
    .fillColor('#333')
    .text(`Certificate ID: ${uniqueCode}`, leftX, certY, { width: blockWidth, align: 'center' });

  // Right block: Issued Date
  doc
    .font('Helvetica-Bold')
    .fontSize(smallFontSize)
    .fillColor('#111')
    .text('Issued On', rightX, footerY, { width: blockWidth, align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(smallFontSize * 0.9)
    .fillColor('#444')
    .text(`${new Date().toLocaleDateString()}`, rightX, footerY + smallFontSize * 0.8, {
      width: blockWidth,
      align: 'center',
    });

  // QR code bottom-right
  const qrWidth = 75;
  const qrX = pageWidth - qrWidth - pageWidth * 0.05;
  const qrY = certY + smallFontSize * 2; // below certificate ID
  if (fs.existsSync(qrCodePath)) doc.image(qrCodePath, qrX, qrY, { width: qrWidth });
  else doc.rect(qrX, qrY, qrWidth, qrWidth).stroke('#ccc');

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => resolve(pdfPath));
    stream.on('error', (err) => reject(err));
  });
}
