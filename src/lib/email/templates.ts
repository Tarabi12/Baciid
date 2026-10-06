import { site } from "@/lib/site";
import { esc, p, portalLink, renderEmail, siteLink } from "./layout";

export type EmailMessage = { to: string; subject: string; html: string; text?: string };

const sign = `\n\n— The ${site.name} team\n${site.url}`;

export function testEmail(to: string): EmailMessage {
  return {
    to,
    subject: `${site.name} email test`,
    text: `This is a test email from ${site.name}. If you received it, email delivery is working.${sign}`,
    html: renderEmail({
      preheader: "Transactional email is set up correctly.",
      eyebrow: "System",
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
      eyebrow: "Welcome",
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
      eyebrow: "Order received",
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
      eyebrow: "Payment confirmed",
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
      eyebrow: "Support",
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
      eyebrow: "Message received",
      title: `Thanks for reaching out, ${x.name}`,
      body:
        p(`We've received your message and a member of the ${esc(site.name)} team will get back to you shortly.`) +
        p("In the meantime, you can learn more about what we do:"),
      cta: { label: "Explore our services", href: siteLink("/solutions") },
    }),
  };
}

export function newsletterWelcomeEmail(x: { to: string; unsubscribeUrl: string }): EmailMessage {
  return {
    to: x.to,
    subject: `You're subscribed to ${site.name} updates`,
    text: `Thanks for subscribing to ${site.name}. We'll send occasional updates on business technology, accounting and hosting — no more than a couple of emails a month.\nUnsubscribe any time: ${x.unsubscribeUrl}${sign}`,
    html: renderEmail({
      preheader: "Practical notes for growing businesses, a couple of times a month.",
      eyebrow: "Newsletter",
      title: "Thanks for subscribing",
      body:
        p("You're now on the Baciid mailing list. Expect short, practical notes on accounting, business systems and getting your company online — plus news when we launch something new.") +
        p("No more than a couple of emails a month."),
      cta: { label: "Read our latest articles", href: siteLink("/resources") },
      footnote: `You're receiving this because you subscribed at baciid.com. <a href="${x.unsubscribeUrl}" style="color:#a1a1aa">Unsubscribe</a>`,
    }),
  };
}
