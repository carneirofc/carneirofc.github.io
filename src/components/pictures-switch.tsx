import { LuPause, LuPlay } from "react-icons/lu";

/**
 * Stops and starts the timed change of pictures. Like the edition picker it is
 * drawn from an attribute of <html>, set before first paint; the script in
 * site-shell.tsx answers it. The label is what a press does: both are in the
 * page and CSS shows one, so there is no `aria-pressed` to contradict it.
 */
export function PicturesSwitch({ pause, play }: { pause: string; play: string }) {
  return (
    <button type="button" className="panel pictures-switch">
      <span className="when-turning" title={pause}>
        <LuPause aria-hidden />
        <span className="sr-only">{pause}</span>
      </span>
      <span className="when-paused" title={play}>
        <LuPlay aria-hidden />
        <span className="sr-only">{play}</span>
      </span>
    </button>
  );
}
