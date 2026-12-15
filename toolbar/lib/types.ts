export type LogKind = "error" | "warn" | "network" | "resource" | "csp";

/** A failed API call, secrets already redacted in capture.ts. Bodies are cut at 10 kB. */
export type HttpCall = {
  req: { method: string; url: string; headers: Record<string, string>; body?: string };
  res?: { status: number; statusText: string; headers: Record<string, string>; body?: string };
};
export type LogEntry = { kind: LogKind; msg: string; src?: string; stack?: string; ms?: number; t: number; path: string; http?: HttpCall };

export type WebxGlobal = {
  logs: LogEntry[];
  n: number;
  subs: Set<() => void>;
  add: (e: Omit<LogEntry, "t" | "path">) => void;
};

declare global {
  interface Window {
    __webx?: WebxGlobal;
  }
}

/** A bug on its way to Zoho Sprints (or the local queue). */
export type Draft = {
  title: string;
  note: string;
  type: "Bug" | "UI" | "Content" | "Accessibility" | "Performance" | "Security";
  priority: "Low" | "Medium" | "High";
  assignee?: string; // Zoho Sprints user id
  source: string; // which panel raised it
  target?: Target;
};

export type Target = { selector: string; snippet: string; section: string | null; rect: { x: number; y: number; w: number; h: number } };
