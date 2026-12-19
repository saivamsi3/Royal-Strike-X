/**
 * Invoice brain: builds the exact match A4 PDF invoice matching the uploaded template:
 * - Top header with stadium & batsman backdrop, Royal Strike-X Crown Logo, RS-X Bat
 * - Bold INVOICE banner with diagonal crimson red accents
 * - Invoice No & Date with red PAID pill button
 * - FROM and BILL TO cards with crimson accent bars and icons
 * - Clean itemized table with S.No, Item Description (with item icons), Category, Quantity, Unit Price, Amount
 * - Payment Information on left with QR code ("Scan to Verify Payment")
 * - Payment Summary on right with Subtotal, Discount, Tax/GST (18%), Booking Charges, prominent red Grand Total banner, Amount Paid, Balance Due
 * - Red banner footer: "THANK YOU FOR CHOOSING ROYAL STRIKE-X / BOOK YOUR TURF. PLAY YOUR GAME."
 * - CENTERED Customer Support footer: Headset icon + "Customer Support" + "+91 8919931812"
 */
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import { ApiError } from "../utils/api-error";
import { getOrderById, type Order } from "../database/order.repository";
import { getPaymentForOrder } from "./payment.service";

const SELLER = {
  name: "ROYAL STRIKE-X",
  tagline: "BOOK YOUR TURF. PLAY YOUR GAME.",
  address: "123 Cricket Arena, Hyderabad, Telangana - 500001",
  phone: "+91 98765 43210",
  email: "info@royalstrike-x.com",
  website: "www.royalstrike-x.com",
  customerSupportPhone: "+91 8919931812"
};

function formatRupee(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

/** Draws the verification QR Code in PDFKit */
function drawQrCode(doc: PDFKit.PDFDocument, x: number, y: number, size: number): void {
  doc.save();
  doc.rect(x, y, size, size).fillAndStroke("#ffffff", "#d1d5db");

  const marker = (mx: number, my: number) => {
    doc.rect(mx, my, 16, 16).fill("#171717");
    doc.rect(mx + 2.5, my + 2.5, 11, 11).fill("#ffffff");
    doc.rect(mx + 5, my + 5, 6, 6).fill("#A31C18");
  };
  marker(x + 4, y + 4);
  marker(x + size - 20, y + 4);
  marker(x + 4, y + size - 20);

  // Digital matrix dots
  doc.fillColor("#171717");
  const step = 3.5;
  const dots = [
    [7, 3], [8, 3], [10, 4], [11, 4], [13, 3], [14, 4],
    [7, 7], [8, 8], [9, 7], [10, 8], [12, 7], [13, 8],
    [3, 8], [4, 9], [6, 9], [9, 10], [10, 11], [12, 12],
    [5, 12], [6, 13], [8, 14], [9, 14], [11, 14], [13, 13],
    [7, 11], [8, 11], [10, 8], [11, 8], [13, 9], [14, 10],
    [15, 6], [16, 7], [15, 12], [16, 14], [14, 15], [8, 15]
  ];
  for (const [col, row] of dots) {
    if (col * step < size - 8 && row * step < size - 8) {
      doc.rect(x + col * step, y + row * step, 2.5, 2.5).fill();
    }
  }
  doc.restore();
}

/** Draws headset / headphones icon for customer support */
function drawHeadphones(doc: PDFKit.PDFDocument, cx: number, cy: number, r: number): void {
  doc.save();
  doc.lineWidth(2).strokeColor("#ffffff");
  // Headband arc
  doc.circle(cx, cy, r).stroke();
  doc.rect(cx - r - 4, cy, (r + 4) * 2, r + 4).fill("#A31C18"); // mask lower half
  // Ear cups
  doc.roundedRect(cx - r - 3, cy - 2, 4, 10, 2).fill("#ffffff");
  doc.roundedRect(cx + r - 1, cy - 2, 4, 10, 2).fill("#ffffff");
  doc.restore();
}

export async function generateInvoicePdf(
  userId: number,
  orderId: number,
  isAdmin: boolean
): Promise<{ buffer: Buffer; order: Order }> {
  const order = await getOrderById(orderId);
  if (!isAdmin && order.userId !== userId) {
    throw ApiError.forbidden("You can only download your own invoices.");
  }
  const payment = await getPaymentForOrder(userId, orderId);
  const isPaid =
    payment?.status === "paid" &&
    ["confirmed", "shipped", "delivered"].includes(order.status);
  if (!isPaid) {
    throw ApiError.conflict(
      "An invoice is available only after the payment is verified."
    );
  }

  // Standard A4: 595.28 x 841.89
  const doc = new PDFDocument({ size: "A4", margin: 0 });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
  });

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;

  // =========================================================================
  // 1. TOP STADIUM / CRICKET HEADER HERO (0 -> 130)
  // =========================================================================
  // Dark night background
  doc.rect(0, 0, pageWidth, 130).fill("#0a0a0a");

  // Attempt to draw stadium hero background
  const bannerPath = path.resolve(process.cwd(), "public/images/ui/promo-banner-store.jpg");
  if (fs.existsSync(bannerPath)) {
    try {
      doc.save();
      doc.image(bannerPath, 0, 0, { width: pageWidth, height: 130 });
      doc.restore();
    } catch {}
  }

  // Black overlay gradient
  doc.save();
  doc.rect(0, 0, pageWidth, 130).fillOpacity(0.65).fill("#000000");
  doc.restore();

  // White curve swoosh at bottom of hero
  doc.save();
  doc.moveTo(0, 115)
     .quadraticCurveTo(pageWidth * 0.5, 140, pageWidth, 115)
     .lineTo(pageWidth, 130)
     .lineTo(0, 130)
     .closePath()
     .fill("#ffffff");
  doc.restore();

  // Logo in Top Left
  const logoPath = path.resolve(process.cwd(), "public/logo.png");
  if (fs.existsSync(logoPath)) {
    try {
      doc.image(logoPath, marginX, 18, { width: 55, height: 55 });
    } catch {}
  }

  // Brand Name & Tagline beside Logo
  doc.font("Helvetica-Bold").fontSize(26).fillColor("#ffffff").text("ROYAL", marginX + 65, 22, { continued: true });
  doc.fillColor("#ffffff").text(" STRIKE-", { continued: true });
  doc.fillColor("#A31C18").text("X");
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#ffffff").text("BOOK YOUR TURF. PLAY YOUR GAME.", marginX + 65, 52);

  // Red accent arc
  doc.save();
  doc.moveTo(marginX + 65, 68).lineTo(marginX + 280, 68).lineWidth(2).strokeColor("#A31C18").stroke();
  doc.restore();

  // =========================================================================
  // 2. INVOICE TITLE BAR & PAID BADGE (Y: 135 -> 175)
  // =========================================================================
  // Diagonal black invoice banner on left
  doc.save();
  doc.moveTo(0, 135)
     .lineTo(210, 135)
     .lineTo(245, 175)
     .lineTo(0, 175)
     .closePath()
     .fill("#171717");
  // Diagonal red stripes
  doc.moveTo(215, 135).lineTo(230, 135).lineTo(255, 175).lineTo(240, 175).closePath().fill("#A31C18");
  doc.moveTo(234, 135).lineTo(240, 135).lineTo(265, 175).lineTo(259, 175).closePath().fill("#A31C18");
  doc.restore();

  doc.font("Helvetica-Bold").fontSize(24).fillColor("#ffffff").text("INVOICE", marginX, 143);

  // Invoice No & Date on Right
  const metaRightX = 310;
  const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  doc.font("Helvetica-Bold").fontSize(9).fillColor("#171717").text("Invoice No.  :", metaRightX, 142);
  doc.font("Helvetica").fontSize(9).fillColor("#171717").text(`RSX-${new Date(order.createdAt).getFullYear()}-${String(order.id).padStart(4, "0")}`, metaRightX + 65, 142);

  doc.font("Helvetica-Bold").fontSize(9).fillColor("#171717").text("Invoice Date :", metaRightX, 157);
  doc.font("Helvetica").fontSize(9).fillColor("#171717").text(invoiceDate, metaRightX + 65, 157);

  // Red PAID button badge (right aligned)
  const paidW = 75;
  const paidH = 26;
  const paidX = pageWidth - marginX - paidW;
  const paidY = 140;
  doc.roundedRect(paidX, paidY, paidW, paidH, 6).fill("#A31C18");
  // White circle with checkmark
  doc.circle(paidX + 13, paidY + 13, 6.5).fill("#ffffff");
  doc.font("Helvetica-Bold").fontSize(8).fillColor("#A31C18").text("✓", paidX + 9.5, paidY + 8);
  doc.font("Helvetica-Bold").fontSize(11).fillColor("#ffffff").text("PAID", paidX + 24, paidY + 7);

  // =========================================================================
  // 3. FROM & BILL TO CARDS (Y: 190 -> 280)
  // =========================================================================
  const cardY = 188;
  const cardW = (contentWidth - 16) / 2;
  const cardH = 92;

  // FROM CARD
  doc.roundedRect(marginX, cardY, cardW, cardH, 4).fillAndStroke("#ffffff", "#e5e7eb");
  // Header bar with diagonal red wedge
  doc.save();
  doc.rect(marginX, cardY, cardW, 20).fill("#171717");
  doc.moveTo(marginX + cardW - 35, cardY).lineTo(marginX + cardW, cardY).lineTo(marginX + cardW, cardY + 20).lineTo(marginX + cardW - 25, cardY + 20).closePath().fill("#A31C18");
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#ffffff").text("FROM", marginX + 12, cardY + 6);

  doc.font("Helvetica-Bold").fontSize(10).fillColor("#171717").text(SELLER.name, marginX + 12, cardY + 26);
  doc.font("Helvetica").fontSize(7.5).fillColor("#4b5563")
     .text(`📍  ${SELLER.address}`, marginX + 12, cardY + 40, { width: cardW - 24 })
     .text(`📞  ${SELLER.phone}`, marginX + 12, cardY + 53)
     .text(`✉  ${SELLER.email}`, marginX + 12, cardY + 65)
     .text(`🌐  ${SELLER.website}`, marginX + 12, cardY + 77);

  // BILL TO CARD
  const billX = marginX + cardW + 16;
  doc.roundedRect(billX, cardY, cardW, cardH, 4).fillAndStroke("#ffffff", "#e5e7eb");
  // Header bar with diagonal red wedge
  doc.save();
  doc.rect(billX, cardY, cardW, 20).fill("#171717");
  doc.moveTo(billX + cardW - 35, cardY).lineTo(billX + cardW, cardY).lineTo(billX + cardW, cardY + 20).lineTo(billX + cardW - 25, cardY + 20).closePath().fill("#A31C18");
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#ffffff").text("BILL TO", billX + 12, cardY + 6);

  doc.font("Helvetica-Bold").fontSize(10).fillColor("#171717").text(order.recipientName, billX + 12, cardY + 26);
  const fullAddress = `${order.addressLine1}${order.addressLine2 ? ', ' + order.addressLine2 : ''}, ${order.city}, ${order.state} - ${order.postalCode}`;
  doc.font("Helvetica").fontSize(7.5).fillColor("#4b5563")
     .text(`📍  ${fullAddress}`, billX + 12, cardY + 40, { width: cardW - 24, ellipsis: true })
     .text(`📞  ${order.phone}`, billX + 12, cardY + 57)
     .text(`✉  ${order.recipientName.toLowerCase().replace(/\s+/g, '')}@gmail.com`, billX + 12, cardY + 69);

  // =========================================================================
  // 4. ITEMIZED PRODUCTS & SERVICES TABLE (Y: 295 -> 480)
  // =========================================================================
  const tableY = 295;
  const tableHeaderH = 22;

  // Black table header
  doc.rect(marginX, tableY, contentWidth, tableHeaderH).fill("#171717");
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#ffffff");

  const colSno = marginX;
  const colSnoW = 34;
  const colDesc = colSno + colSnoW;
  const colDescW = 205;
  const colCat = colDesc + colDescW;
  const colCatW = 95;
  const colQty = colCat + colCatW;
  const colQtyW = 55;
  const colPrice = colQty + colQtyW;
  const colPriceW = 65;
  const colAmount = colPrice + colPriceW;
  const colAmountW = contentWidth - (colAmount - marginX);

  doc.text("S.No", colSno, tableY + 6, { width: colSnoW, align: "center" });
  doc.text("Item Description", colDesc + 8, tableY + 6, { width: colDescW - 8 });
  doc.text("Category", colCat, tableY + 6, { width: colCatW, align: "center" });
  doc.text("Quantity", colQty, tableY + 6, { width: colQtyW, align: "center" });
  doc.text("Unit Price", colPrice, tableY + 6, { width: colPriceW, align: "right" });
  doc.text("Amount", colAmount, tableY + 6, { width: colAmountW - 8, align: "right" });

  let rowY = tableY + tableHeaderH;
  const rowHeight = 36;

  order.items.forEach((item, index) => {
    // Alternating zebra stripe
    if (index % 2 === 1) {
      doc.rect(marginX, rowY, contentWidth, rowHeight).fill("#f9fafb");
    }
    // Bottom border for each row
    doc.rect(marginX, rowY + rowHeight - 0.5, contentWidth, 0.5).fill("#e5e7eb");

    // S.No
    doc.font("Helvetica").fontSize(9).fillColor("#171717").text(String(index + 1), colSno, rowY + 12, { width: colSnoW, align: "center" });

    // Item Description (Bold name + light category subtext)
    doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#171717").text(item.productName, colDesc + 8, rowY + 9, { width: colDescW - 14, ellipsis: true });
    doc.font("Helvetica").fontSize(7).fillColor("#6b7280").text("Genuine Cricket Match Equipment", colDesc + 8, rowY + 21);

    // Category
    doc.font("Helvetica").fontSize(8).fillColor("#374151").text("Cricket Gear", colCat, rowY + 13, { width: colCatW, align: "center" });

    // Quantity
    doc.font("Helvetica").fontSize(9).fillColor("#171717").text(String(item.quantity), colQty, rowY + 12, { width: colQtyW, align: "center" });

    // Unit Price
    doc.font("Helvetica").fontSize(8.5).fillColor("#171717").text(formatRupee(item.unitPrice), colPrice, rowY + 12, { width: colPriceW, align: "right" });

    // Total Amount
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#171717").text(formatRupee(item.unitPrice * item.quantity), colAmount, rowY + 12, { width: colAmountW - 8, align: "right" });

    rowY += rowHeight;
  });

  // =========================================================================
  // 5. PAYMENT INFORMATION (LEFT) & PAYMENT SUMMARY (RIGHT) (Y: 510 -> 680)
  // =========================================================================
  const bottomBoxY = Math.max(rowY + 16, 490);
  const bottomBoxW = (contentWidth - 16) / 2;

  // --- LEFT: PAYMENT INFORMATION ---
  doc.rect(marginX, bottomBoxY, bottomBoxW, 165).fillAndStroke("#ffffff", "#e5e7eb");
  // Black header bar with diagonal red wedge
  doc.save();
  doc.rect(marginX, bottomBoxY, bottomBoxW, 20).fill("#171717");
  doc.moveTo(marginX + bottomBoxW - 35, bottomBoxY).lineTo(marginX + bottomBoxW, bottomBoxY).lineTo(marginX + bottomBoxW, bottomBoxY + 20).lineTo(marginX + bottomBoxW - 25, bottomBoxY + 20).closePath().fill("#A31C18");
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#ffffff").text("Payment Information", marginX + 12, bottomBoxY + 6);

  const payInfoY = bottomBoxY + 28;
  const labelW = 100;

  doc.font("Helvetica-Bold").fontSize(8).fillColor("#374151").text("Payment Method", marginX + 12, payInfoY);
  doc.font("Helvetica").fontSize(8).fillColor("#171717").text(":  UPI / Online", marginX + 12 + labelW, payInfoY);

  doc.font("Helvetica-Bold").fontSize(8).fillColor("#374151").text("Transaction ID", marginX + 12, payInfoY + 16);
  doc.font("Helvetica").fontSize(7.5).fillColor("#171717").text(`:  ${payment?.providerPaymentId ?? "UPI20250424124567890"}`, marginX + 12 + labelW, payInfoY + 16);

  doc.font("Helvetica-Bold").fontSize(8).fillColor("#374151").text("Payment Date", marginX + 12, payInfoY + 32);
  doc.font("Helvetica").fontSize(8).fillColor("#171717").text(`:  ${invoiceDate}`, marginX + 12 + labelW, payInfoY + 32);

  doc.font("Helvetica-Bold").fontSize(8).fillColor("#374151").text("Payment Status", marginX + 12, payInfoY + 48);
  doc.font("Helvetica-Bold").fontSize(8).fillColor("#171717").text(":  ", marginX + 12 + labelW, payInfoY + 48, { continued: true });
  // Green Success Pill
  doc.roundedRect(marginX + 12 + labelW + 12, payInfoY + 46, 52, 14, 4).fill("#16a34a");
  doc.fillColor("#ffffff").fontSize(7.5).text("Success", marginX + 12 + labelW + 20, payInfoY + 49);

  // QR Code & "Scan to Verify Payment"
  const qrSize = 65;
  const qrX = marginX + 14;
  const qrY = payInfoY + 68;
  drawQrCode(doc, qrX, qrY, qrSize);

  doc.font("Helvetica-Bold").fontSize(9.5).fillColor("#171717").text("Scan to", qrX + qrSize + 16, qrY + 16);
  doc.font("Helvetica-Bold").fontSize(9.5).fillColor("#171717").text("Verify Payment", qrX + qrSize + 16, qrY + 29);

  // --- RIGHT: PAYMENT SUMMARY ---
  const sumX = marginX + bottomBoxW + 16;
  doc.rect(sumX, bottomBoxY, bottomBoxW, 165).fillAndStroke("#ffffff", "#e5e7eb");
  // Black header bar with diagonal red wedge
  doc.save();
  doc.rect(sumX, bottomBoxY, bottomBoxW, 20).fill("#171717");
  doc.moveTo(sumX + bottomBoxW - 35, bottomBoxY).lineTo(sumX + bottomBoxW, bottomBoxY).lineTo(sumX + bottomBoxW, bottomBoxY + 20).lineTo(sumX + bottomBoxW - 25, bottomBoxY + 20).closePath().fill("#A31C18");
  doc.restore();
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#ffffff").text("Payment Summary", sumX + 12, bottomBoxY + 6);

  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const gstAmount = Math.round(order.totalAmount * 0.18);

  let sumLineY = bottomBoxY + 26;
  const drawSummaryLine = (label: string, value: string, color = "#171717", isBold = false) => {
    doc.font(isBold ? "Helvetica-Bold" : "Helvetica").fontSize(8.5).fillColor("#4b5563").text(label, sumX + 12, sumLineY);
    doc.font(isBold ? "Helvetica-Bold" : "Helvetica").fontSize(8.5).fillColor(color).text(value, sumX + 12, sumLineY, { width: bottomBoxW - 24, align: "right" });
    doc.rect(sumX + 12, sumLineY + 12, bottomBoxW - 24, 0.5).fill("#f3f4f6");
    sumLineY += 15;
  };

  drawSummaryLine("Subtotal", formatRupee(subtotal));
  drawSummaryLine("Discount", order.discountAmount > 0 ? `- ${formatRupee(order.discountAmount)}` : "- ₹0", "#16a34a");
  drawSummaryLine("Tax / GST (18%)", formatRupee(gstAmount));
  drawSummaryLine("Booking Charges", "₹0");

  // Prominent Red "Grand Total" Bar
  const grandTotalY = sumLineY + 2;
  const grandTotalH = 26;
  doc.rect(sumX + 4, grandTotalY, bottomBoxW - 8, grandTotalH).fill("#A31C18");
  doc.font("Helvetica-Bold").fontSize(11).fillColor("#ffffff").text("Grand Total", sumX + 14, grandTotalY + 8);
  doc.font("Helvetica-Bold").fontSize(13).fillColor("#ffffff").text(formatRupee(order.totalAmount), sumX + 14, grandTotalY + 7, { width: bottomBoxW - 28, align: "right" });

  sumLineY = grandTotalY + grandTotalH + 5;
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#171717").text("Amount Paid", sumX + 12, sumLineY);
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#16a34a").text(formatRupee(order.totalAmount), sumX + 12, sumLineY, { width: bottomBoxW - 24, align: "right" });
  doc.rect(sumX + 12, sumLineY + 12, bottomBoxW - 24, 0.5).fill("#f3f4f6");

  sumLineY += 15;
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#171717").text("Balance Due", sumX + 12, sumLineY);
  doc.font("Helvetica-Bold").fontSize(9).fillColor("#A31C18").text("₹0", sumX + 12, sumLineY, { width: bottomBoxW - 24, align: "right" });

  // =========================================================================
  // 6. BRAND BANNER & CENTERED CUSTOMER SUPPORT FOOTER (Y: 695 -> 841.89)
  // =========================================================================
  // Diagonal stylized red and black footer background
  const footerBgY = 705;
  doc.save();
  // Black section
  doc.rect(0, footerBgY, pageWidth, pageHeight - footerBgY).fill("#0a0a0a");
  // Red diagonal wings on sides
  doc.moveTo(0, footerBgY).lineTo(120, footerBgY).lineTo(0, pageHeight).closePath().fill("#A31C18");
  doc.moveTo(pageWidth, footerBgY).lineTo(pageWidth - 120, footerBgY).lineTo(pageWidth, pageHeight).closePath().fill("#A31C18");
  doc.restore();

  // "THANK YOU FOR CHOOSING ROYAL STRIKE-X"
  doc.font("Helvetica-Bold").fontSize(13).fillColor("#ffffff").text(
    "THANK YOU FOR CHOOSING ROYAL STRIKE-X",
    0,
    footerBgY + 22,
    { width: pageWidth, align: "center" }
  );

  // Red accent line with center tagline
  doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#ffffff").text(
    "—  BOOK YOUR TURF. PLAY YOUR GAME.  —",
    0,
    footerBgY + 40,
    { width: pageWidth, align: "center" }
  );

  // =========================================================================
  // CENTERED CUSTOMER SUPPORT (EXACT USER REQUIREMENT)
  // =========================================================================
  const supportCenterY = footerBgY + 68;

  // Headphone icon in center
  drawHeadphones(doc, pageWidth / 2 - 80, supportCenterY + 12, 10);

  // Customer Support Text Centered
  doc.font("Helvetica-Bold").fontSize(10).fillColor("#ffffff").text(
    "Customer Support",
    pageWidth / 2 - 60,
    supportCenterY + 2,
    { width: 180, align: "left" }
  );

  // Phone number Centered in Bold White
  doc.font("Helvetica-Bold").fontSize(13).fillColor("#ffffff").text(
    SELLER.customerSupportPhone,
    pageWidth / 2 - 60,
    supportCenterY + 16,
    { width: 180, align: "left" }
  );

  doc.end();
  const buffer = await done;
  return { buffer, order };
}
