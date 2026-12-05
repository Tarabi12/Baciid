import { site } from "@/lib/site";
import { esc, p, portalLink, renderEmail, siteLink } from "./layout";

/** headers: extra email headers (e.g. List-Unsubscribe); replyTo: overrides the default reply address. */
export type EmailMessage = { to: string; subject: string; html: string; text?: string; headers?: Record<string, string>; replyTo?: string };

const sign = `\n\n— The ${site.name} team\n${site.url}`;

export function testEmail(to: string): EmailMessage {
  return {
    to,
    subject: `${site.name} email test`,
    text: `This is a test email from ${site.name}. If you received it, email delivery is working.${sign}`,
    html: renderEmail({
      preheader: "Transactional email is set up correctly.",
      title: "Email delivery is working",
      body: p(`This is a test message from ${esc(site.name)}. If it reached your inbox, order, payment and support emails will too.`),
    }),
  };
}

export function accountCreatedEmail(x: { to: string; name: string; password: string }): EmailMessage {
  return {
    to: x.to,
    subject: `Your ${site.name} client account is ready`,
    text: `Hi ${x.name}, your client account is ready.\n\nEmail: ${x.to}\nTemporary password: ${x.password}\n\nSign in at ${portalLink("/login")} and change your password under Account → Security.${sign}`,
    html: renderEmail({
      preheader: "Sign in to manage your websites, domains and invoices.",
      title: `Welcome to ${site.name}, ${x.name}`,
      body:
        p("Your client account is ready. From your client area you can manage your websites, domains, invoices and support tickets in one place.") +
        p("Use these details to sign in for the first time:"),
      details: [
        ["Email", x.to],
        ["Temporary password", x.password],
      ],
      cta: { label: "Sign in to your client area", href: portalLink("/login") },
      after: p(`For your security, change this password after signing in under <b>Account → Security</b>.`),
    }),
  };
}

export function orderPlacedEmail(x: { to: string; orderNumber: string; amount: string; method: string }): EmailMessage {
  return {
    to: x.to,
    subject: `Order ${x.orderNumber} received — payment details inside`,
    text: `Thank you for your order ${x.orderNumber} (${x.amount}).\n\nPay with ${x.method}, then add the transaction reference on your invoice: ${portalLink("/invoices")}\nWe activate your service as soon as the payment is confirmed.${sign}`,
    html: renderEmail({
      preheader: `Complete your ${x.method} payment to activate your service.`,
      title: "Thank you for your order",
      body: p("We've received your order. Complete the payment below and we'll activate your service as soon as it's confirmed."),
      details: [
        ["Order", x.orderNumber],
        ["Amount due", x.amount],
        ["Payment method", x.method],
      ],
      cta: { label: "View invoice and pay", href: portalLink("/invoices") },
      after: p(
        `After paying, open the invoice and enter your <b>transaction reference</b> so our team can confirm it quickly.`,
      ),
    }),
  };
}

export function paymentConfirmedEmail(x: { to: string; orderNumber: string }): EmailMessage {
  return {
    to: x.to,
    subject: `Payment confirmed — order ${x.orderNumber}`,
    text: `Your payment for order ${x.orderNumber} is confirmed and your service is now active.\nManage it here: ${portalLink("/websites")}${sign}`,
    html: renderEmail({
      preheader: "Your payment is confirmed and your service is active.",
      title: "You're all set",
      body: p("We've confirmed your payment and your service is now active. Thank you for choosing Baciid."),
      details: [
        ["Order", x.orderNumber],
        ["Status", "Paid · Active"],
      ],
      cta: { label: "Go to your client area", href: portalLink("/websites") },
      after: p("Hosting is set up by our team shortly after payment. You'll see server details on your Websites page as soon as it's ready."),
    }),
  };
}

export function ticketReplyEmail(x: { to: string; ticketNumber: string; subject: string }): EmailMessage {
  return {
    to: x.to,
    subject: `Re: ${x.subject} [${x.ticketNumber}]`,
    text: `Our support team replied to your ticket ${x.ticketNumber} (${x.subject}).\nRead and reply: ${portalLink("/support")}${sign}`,
    html: renderEmail({
      preheader: `New reply on ticket ${x.ticketNumber}.`,
      title: "We've replied to your ticket",
      body: p("Our support team has replied to your ticket. Open it in your client area to read the reply and respond."),
      details: [
        ["Ticket", x.ticketNumber],
        ["Subject", x.subject],
      ],
      cta: { label: "View the reply", href: portalLink("/support") },
    }),
  };
}

export function contactReceivedEmail(x: { to: string; name: string }): EmailMessage {
  return {
    to: x.to,
    subject: `We've received your message — ${site.name}`,
    text: `Hi ${x.name}, thanks for contacting ${site.name}. A member of our team will get back to you shortly.${sign}`,
    html: renderEmail({
      preheader: "A member of our team will get back to you shortly.",
      title: `Thanks for reaching out, ${x.name}`,
      body:
        p(`We've received your message and a member of the ${esc(site.name)} team will get back to you shortly.`) +
        p("In the meantime, you can learn more about what we do:"),
      cta: { label: "Explore our services", href: siteLink("/solutions") },
    }),
  };
}

/** To the team: someone filled in a website form (contact or demo request). */
export function inquiryNotifyEmail(x: {
  to: string;
  source: "contact" | "demo";
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  service?: string | null;
  message: string;
  reviewUrl: string;
}): EmailMessage {
  const form = x.source === "demo" ? "Demo request" : "Contact form";
  const page = x.source === "demo" ? "baciid.com/request-demo" : "baciid.com/contact";
  const details: [string, string][] = [
    ["Form", `${form} (${page})`],
    ["Name", x.name],
    ["Email", x.email],
    ...(x.phone ? [["Phone", x.phone] as [string, string]] : []),
    ...(x.company ? [["Company", x.company] as [string, string]] : []),
    ...(x.service && x.source === "contact" ? [["Interested in", x.service] as [string, string]] : []),
  ];
  const quote = `<div style="margin:0 0 20px;padding:14px 16px;border-left:3px solid #7d00fa;background:#f8f8fa;font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;font-size:14px;line-height:1.6;color:#3d3b42">${esc(x.message).replace(/\n/g, "<br>")}</div>`;
  return {
    to: x.to,
    // Replying answers the person who filled in the form.
    replyTo: x.email,
    subject: `[${form}] ${x.name}${x.company ? `, ${x.company}` : ""}`,
    text:
      `${form} from ${page}\n\n` +
      details.map(([k, v]) => `${k}: ${v}`).join("\n") +
      `\n\n${x.message}\n\nReply to this email to answer ${x.name}.\nOpen in admin: ${x.reviewUrl}`,
    html: renderEmail({
      preheader: `${x.name} sent the ${form.toLowerCase()} on baciid.com`,
      title: x.source === "demo" ? "New demo request" : "New message from the contact form",
      body: p(`Reply to this email to answer ${esc(x.name)} directly.`),
      details,
      after:
        quote +
        p(`<a href="${x.reviewUrl}" style="color:#7d00fa;font-weight:600;text-decoration:none">Open in admin →</a> to mark it in progress or closed.`),
      footnote: `Sent because someone filled in the ${form.toLowerCase()} on baciid.com.`,
    }),
  };
}

export function newsletterWelcomeEmail(x: { to: string; token: string }): EmailMessage {
  const base = site.url.replace(/\/$/, "");
  const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${encodeURIComponent(x.token)}`;
  // One-click unsubscribe (RFC 8058): Gmail and Yahoo expect it on mailing-list
  // email, and mail without it is far more likely to land in spam.
  const oneClickUrl = `${base}/api/newsletter/unsubscribe?token=${encodeURIComponent(x.token)}`;
  return {
    to: x.to,
    subject: `Welcome to ${site.name}`,
    text:
      `Thanks for subscribing to ${site.name}.\n\n` +
      `We write about accounting, business systems and getting your company online, with practical guides for businesses in Somalia. You'll hear from us when there is something worth reading, at most a couple of times a month.\n\n` +
      `Latest guides: ${base}/resources\n\n` +
      `Unsubscribe: ${unsubscribeUrl}${sign}`,
    headers: {
      "List-Unsubscribe": `<${oneClickUrl}>, <mailto:${site.email}?subject=Unsubscribe>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    html: renderEmail({
      preheader: "Practical guides on accounting, business systems and getting online.",
      title: "Thanks for subscribing",
      body:
        p("We write about accounting, business systems and getting your company online, with practical guides for businesses in Somalia.") +
        p("You'll hear from us when there is something worth reading, at most a couple of times a month. In the meantime, our latest guides are on the website."),
      cta: { label: "Read the latest guides", href: siteLink("/resources") },
      footnote: `You're receiving this because you subscribed at baciid.com. <a href="${unsubscribeUrl}" style="color:#a19ea8;text-decoration:underline">Unsubscribe</a>`,
    }),
  };
}
