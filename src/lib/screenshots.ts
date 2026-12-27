import { z } from "zod";

export const screenshotNameSchema = z.enum([
  "deedlit",
  "archiver-viewer",
  "devops-utils",
  "unitdeck",
  "qt-task-manager",
  "linux-diagnostics",
  "comfyhelper",
  "magi",
  "claude-sessions",
]);
export type ScreenshotName = z.infer<typeof screenshotNameSchema>;

export const THUMBNAIL = { width: 840, height: 525 };

export const screenshotFiles = (name: ScreenshotName) => ({
  full: `/screenshots/${name}.webp`,
  thumbnail: `/screenshots/${name}-thumbnail.webp`,
});
