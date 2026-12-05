// Development only: preview transactional emails in the browser without sending.
// http://localhost:3000/api/dev/email-preview?t=order
import * as t from "@/lib/email/templates";

const samples = {
  test: () => t.testEmail("you@example.com"),
  account: () => t.accountCreatedEmail({ to: "amina@example.com", name: "Amina", password: "Xk7pQ2mLr9Tz" }),
  order: () => t.orderPlacedEmail({ to: "amina@example.com", orderNumber: "ORD-MG8K2X41", amount: "$59.00", method: "EVC Plus" }),
  paid: () => t.paymentConfirmedEmail({ to: "amina@example.com", orderNumber: "ORD-MG8K2X41" }),
  ticket: () => t.ticketReplyEmail({ to: "amina@example.com", ticketNumber: "TKT-MG8L1Q22", subject: "Email not receiving" }),
  contact: () => t.contactReceivedEmail({ to: "amina@example.com", name: "Amina" }),
  inquiry: () => t.inquiryNotifyEmail({ to: "info@baciid.com", source: "demo", name: "Amina Hassan", email: "amina@example.com", phone: "0615000000", company: "Hassan Traders", service: "Demo: Timesheet Accountant", message: "Demo request for: Timesheet Accountant\nIndustry: Retail\nTeam size: 6-20\nNotes: We have three shops in Mogadishu.", reviewUrl: "https://manage.baciid.com/inquiries?form=demo" }),
  newsletter: () => t.newsletterWelcomeEmail({ to: "amina@example.com", token: "sample" }),
};

export function GET(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const key = (new URL(req.url).searchParams.get("t") ?? "order") as keyof typeof samples;
  const msg = (samples[key] ?? samples.order)();
  // Use local assets so the logo shows before it's deployed.
  const html = msg.html.replaceAll("https://baciid.com/email/", "/email/");
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
