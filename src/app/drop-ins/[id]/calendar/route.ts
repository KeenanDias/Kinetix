import { siteConfig } from "@/lib/config";
import { getPublicSession } from "@/lib/sessions";

/** "Add to calendar" for any phone or computer: a one-event .ics file for a published session. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getPublicSession(id);
  if (!s) return new Response("Session not found", { status: 404 });

  const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  // iCalendar text: escape backslashes, commas and semicolons; newlines become "\n".
  const text = (v: string) => v.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kinetix Volleyball//Drop-ins//EN",
    "BEGIN:VEVENT",
    `UID:${s.id}@kinetix`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(s.starts_at)}`,
    `DTEND:${stamp(s.ends_at)}`,
    `SUMMARY:${text(`Kinetix volleyball drop-in (${s.code})`)}`,
    `LOCATION:${text(`${s.venue_name}, ${s.venue_address}`)}`,
    `DESCRIPTION:${text(`Your court and arrival info come by email once your spot is confirmed. ${siteConfig.siteUrl}/#schedule`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="kinetix-${s.code}.ics"`,
    },
  });
}
