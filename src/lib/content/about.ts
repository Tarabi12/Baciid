import type { IconName } from "@/components/ui/icon";

export const vision =
  "A Somalia where every business, whatever its size, has the systems, financial clarity, and digital strength to compete with the best in the world.";

export const mission =
  "To build the foundations businesses grow on. We design and run the technology, keep the books, shape the brand, and host the platforms, delivering each with the discipline of a professional firm and the commitment of a long-term partner.";

export type Value = { name: string; icon: IconName; description: string };

export const coreValues: Value[] = [
  { name: "Reliability", icon: "shield-check", description: "We deliver solutions businesses can depend on." },
  { name: "Integrity", icon: "lock", description: "We protect trust, accuracy, and professional standards." },
  { name: "Simplicity", icon: "sparkles", description: "We make complex business needs easier to manage." },
  { name: "Customer Focus", icon: "target", description: "We design around real customer needs." },
  { name: "Innovation", icon: "lightbulb", description: "We continuously improve our solutions." },
  { name: "Professionalism", icon: "briefcase", description: "We value quality, accountability, and responsible execution." },
];

export type ApproachStep = { title: string; description: string };

/** Our Approach, Discover → Assess → Design → Build/Deliver → Implement → Support → Improve */
export const approachSteps: ApproachStep[] = [
  { title: "Discover", description: "Understand the business, its goals, and how it works today." },
  { title: "Assess", description: "Identify gaps, priorities, and the right scope of work." },
  { title: "Design", description: "Shape a practical solution around real workflows." },
  { title: "Build / Deliver", description: "Develop, configure, and prepare the solution." },
  { title: "Implement", description: "Migrate data, train teams, and go live." },
  { title: "Support", description: "Stay available as the business operates day to day." },
  { title: "Improve", description: "Refine and extend as needs evolve." },
];

export const whatWeSolve: string[] = [
  "Manual and disconnected business processes.",
  "Limited visibility over financial and operational performance.",
  "Outdated or weak digital presence.",
  "The need for reliable websites and business platforms.",
  "The need for professional financial review, audit, and account closing.",
];

export type WhyPoint = { title: string; icon: IconName; description: string };

export const whyBaciid: WhyPoint[] = [
  { title: "Integrated perspective", icon: "layers", description: "Technology, finance, and brand handled with one connected view." },
  { title: "Practical solutions", icon: "target", description: "Built around the way businesses actually work, not added complexity." },
  { title: "Local market understanding", icon: "compass", description: "Solutions shaped for businesses in Somalia and the wider region." },
  { title: "Scalable services", icon: "rocket", description: "Services that grow with the business, from starter to enterprise." },
  { title: "Professional delivery", icon: "shield-check", description: "Quality, accountability, and responsible execution on every engagement." },
  { title: "Long-term support", icon: "support", description: "A partner that stays available well beyond go-live." },
];
