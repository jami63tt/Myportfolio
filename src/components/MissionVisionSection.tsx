const PRINCIPLES = [
  {
    index: '01.',
    title: 'Performance Is User Respect',
    body: 'Every millisecond shaved from database queries and client renders respects the person using the tool. I optimize critical paths before layering visual polish.',
  },
  {
    index: '02.',
    title: 'Deterministic State First',
    body: 'Predictable schemas, typed API contracts, and explicit state machines eliminate entire classes of bugs across real-time and multi-user workflows.',
  },
  {
    index: '03.',
    title: 'Curiosity Fuels Craft',
    body: 'Studying chess search trees, acoustic harmonics, and classical mechanics keeps my problem solving sharp and inspires software that feels alive.',
  },
];

export function MissionVisionSection() {
  return (
    <section
      id="mission"
      className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="space-y-2 max-w-2xl mb-12">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Career Direction
        </p>
        <h2
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
          style={{ textWrap: 'balance' }}
        >
          Mission &amp; Vision
        </h2>
      </div>

      {/* Mission & Vision Two-Column Architectural Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 space-y-4">
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Career Mission</p>
          <h3 className="font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Turn complex engineering problems into calm, dependable web software.
          </h3>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
            My mission is to partner with product teams and founders to build full-stack web
            applications where backend rigor meets effortless usability—shipping clean,
            maintainable TypeScript systems that hold up under real-world traffic and evolve
            without technical debt drag.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 space-y-4">
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Long-Term Vision</p>
          <h3 className="font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Build interactive web tools that amplify human thinking and scientific play.
          </h3>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
            I envision the browser as a first-class medium not just for forms and dashboards,
            but for collaborative instruments, interactive simulations, and transparent AI-assisted
            engineering tools that make complex mathematics, systems, and creativity accessible to
            everyone.
          </p>
        </div>
      </div>

      {/* 3 Core Engineering Commitments */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-zinc-200 dark:border-zinc-800">
        {PRINCIPLES.map((item) => (
          <div key={item.index} className="space-y-2">
            <span className="text-xs font-mono tabular-nums text-blue-600 dark:text-blue-400">
              {item.index}
            </span>
            <h4 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {item.title}
            </h4>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
