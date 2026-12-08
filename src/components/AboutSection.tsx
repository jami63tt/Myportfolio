import { Code2, Database, Layers, Terminal } from 'lucide-react';
import { useState } from 'react';

const CAPABILITIES = [
  {
    icon: Layers,
    title: 'Frontend Engineering',
    detail: 'React, TypeScript, Tailwind CSS, WebGL / Canvas 2D, and accessible motion systems.',
  },
  {
    icon: Terminal,
    title: 'Backend & APIs',
    detail: 'Node.js, Express, REST & WebSocket streaming services, idempotent worker queues.',
  },
  {
    icon: Database,
    title: 'Data & Infrastructure',
    detail: 'PostgreSQL indexing, Redis caching, Dockerized deployments, and observability.',
  },
  {
    icon: Code2,
    title: 'Applied Computation',
    detail: 'Game trees, Web Audio DSP synthesis, physics solvers, and numerical graphing.',
  },
];

export function AboutSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left: Portrait */}
        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[380px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
            {!imgError ? (
              <img
                src="/src/assets/images/about_developer_portrait_1796745677675.jpg"
                alt="Portrait of Julian Vance in his engineering studio"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <span className="font-display text-3xl font-bold text-zinc-700 dark:text-zinc-200">
                  Julian Vance
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Full-Stack Web Developer
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Narrative + Capabilities */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              About Me
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              Bridging systems architecture with expressive, human-centered web software.
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              I am a full-stack web developer with over seven years of experience designing,
              scaling, and shipping web platforms. My background spans relational database
              optimization, distributed real-time APIs, and tactile frontend interfaces that treat
              latency and visual craft as one unified problem.
            </p>
            <p className="text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              Outside client delivery, I explore chess strategy, acoustic guitar harmony, road
              cycling, Morse telegraphy, and foundational mathematics and physics—often turning
              those curiosities into interactive browser experiments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100 font-semibold text-sm">
                    <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{cap.title}</span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {cap.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
