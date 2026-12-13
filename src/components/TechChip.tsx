import {
  siArduino, siAutodesk, siBluetooth, siCplusplus, siDocker, siEdgeimpulse, siEspressif, siEsphome,
  siGithubactions, siHomeassistant, siHomeassistantcommunitystore, siLinux, siLit, siLivekit,
  siModelcontextprotocol, siMqtt, siNvidia, siOpencv, siPython, siRos, siSvg, siTypescript, siYaml,
} from 'simple-icons';

type Icon = { path: string; hex: string };

const ICONS: Record<string, Icon> = {
  'Arduino Mega': siArduino, 'Arduino Nano': siArduino,
  BLE: siBluetooth, 'C++': siCplusplus, Docker: siDocker, 'Edge Impulse': siEdgeimpulse,
  'ESP32-C3': siEspressif, 'ESP32-S3': siEspressif, ESP8266: siEspressif, 'ESP-SR': siEspressif,
  ESPHome: siEsphome, 'Fusion 360': siAutodesk, 'GitHub Actions': siGithubactions,
  HACS: siHomeassistantcommunitystore, 'Home Assistant': siHomeassistant, 'Isaac Sim': siNvidia,
  'Linux Admin': siLinux, Lit: siLit, LiveKit: siLivekit, MCP: siModelcontextprotocol, MQTT: siMqtt,
  OpenCV: siOpencv, Python: siPython, ROS: siRos, SVG: siSvg, TypeScript: siTypescript, YAML: siYaml,
};

// Generic chip outline for parts and concepts without a brand logo (FreeRTOS, OLED, IMU, ...).
const CHIP_PATH =
  'M8 2v2H6a2 2 0 0 0-2 2v2H2v2h2v4H2v2h2v2a2 2 0 0 0 2 2h2v2h2v-2h4v2h2v-2h2a2 2 0 0 0 2-2v-2h2v-2h-2v-4h2V8h-2V6a2 2 0 0 0-2-2h-2V2h-2v2h-4V2H8Zm-2 4h12v12H6V6Zm3 3v6h6V9H9Z';

/** Brand colour, unless it is too dark to read on the navy background. */
function tint(hex: string) {
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.28 ? 'rgba(255,255,255,0.8)' : `#${hex}`;
}

function Glyph({ name, className }: { name: string; className: string }) {
  const icon = ICONS[name];
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill={icon ? tint(icon.hex) : 'rgba(255,255,255,0.45)'}>
      <path d={icon ? icon.path : CHIP_PATH} fillRule="evenodd" />
    </svg>
  );
}

export default function TechChip({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border border-white/[0.06] bg-white/[0.04] py-1.5 pl-2 pr-2.5 font-mono text-xs text-white/70 ${className}`}>
      <Glyph name={name} className="h-3.5 w-3.5 flex-none" />
      {name}
    </span>
  );
}

/** Overlapping round logo badges; each name shows as a tooltip on hover. */
export function TechStack({ names }: { names: string[] }) {
  // Names that share an icon (ESP32-S3 + ESP-SR, Servos + OLED) become one badge.
  const groups = new Map<string, string[]>();
  for (const n of names) {
    const key = ICONS[n]?.path ?? CHIP_PATH;
    groups.set(key, [...(groups.get(key) ?? []), n]);
  }
  const badges = [...groups.values()];
  return (
    <ul className="flex items-center" aria-label={`Built with ${names.join(', ')}`}>
      {badges.map((group, i) => (
        <li key={group[0]} className="group/chip relative -ml-2 first:ml-0" style={{ zIndex: badges.length - i }}>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-[#0d1526] shadow-[0_0_0_3px_#070c18] transition-transform duration-200 group-hover/chip:-translate-y-1">
            <Glyph name={group[0]} className="h-4 w-4" />
          </span>
          <span
            role="tooltip"
            className={`pointer-events-none absolute bottom-full mb-2 whitespace-nowrap ${i === 0 ? 'left-0' : 'left-1/2 -translate-x-1/2'} rounded-md border border-white/10 bg-[#0d1526] px-2 py-1 font-mono text-[0.7rem] text-white/85 opacity-0 transition-opacity duration-150 group-hover/chip:opacity-100`}
          >
            {group.join(' · ')}
          </span>
        </li>
      ))}
    </ul>
  );
}
