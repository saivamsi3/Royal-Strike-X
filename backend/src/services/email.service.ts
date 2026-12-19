/** Email notifications: booking/order confirmations. With no SMTP_HOST configured it "sends" by logging the full message to the console (dev mode). */ 
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env";

/**
 * Transactional emails (Phase 11). When SMTP_HOST is configured the mail is
 * delivered through that server; otherwise a JSON transport "sends" the mail
 * by printing the full message to the backend console (development mode), so
 * confirmation flows can be verified without SMTP credentials.
 *
 * Sending is fire-and-forget: a failed email must never break the API
 * response that triggered it, so callers get a promise that is already
 * caught and failures are logged.
 */

function createTransport(): Transporter {
  if (env.smtpHost) {
    return nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth:
        env.smtpUser && env.smtpPassword
          ? { user: env.smtpUser, pass: env.smtpPassword }
          : undefined
    });
  }
  // Development transport: renders the message and hands it back as JSON.
  return nodemailer.createTransport({ jsonTransport: true });
}

const transport = createTransport();

function formatMoney(amount: number): string {
  return `Rs ${amount.toFixed(2)}`;
}

async function send(to: string, subject: string, text: string): Promise<void> {
  try {
    const info = await transport.sendMail({
      from: env.mailFrom,
      to,
      subject,
      text
    });
    if (!env.smtpHost) {
      // Dev mode: print the full message so flows can be verified.
      const message =
        typeof (info as { message?: unknown }).message === "string"
          ? (info as { message: string }).message
          : JSON.stringify(info);
      console.log(`[email:dev] to=${to} subject="${subject}"\n${message}`);
    } else {
      console.log(`[email] sent to=${to} subject="${subject}"`);
    }
  } catch (error: unknown) {
    console.error(
      "[email] send failed:",
      error instanceof Error ? error.message : error
    );
  }
}

export async function sendBookingConfirmation(
  to: string,
  booking: {
    bookingReference: string;
    turfName: string;
    slotDate: string;
    startTime: string;
    endTime: string;
    totalPrice: number;
  }
): Promise<void> {
  await send(
    to,
    `Booking confirmed — ${booking.bookingReference}`,
    [
      "Your turf booking is confirmed!",
      "",
      `Turf: ${booking.turfName}`,
      `Date: ${booking.slotDate}`,
      `Time: ${booking.startTime} - ${booking.endTime}`,
      `Total (pay at venue): ${formatMoney(booking.totalPrice)}`,
      `Reference: ${booking.bookingReference}`,
      "",
      "Please arrive 10 minutes before your slot.",
      "",
      "ROYAL STRIKE-X - Book Your Turf. Play Your Game."
    ].join("\n")
  );
}

export async function sendOrderConfirmation(
  to: string,
  order: {
    orderReference: string;
    items: Array<{ productName: string; quantity: number; unitPrice: number }>;
    discountAmount: number;
    totalAmount: number;
  }
): Promise<void> {
  const lines = order.items.map(
    (item) =>
      `- ${item.productName} x ${item.quantity} @ ${formatMoney(item.unitPrice)}`
  );
  const totals = order.discountAmount > 0
    ? [`Discount: -${formatMoney(order.discountAmount)}`, `Total paid: ${formatMoney(order.totalAmount)}`]
    : [`Total paid: ${formatMoney(order.totalAmount)}`];
  await send(
    to,
    `Order confirmed — ${order.orderReference}`,
    [
      "Thank you for your order!",
      "",
      ...lines,
      "",
      ...totals,
      `Reference: ${order.orderReference}`,
      "",
      "ROYAL STRIKE-X - Book Your Turf. Play Your Game."
    ].join("\n")
  );
}
