import { z } from "zod";

export const THEME_COOKIE = "carneirofc-theme";

/** Print, night and comic. The first two keep the names old cookies hold. */
export const themeSchema = z.enum(["light", "dark", "comic"]);
export type Edition = z.infer<typeof themeSchema>;

/** Set to "paused" by the pause button next to the picker; absent while pictures turn. */
export const PICTURES_COOKIE = "carneirofc-pictures";

/** Follows the cookie's value when writing it; shared like the pattern below. */
export const THEME_COOKIE_ATTRIBUTES = "; Path=/; Max-Age=31536000; SameSite=Lax";

/** Matches the theme cookie's value; shared by the init script and the picker. */
export const THEME_COOKIE_PATTERN = `(?:^|; )${THEME_COOKIE}=(${themeSchema.options.join("|")})(?:;|$)`;
