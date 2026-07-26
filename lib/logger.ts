type LogMeta = Record<string, unknown>;

function write(level: "info" | "warn" | "error", message: string, meta: LogMeta = {}) {
  const payload = JSON.stringify({ level, message, ...meta, timestamp: new Date().toISOString() });
  if (level === "error") {
    console.error(payload);
  } else if (level === "warn") {
    console.warn(payload);
  } else {
    console.info(payload);
  }
}

export const logger = {
  info: (message: string, meta?: LogMeta) => write("info", message, meta),
  warn: (message: string, meta?: LogMeta) => write("warn", message, meta),
  error: (message: string, meta?: LogMeta) => write("error", message, meta)
};
