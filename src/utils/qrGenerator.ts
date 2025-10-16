import QRCode from "qrcode";
import fs from "fs";
import path from "path";

export const generateQRCode = async (data: string): Promise<string> => {
  const qrDir = path.join(__dirname, "../../uploads/qrcodes");
  if (!fs.existsSync(qrDir)) fs.mkdirSync(qrDir, { recursive: true });

  const qrPath = path.join(qrDir, `${Date.now()}.png`);
  await QRCode.toFile(qrPath, data, { width: 200 });
  return qrPath;
};
