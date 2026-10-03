import type { IconName } from "@/components/ui/icon";

export type TimesheetSolution = {
  name: string;
  icon: IconName;
  description: string;
};

export type TimesheetCapability = {
  name: string;
  icon: IconName;
  description: string;
};

/** Solution categories in the TimeSheet Accountant product family. */
export const timesheetSolutions: TimesheetSolution[] = [
  {
    name: "Retail",
    icon: "store",
    description:
      "Sales, purchasing, inventory, customers, suppliers, cash, accounting, and reporting.",
  },
  {
    name: "Restaurants",
    icon: "restaurant",
    description:
      "Sales, purchasing, inventory, expenses, payroll, and financial reporting for hospitality.",
  },
  {
    name: "Real Estate",
    icon: "building",
    description:
      "Property, customer, transaction, income, expense, and financial management workflows.",
  },
  {
    name: "Customized Business Systems",
    icon: "puzzle",
    description:
      "Systems designed around specific operations, workflows, reporting, and structure.",
  },
];

/** Core platform capabilities across the product family. */
export const timesheetCapabilities: TimesheetCapability[] = [
  {
    name: "Accounting & Finance",
    icon: "wallet",
    description: "General accounting, income & expenses, receivables, payables, and reporting.",
  },
  {
    name: "Sales & Invoicing",
    icon: "receipt",
    description: "Customers, sales, invoices, receipts, and payment tracking.",
  },
  {
    name: "Purchasing",
    icon: "cart",
    description: "Suppliers, purchase records, purchasing activity, and payments.",
  },
  {
    name: "Inventory",
    icon: "boxes",
    description: "Products, stock monitoring, stock movement, and inventory records.",
  },
  {
    name: "Payroll",
    icon: "users",
    description: "Employee records, salary management, payroll processing, and reporting.",
  },
  {
    name: "Business Reporting",
    icon: "chart",
    description: "Dashboards, financial, sales, and expense reports for management information.",
  },
];

/** The business cycle the product supports. */
export const businessCycle = [
  "Record",
  "Manage",
  "Monitor",
  "Analyze",
  "Decide",
  "Grow",
] as const;
