import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "framer-motion";
import TechChip, { TechStack } from './TechChip';
import { fadeUpVariants, makeContainerVariants, itemVariants, sectionViewport } from '../lib/motion';

type Project = {
  title: string;
  description: string;
  technologies: string[];
  category: string;
  link?: string;
  /** Blog post about the project, linked from the detail panel. */
  post?: string;
  image?: string;
  imageAlt?: string;
  /** Muted loop: plays on hover in the card, automatically in the panel. */
  video?: string;
  highlights?: string[];
};

// The big builds: shown large, with images.
const featured: Project[] = [
  {
    title: "Pixie Desk Robot",
    post: "/post/pixie-spiking-brain",
    description: "An ESP32-S3 desk pet with an OLED face and a pan/tilt servo head. It wakes to its name offline, reacts to what is happening on my PC, and runs a small spiking neural network for its idle behaviour.",
    technologies: ["ESP32-S3", "ESP-SR", "C++", "MQTT", "Servos", "OLED"],
    category: "Robotics · Personal",
    image: "/img/pixie.webp",
    imageAlt: "Pixie, a small desk robot with an OLED face on a pan and tilt servo head, sitting on a cutting mat",
    video: "/video/pixie.mp4",
    highlights: [
      "Offline wake word and voice commands with ESP-SR MultiNet7, no cloud",
      "Moods follow my PC over MQTT (sleeping, coding, watching), and Claude Code hooks show when it is working, waiting or done",
      "An Izhikevich spiking network (128 excitatory, 32 inhibitory neurons) drives its glances, quirks and breathing LED",
      "Hears keyboard clicks through its mic; band-pass filtering rejects the noise of its own servos",
      "Remembers affection across reboots in flash",
    ],
  },
  {
    title: "Leo Rover Slope Climbing",
    description: "Real-time Bayesian optimization that tunes the rover's slip recovery from LiDAR-tracked progress. Took the Leo Rover from 7° to 25° slopes in fine sand, validated first in Isaac Sim and Gazebo digital twins.",
    technologies: ["ROS", "Python", "Bayesian Opt.", "LiDAR", "Isaac Sim"],
    link: "https://github.com/Rishi8078/Leo_rover_Gazebo",
    category: "Robotics · Research",
    image: "/img/leo-rover-sand.webp",
    imageAlt: "Leo Rover on red rocky terrain under a blue sky",
    highlights: [
      "Climbs a 25° slope in fine sand, up from 7° without the algorithm",
      "Bayesian optimization tunes the slip trigger, recovery duration and base speed while the rover drives",
      "Success scored as LiDAR-tracked progress gained per recovery manoeuvre",
      "Digital twins in NVIDIA Isaac Sim, Newton and Gazebo to validate LiDAR, IMU and camera fusion before hardware",
    ],
  },
  {
    title: "Lynxmotion Tracked Rover",
    description: "Measured how a tracked rover climbs a 90 mm sand hump with 26° faces. Built an OpenCV pipeline that calibrates two phone cameras, tracks the track geometry, pitch and speed at 240 fps, and computes slip against the encoder log.",
    technologies: ["Python", "OpenCV", "Arduino Mega", "ESP32-C3", "IMU"],
    category: "Robotics · Research",
    image: "/img/lynxmotion-sand-hump.webp",
    imageAlt: "Lynxmotion tracked rover on the sand hump, with the tracked track outline and contact points drawn over it",
    highlights: [
      "Two phone cameras calibrated with OpenCV: a 240 fps side view through the glass and a 60 fps top view",
      "Tracks axle stickers and a roof marker to measure pitch, speed and position along the box",
      "Slip computed as camera ground path against encoder wheel path, aligned by pitch cross-correlation",
      "Flat sand: 4–11% slip from 1.6 to 4.9 rad/s; on the hump, 2 rad/s stalls while 2.5 and 3 rad/s cross",
    ],
  },
  {
    title: "Magnetic Whisker Sensor",
    description: "Bio-inspired magnetic whisker array for touch-based sensing where cameras fail. Designed the 4-layer PCB, the 3D-printed mechanics and dual-core FreeRTOS firmware that drives servos and streams data over WebSockets. Graded 1.0.",
    technologies: ["ESP32-S3", "MLX90393", "Altium", "FreeRTOS", "Fusion 360"],
    category: "Hardware · M.Sc. Project",
    image: "/img/whisker-sensor.webp",
    imageAlt: "Exploded render of the whisker sensor: whiskers, 3D-printed housing, magnets, PCB, mount and servo",
    highlights: [
      "Custom 4-layer PCB shield for an ESP32-S3, designed in Altium, with dense analog routing and a buck converter from the battery",
      "MLX90393 magnetic sensors; magnet placement tested on one sensor, then a five-sensor array simulated in COMSOL to set spacing and board size",
      "Dual-core FreeRTOS firmware: servo actuation on one core, WebSocket streaming to a PC on the other",
      "Whisker mechanics designed in Fusion 360 and 3D-printed; board brought up by hand",
      "Graded 1.0",
    ],
  },
];

const more: Project[] = [
  {
    title: "AI Voice Assistant",
    description: "Real-time, multilingual voice assistant on the LiveKit Agents framework, wired into Home Assistant through MCP for hands-free control.",
    technologies: ["LiveKit", "Python", "LLM Pipelines", "MCP"],
    category: "AI Product",
    link: "https://github.com/Rishi8078/Livekit-Homeassistant",
    highlights: [
      "Low-latency STT → LLM → TTS pipeline on LiveKit Agents",
      "Controls Home Assistant devices and automations through MCP",
    ],
  },
  {
    title: "SmartSip Hydration Monitor",
    description: "On-device neural network on an Arduino Nano 33 BLE that recognises drinking gestures from motion data with 94% accuracy.",
    technologies: ["TinyML", "Arduino Nano", "BLE", "Edge Impulse"],
    category: "Embedded AI",
    highlights: [
      "IMU on an Arduino Nano 33 BLE; full Edge Impulse pipeline from data collection to on-device inference",
      "94% gesture classification accuracy",
      "BLE notifications to a phone for hydration reminders",
    ],
  },
  {
    title: "Bed Occupancy Sensor",
    description: "FSR-based bed sensor with custom firmware that reports in-bed state over local Wi-Fi.",
    technologies: ["ESP8266", "ESPHome", "C++", "Home Assistant"],
    category: "Hardware",
    link: "https://github.com/Rishi8078/Bed_occupancy_sensor",
    highlights: [
      "FSRs sampled at 10 Hz with a moving-average filter; on-device calibration buttons for empty and occupied",
      "Overnight logs cut false \"left bed\" events from dozens a night to 4 (threshold 75% → 50%, plus a 30 s delay)",
      "Database writes down 90%, from 15,800 to 1,550 rows a day",
      "Feeds a Home Assistant sleep score combined with Fitbit data",
    ],
  },
  {
    title: "Self-Hosted Smart Home",
    description: "My home server: one Proxmox box running Home Assistant, 17 self-hosted services and local AI models on its own GPU.",
    technologies: ["Docker", "MQTT", "YAML", "Linux Admin"],
    category: "DevOps / IoT",
    image: "/img/smart-home-display.webp",
    imageAlt: "Wall display on a desk showing the Home Assistant dashboard: time, weather and a greeting",
    highlights: [
      "One Proxmox host running 2 VMs and 14 LXC containers",
      "Traefik with automatic TLS for 17 internal services; remote access over Tailscale",
      "Prometheus and Grafana monitoring; local LLMs on a GPU passed through to a container",
      "Home Assistant OS with 70+ integrations and ESP32/ESP8266 sensors over MQTT",
    ],
  },
  {
    title: "Smart Home Desk Display",
    description: "ESP32-C3 display board in a 3D-printed case with custom firmware, triggering Home Assistant scenes from three buttons.",
    technologies: ["ESP32-C3", "ST7789", "C++", "Home Assistant"],
    category: "Hardware",
    image: "/img/desk-display.webp",
    imageAlt: "Desk display on a table showing a grid of Home Assistant scene buttons",
  },
  {
    title: "TimeFlow Card",
    description: "Open-source countdown and timer card for Home Assistant that auto-discovers Alexa and Google Home timers. 216 GitHub stars and 50,000+ downloads through HACS.",
    technologies: ["TypeScript", "Lit", "SVG", "HACS", "GitHub Actions"],
    link: "https://github.com/Rishi8078/TimeFlow-Card",
    category: "Open Source",
    image: "/img/timeflow-card.webp",
    imageAlt: "TimeFlow Card banner with countdown cards for Christmas and New Year",
    highlights: [
      "216 GitHub stars and 50,000+ release downloads",
      "Auto-discovers active Alexa and Google Home timers",
      "Built as a Lit web component with animated SVG progress, shipped through HACS",
      "Maintains feature requests and cross-platform WebView bug fixes",
    ],
  },
];

function ProjectCard({ project, index, large, onOpen }: { project: Project; index: number; large?: boolean; onOpen: (p: Project) => void }) {
  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      onClick={() => onOpen(project)}
      onMouseEnter={e => { void e.currentTarget.querySelector('video')?.play().catch(() => {}); }}
      onMouseLeave={e => e.currentTarget.querySelector('video')?.pause()}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(project); } }}
      className={`group relative flex ${large ? 'min-h-[400px]' : ''} cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-left backdrop-blur-sm transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]`}
      variants={itemVariants}
    >
      {project.image && (
        <motion.div
          layoutId={`img-${project.title}`}
          className={`relative z-10 -mx-8 -mt-8 mb-8 ${large ? 'aspect-[16/9]' : 'aspect-[16/10]'} overflow-hidden border-b border-white/10`}
        >
          {project.video ? (
            <video
              src={project.video}
              poster={project.image}
              muted
              loop
              playsInline
              preload="none"
              aria-label={project.imageAlt}
              className="h-full w-full object-cover opacity-85 transition-opacity duration-500 group-hover:opacity-100"
            />
          ) : (
            <img
              src={project.image}
              alt={project.imageAlt ?? ''}
              loading="lazy"
              className="h-full w-full object-cover opacity-85 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </motion.div>
      )}

      <div className="relative z-10 flex flex-grow flex-col">
        <div className="mb-8 flex items-start justify-between">
          <span className="pointer-events-none select-none font-pixel text-[2.5rem] leading-none text-white/25 transition-colors duration-300 group-hover:text-white/40">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div className="rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono text-[0.6rem] font-medium tracking-[0.2em] text-white/65">
            {project.category}
          </div>
        </div>

        <motion.h3 layoutId={`title-${project.title}`} className={`mb-4 font-display ${large ? 'text-3xl' : 'text-2xl'} font-semibold tracking-wide text-white/90 group-hover:text-white`}>
          {project.title}
        </motion.h3>
        <p className="mb-8 flex-grow text-[0.92rem] leading-relaxed text-white/65 group-hover:text-white/75">
          {project.description}
        </p>

        <div className="mt-auto border-t border-white/5 pt-6">
          <div className="mb-6 flex flex-wrap gap-2">
            <TechStack names={project.technologies} />
          </div>
          <div className="flex items-center font-mono text-xs font-semibold uppercase tracking-widest text-white/60 transition-colors group-hover:text-white/90">
            <span className="mr-3">Details</span>
            <svg aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeWidth={2} d="M12 5v14M5 12h14" />
            </svg>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** Detail panel that grows out of the card: the card's image and title move into it (shared layout). */
function ProjectPanel({ project, onClose }: { project: Project; onClose: () => void }) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; prev?.focus(); };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="project-panel-title">
      <motion.div
        className="absolute inset-0 bg-[#02050b]/75 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <motion.div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0a1120] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] sm:rounded-3xl"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 380, damping: 36 }}
      >
        {project.image && (
          <motion.div layoutId={`img-${project.title}`} className="aspect-[16/9] w-full overflow-hidden">
            {project.video ? (
              <video src={project.video} poster={project.image} aria-label={project.imageAlt} muted loop playsInline autoPlay={!reduce} className="h-full w-full object-cover" />
            ) : (
              <img src={project.image} alt={project.imageAlt ?? ''} className="h-full w-full object-cover" />
            )}
          </motion.div>
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur-md transition-colors hover:bg-black/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#60A5FA]"
        >
          <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeWidth={2} d="M18 6 6 18M6 6l12 12" /></svg>
        </button>

        <div className="p-7 sm:p-10">
          <p className="mb-3 font-mono text-[0.65rem] tracking-[0.2em] text-white/50">{project.category}</p>
          <motion.h3 layoutId={`title-${project.title}`} id="project-panel-title" className="mb-4 font-display text-3xl font-semibold tracking-wide text-white">
            {project.title}
          </motion.h3>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
            <p className="max-w-2xl leading-relaxed text-white/70">{project.description}</p>
            {project.highlights && (
              <ul className="mt-7 space-y-3">
                {project.highlights.map(h => (
                  <li key={h} className="flex gap-3 text-[0.95rem] leading-relaxed text-white/80">
                    <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 flex-none rounded-full bg-[#60A5FA]" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-6">
              {project.technologies.map(tech => (
                <TechChip key={tech} name={tech} />
              ))}
            </div>
            {(project.post || project.link) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {project.post && (
                  <Link
                    to={project.post}
                    onClick={onClose /* home stays mounted behind routes: close so the scroll lock is released */}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-black transition-transform hover:scale-[1.03]"
                  >
                    Read the write-up
                    <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 12h14m-6-6 6 6-6 6" /></svg>
                  </Link>
                )}
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] transition-transform hover:scale-[1.03] ${project.post ? 'border border-white/25 text-white' : 'bg-white text-black'}`}
                  >
                    View on GitHub
                    <svg aria-hidden="true" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M7 17 17 7M8 7h9v9" /></svg>
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

const containerVariants = makeContainerVariants(0.1, 0.2);

export default function Work() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isInView = useInView(headingRef, { once: true, margin: '-10% 0px' });
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <LayoutGroup>
    <section
      id="work"
      className="relative min-h-screen w-full bg-[#040810] pt-24 transition-colors sm:pt-28 lg:pt-32"
      aria-labelledby="portfolio-title"
    >
      {/* Redesigned Cinematic Background with Glow */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        {/* Deep background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1d2b45]/20 via-[#040810]/80 to-[#040810]" />

        {/* Dynamic Glow */}
        <div
          className="absolute top-1/4 h-[60rem] w-[60rem] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(30,58,138,0.15),transparent_100%)]"
          style={{ animation: 'orb-pulse 8s ease-in-out infinite' }}
        />
      </div>

      {/* Subdued Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(117, 113, 113) 1px, transparent 1px), linear-gradient(to bottom, rgb(117, 113, 113) 1px, transparent .1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Section Vignette for smooth blending */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#040810_100%)]" />

      <div className="relative z-10 flex w-full flex-col items-center justify-between px-6 pb-12 sm:px-10 lg:px-16">
        {/* Striking Centered Header similar to Hero */}
        <motion.div
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.15 } } }}
          initial="hidden"
          whileInView="visible"
          viewport={sectionViewport}
          className="flex flex-col items-center text-center max-w-4xl"
        >


          <motion.h2
            ref={headingRef}
            variants={fadeUpVariants}
            className={`section-heading-glow font-pixel text-[3rem] uppercase leading-[0.85] tracking-tight text-white sm:text-[4.5rem] md:text-[6rem] lg:text-[7.5rem] ${isInView ? 'glitch-text' : ''}`}
            data-text="SELECTED BUILDS"
          >
            Selected
            <br />
            <span className="text-white/60">Builds</span>
          </motion.h2>
          <motion.p variants={fadeUpVariants} className="mt-8 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base md:text-lg">
            Robots, sensors and smart-home tools I've built, from M.Sc. research to weekend projects.
          </motion.p>
        </motion.div>

        {/* Featured builds */}
        <motion.div
          className="relative mt-20 grid w-full max-w-7xl grid-cols-1 gap-6 md:grid-cols-2"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {/* Symmetrical Decorative Elements */}
          <div
            className="absolute -left-32 top-1/2 -z-10 h-[50rem] w-[50rem] -translate-y-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(37,99,235,0.1),transparent_100%)]"
            style={{ animation: 'orb-glow-no-translate 5s ease-in-out infinite' }}
          />
          <div
            className="absolute -right-32 top-1/2 -z-10 h-[50rem] w-[50rem] -translate-y-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,rgba(5,150,105,0.1),transparent_100%)]"
            style={{ animation: 'orb-glow-no-translate 6s ease-in-out 1s infinite' }}
          />
          {featured.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} large onOpen={setOpen} />
          ))}
        </motion.div>

        {/* Smaller builds */}
        <h3 className="mt-24 mb-8 w-full max-w-7xl font-display text-xl font-semibold tracking-wide text-white/70">
          More builds
        </h3>
        <motion.div
          className="grid w-full max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {more.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={featured.length + i} onOpen={setOpen} />
          ))}
        </motion.div>
      </div>
    </section>
      <AnimatePresence>
        {open && <ProjectPanel key={open.title} project={open} onClose={close} />}
      </AnimatePresence>
    </LayoutGroup>
  );
}
