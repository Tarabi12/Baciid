"use server";

import { db } from "@/lib/db";
import { sendMail, contactReceivedEmail } from "@/lib/email";
import { notifyTeamOfInquiry } from "@/lib/inquiries";

export type DemoState = { error?: string; success?: boolean } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function requestDemoAction(_prev: DemoState, formData: FormData): Promise<DemoState> {
  const get = (k: string) => String(formData.get(k) ?? "").trim();

  const name = get("name");
  const email = get("email").toLowerCase();
  const company = get("company");
  const jobTitle = get("jobTitle");
  const phone = get("phone");
  const contactMethod = get("contactMethod");
  const industry = get("industry");
  const country = get("country");
  const website = get("website");
  const product = get("product");
  const teamSize = get("teamSize");
  const preferredDate = get("preferredDate");
  const preferredTime = get("preferredTime");
  const notes = get("message");

  if (!name) return { error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (!product) return { error: "Please choose what you'd like a demo of." };

  const message = [
    `Demo request for: ${product}`,
    jobTitle && `Job title: ${jobTitle}`,
    industry && `Industry: ${industry}`,
    country && `Country: ${country}`,
    website && `Website: ${website}`,
    teamSize && `Team size: ${teamSize}`,
    contactMethod && `Preferred contact: ${contactMethod}`,
    (preferredDate || preferredTime) && `Preferred time: ${[preferredDate, preferredTime].filter(Boolean).join(" ")}`,
    notes && `Notes: ${notes}`,
  ]
    .filter(Boolean)
    .join("\n");

  const inquiry = {
    source: "demo" as const,
    name,
    company: company || null,
    email,
    phone: phone || null,
    service: `Demo: ${product}`,
    message,
  };

  try {
    await db.contactInquiry.create({ data: inquiry });
  } catch {
    return { error: "Something went wrong. Please try again shortly." };
  }

  // Tell the team (Admin → Inquiries → Demo requests), and acknowledge the visitor.
  await Promise.all([notifyTeamOfInquiry(inquiry), sendMail(contactReceivedEmail({ to: email, name }))]);
  return { success: true };
}
