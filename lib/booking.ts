import "server-only";
import { z } from "zod";

const organizer = "regi.gouale@igger.dev";
const origin = "https://mail.igger.dev";
const calendars = "urn:ietf:params:jmap:calendars";
const halfHour = 30 * 60_000;
const zone = "Europe/Paris";
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit" });

const localDateTime = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, dateStyle: "short", timeStyle: "medium" });

export function scheduledSlots(now: number) {
  const starts: number[] = [];
  for (let t = (Math.floor(now / halfHour) + 1) * halfHour; t < now + 28 * 86400_000; t += halfHour) {
    const parts = Object.fromEntries(clock.formatToParts(t).map(part => [part.type, part.value]));
    if (["Mon","Tue","Wed","Thu"].includes(parts.weekday) && Number(parts.hour) >= 14 && Number(parts.hour) < 17) starts.push(t);
  }
  return starts;
}

async function connect() {
  const password = process.env.STALWART_BOOKING_PASSWORD;
  if (!password) throw Error("Agenda non configuré");
  const headers = { Authorization: "Basic " + Buffer.from(organizer + ":" + password).toString("base64"), "Content-Type": "application/json" };
  const request = async (url: string, body?: unknown) => {
    const response = await fetch(url, { method: body ? "POST" : "GET", headers,
      body: body ? JSON.stringify(body) : undefined, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw Error("Agenda indisponible");
    return response.json();
  };
  const session = await request(origin + "/jmap/session");
  const accountId = session.primaryAccounts?.[calendars];
  if (!accountId || session.username?.toLowerCase() !== organizer || new URL(session.apiUrl).origin !== origin) throw Error("Compte de calendrier indisponible");
  return async (method: string, args: Record<string, unknown>) => {
    const result = await request(session.apiUrl, { using: ["urn:ietf:params:jmap:core", calendars],
      methodCalls: [[method, { accountId, ...args }, "booking"]] });
    const [name, data] = result.methodResponses[0];
    if (name !== method) throw Error(data.type === "stateMismatch" ? "Créneau à revérifier" : "Agenda indisponible");
    return data;
  };
}

const interval = z.object({ utcStart: z.iso.datetime(), utcEnd: z.iso.datetime(), status: z.string().nullish(), freeBusyStatus: z.string().nullish() });
async function availability(call: Awaited<ReturnType<typeof connect>>, starts: number[]) {
  // Read the event state first: a concurrent calendar change invalidates the subsequent conditional write.
  const snapshot = await call("CalendarEvent/get", { ids: [], properties: ["id"] });
  if (typeof snapshot.state !== "string") throw Error("État du calendrier indisponible");
  const filter = { after: localDateTime.format(starts[0]).replace(" ", "T"), before: localDateTime.format(starts[starts.length-1] + halfHour).replace(" ", "T") };
  const busy: [number, number][] = [];
  let position = 0;
  while (true) {
    const page = await call("CalendarEvent/query", { filter, expandRecurrences: true, timeZone: zone, calculateTotal: true, position, limit: 32 });
    if (!Array.isArray(page.ids) || !Number.isInteger(page.total) || page.position !== position) throw Error("Lecture incomplète");
    if (page.ids.length) {
      const events = await call("CalendarEvent/get", { ids: page.ids, timeZone: zone, properties: ["id","utcStart","utcEnd","status","freeBusyStatus"] });
      if (events.state !== snapshot.state || events.list.length !== page.ids.length) throw Error("Le calendrier a changé");
      for (const event of interval.array().parse(events.list)) {
        if (event.status !== "cancelled" && event.freeBusyStatus !== "free") busy.push([Date.parse(event.utcStart), Date.parse(event.utcEnd)]);
      }
    }
    position += page.ids.length;
    if (position >= page.total) break;
    if (!page.ids.length) throw Error("Lecture incomplète");
  }
  return { state: snapshot.state, free: starts.filter(t => !busy.some(([from,to]) => from < t + halfHour && to > t)) };
}

export async function listSlots() {
  return (await availability(await connect(), scheduledSlots(Date.now()))).free;
}

export async function reserve(start: number, name: string, email: string) {
  if (!scheduledSlots(Date.now()).includes(start)) return false;
  const call = await connect();
  const { list } = await call("Calendar/get", { properties: ["id","isDefault"] });
  const calendar = list.find((c: {isDefault: boolean}) => c.isDefault);
  if (!calendar) throw Error("Agenda principal indisponible");
  const { free, state } = await availability(call, [start]);
  if (!free.length || start <= Date.now()) return false;
  const event = { "@type":"Event", uid: crypto.randomUUID(), calendarIds: { [calendar.id]: true },
    title: "Rendez-vous IGGER · " + name, description: "Contact : " + email,
    start: new Date(start).toISOString().slice(0,19), timeZone: "Etc/UTC", duration: "PT30M", freeBusyStatus: "busy" };
  const saved = await call("CalendarEvent/set", { ifInState: state, create: { booking: event } });
  if (!saved.created?.booking?.id) throw Error("Réservation non confirmée");
  return event.uid;
}
