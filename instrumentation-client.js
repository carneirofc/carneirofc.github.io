// Next runs this file in the browser before any app code.
import { config } from "zod";

// Zod 4 compiles object parsers with `new Function`, and probes for it when a
// schema is built. The CSP (ADR 0014) blocks that and Zod falls back, but every
// page view would still log a violation. This skips the probe.
config({ jitless: true });
