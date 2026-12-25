import { z } from "zod";

export const THEME_COOKIE = "carneirofc-theme";

export const themeSchema = z.enum(["light", "dark", "comic"]);
export type Edition = z.infer<typeof themeSchema>;

export const PICTURES_COOKIE = "carneirofc-pictures";

export const THEME_COOKIE_ATTRIBUTES = "; Path=/; Max-Age=31536000; SameSite=Lax";

export const THEME_COOKIE_PATTERN = `(?:^|; )${THEME_COOKIE}=(${themeSchema.options.join("|")})(?:;|$)`;
