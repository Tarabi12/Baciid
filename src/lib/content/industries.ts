import type { IconName } from "@/components/ui/icon";

export type Industry = {
  name: string;
  icon: IconName;
  description: string;
};

export const industries: Industry[] = [
  {
    name: "Retail & Trading",
    icon: "store",
    description:
      "Sales, purchasing, inventory, and cash flow connected to an organized accounting core.",
  },
  {
    name: "Restaurants & Hospitality",
    icon: "restaurant",
    description:
      "Operations, inventory, expenses, and payroll aligned with clear financial reporting.",
  },
  {
    name: "Real Estate",
    icon: "building",
    description:
      "Structured property, customer, transaction, income, and expense management.",
  },
  {
    name: "SMEs & Growing Enterprises",
    icon: "rocket",
    description:
      "Standardized processes and systems that scale as the business grows.",
  },
  {
    name: "Professional & Service Businesses",
    icon: "briefcase",
    description:
      "Digital presence, financial discipline, and reporting built around service delivery.",
  },
  {
    name: "Customized Requirements",
    icon: "puzzle",
    description:
      "Tailored digital and financial solutions for organizations with specific needs.",
  },
];
