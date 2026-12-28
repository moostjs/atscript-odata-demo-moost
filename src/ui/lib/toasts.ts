// The outcome of every save and action, in the service's words where it sent some.
import { ClientError, TransportError, VersionMismatchError, type TDbActionTargetSummary } from "@atscript/db-client";
import type { ActionResult, TVueTableActionInfo } from "@atscript/vue-table";
import { useAppToasts } from "@vunor/vue";

const { create } = useAppToasts(); // @vunor/vue's toasts, shown by <VuAppToasts> in App.vue

/** A toast in a tone, `good`, `bad` or `calm`; failures stay until dismissed. */
export function toast(tone: "good" | "bad" | "calm", title: string, message = ""): void {
  create({ title, message, class: tone, duration: tone === "bad" ? Infinity : 5000 });
}

/** An error's message, with the messages by row or field the service sent with it. */
export function errorText(error: unknown): string {
  if (error instanceof VersionMismatchError) return "Changed by someone else in the meantime. Look at it and try again.";
  if (error instanceof TransportError) return "The service is not answering. Try again in a minute.";
  const lines = error instanceof ClientError ? error.errors.map((e) => e.message) : [];
  return [...new Set([error instanceof Error ? error.message : String(error), ...lines])].join(" · ");
}

/** A table action settled: what ran, what the service said, which rows it skipped or refused. */
export function actionToast(action: TVueTableActionInfo, result: ActionResult): void {
  const label = action.label ?? action.name;
  if (!result.ok && action.inputForm) return; // its dialog stays open and shows why
  if (!result.ok) return toast("bad", `${label} failed`, errorText(result.error));
  if (result.kind === "backend") outcomeToast(label, (result.target?.summary ?? result.data) as Outcome, result.message);
}

export type Outcome = Partial<TDbActionTargetSummary> & { value?: unknown; message?: string };
const idOf = (entry: { id: unknown }) => Object.values(entry.id as object).join("/");

/** One line per row the service refused, one per reason rows were skipped for: "Ship: 3 of 4 done". */
export function outcomeToast(label: string, data: Outcome = {}, message = data.message): void {
  const values = [data.value].flat().filter((v) => typeof v === "number" || typeof v === "string");
  const skipped = Map.groupBy(data.skipped ?? [], (row) => row.reason ?? "not available");
  const several = (data.matched ?? 0) > 1;
  const lines = [
    !several && (message ?? values.join(" · ")), // of several rows it would be the last one's
    // An error the service raised names its row; any other reason gets the row's id.
    ...(data.failed ?? []).map((row) => (row.status !== undefined ? row.reason : `${idOf(row)}: ${row.reason ?? "not run"}`)),
    ...[...skipped].map(([reason, rows]) => `Skipped ${rows.map(idOf).join(", ")}: ${reason}`),
  ];
  const title = several ? `${label}: ${data.processed} of ${data.matched} done` : label;
  toast(data.failed?.length ? "bad" : "good", title, lines.filter(Boolean).join("\n"));
}
