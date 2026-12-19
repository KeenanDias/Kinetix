export const siteConfig = {
  name: "Kinetix",
  tagline: "Volleyball Drop-ins",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  timezone: process.env.NEXT_PUBLIC_TIMEZONE ?? "America/Toronto",
  hostName: process.env.NEXT_PUBLIC_HOST_NAME ?? "Harsh",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
  /** Game videos (VODs) so players can watch themselves and improve. */
  youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE_URL || "https://www.youtube.com/@kinetixvb",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info.kinetixsports@gmail.com",
  /** Players message the host here to drop out or ask for a refund before their spot is confirmed. */
  whatsapp: process.env.NEXT_PUBLIC_HOST_WHATSAPP || "+1 (437) 477-9054",
  etransfer: {
    email: process.env.NEXT_PUBLIC_ETRANSFER_EMAIL ?? "payments@kinetix.example.com",
    question: process.env.NEXT_PUBLIC_ETRANSFER_QUESTION ?? "What is the business name?",
    answer: process.env.NEXT_PUBLIC_ETRANSFER_ANSWER ?? "kinetix",
  },
} as const;

/** How long data is kept. Shown on /privacy and enforced by /api/cron/cleanup. */
export const RETENTION = {
  receiptDaysAfterSession: 30,
  dataMonthsAfterSession: 12,
} as const;

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
export const RECEIPT_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
