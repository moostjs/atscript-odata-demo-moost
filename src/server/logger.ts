// A warning or an error (Moost DB logs each failed call to the service) as one line, without its stack.
import { inspect } from "node:util";

const textOf = (arg: unknown) => (arg instanceof Error ? `${arg.name}: ${arg.message}` : typeof arg === "string" ? arg : inspect(arg, { depth: 1, breakLength: Infinity }));
const line = (...args: unknown[]) => console.error(args.map(textOf).join(" "));
const silent = () => {};

export const logger = { error: line, warn: line, log: line, info: line, debug: silent, trace: silent };
