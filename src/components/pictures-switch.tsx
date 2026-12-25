import { LuPause, LuPlay } from "react-icons/lu";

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
