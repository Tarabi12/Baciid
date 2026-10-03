/**
 * TimeSheet Accountant plan tiers (as configured in the product). Presented on
 * the corporate site; the application itself remains a separate system.
 */

export type TimesheetPlan = {
  id: string;
  name: string;
  subtitle: string;
  priceMonthly: number;
  priceYearly: number;
  recommended?: boolean;
  stats: { label: string; value: string }[];
  modules: string[];
  capabilities: string[];
};

export const timesheetPlans: TimesheetPlan[] = [
  {
    id: "starter",
    name: "Starter",
    subtitle: "For a single shop getting organized.",
    priceMonthly: 10,
    priceYearly: 100,
    stats: [
      { label: "Users", value: "2" },
      { label: "Branches", value: "1" },
      { label: "Warehouses", value: "1" },
      { label: "Products", value: "1,000" },
      { label: "Customers", value: "2,000" },
      { label: "Suppliers", value: "500" },
      { label: "Storage", value: "1 GB" },
    ],
    modules: [
      "Dashboard: basic",
      "Sales / POS: core",
      "Inventory: basic",
      "Purchasing: advanced",
      "CRM: basic",
      "Accounting: basic",
      "Reports: basic",
      "Notifications: basic",
    ],
    capabilities: ["Barcode"],
  },
  {
    id: "growth",
    name: "Growth",
    subtitle: "For a growing business with a few locations.",
    priceMonthly: 22,
    priceYearly: 220,
    recommended: true,
    stats: [
      { label: "Users", value: "10" },
      { label: "Branches", value: "3" },
      { label: "Warehouses", value: "5" },
      { label: "Products", value: "10,000" },
      { label: "Customers", value: "10,000" },
      { label: "Suppliers", value: "2,500" },
      { label: "Storage", value: "5 GB" },
    ],
    modules: [
      "Dashboard: advanced",
      "Sales / POS: advanced",
      "Inventory: advanced",
      "Purchasing: advanced",
      "CRM: advanced",
      "Accounting: advanced",
      "HR: basic",
      "Repair & Service: advanced",
      "Reports: advanced",
      "Notifications: advanced",
    ],
    capabilities: ["Barcode", "QR Code", "Multi-Warehouse", "Batch Tracking"],
  },
  {
    id: "pro",
    name: "Pro",
    subtitle: "For larger operations that need everything.",
    priceMonthly: 45,
    priceYearly: 450,
    stats: [
      { label: "Users", value: "Unlimited" },
      { label: "Branches", value: "Unlimited" },
      { label: "Warehouses", value: "Unlimited" },
      { label: "Products", value: "Unlimited" },
      { label: "Customers", value: "Unlimited" },
      { label: "Suppliers", value: "Unlimited" },
      { label: "Storage", value: "20 GB" },
    ],
    modules: [
      "Dashboard: analytics",
      "Sales / POS: offline",
      "Inventory: enterprise",
      "Purchasing: advanced",
      "CRM: advanced",
      "Accounting: full",
      "HR: advanced",
      "Repair & Service: full",
      "Reports: full",
      "Notifications: automation",
      "Asset & Maintenance: full",
      "Task Management: full",
      "Staff & User Chat: full",
      "AI Assistant: full",
    ],
    capabilities: [
      "Barcode",
      "QR Code",
      "Multi-Warehouse",
      "Batch Tracking",
      "Serial Tracking",
      "Offline POS",
      "AI Features",
    ],
  },
];
