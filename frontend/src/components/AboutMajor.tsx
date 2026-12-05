import ScrollReveal from '../utils/ScrollReveal';

const PILLARS = [
  {
    title: 'Software',
    description:
      'Design and build applications — from web and mobile to enterprise systems. Algorithms, databases, and modern frameworks, all in the mix.',
    bg: 'bg-[#7CC8F8]',
    accent: 'text-[#0b3a5c]',
    icon: (
      <svg
        className="h-8 w-8"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="8 8 4 12 8 16" />
        <polyline points="16 8 20 12 16 16" />
        <line x1="13" y1="6" x2="11" y2="18" />
      </svg>
    ),
  },
  {
    title: 'Hardware',
    description:
      'Get hands-on with embedded systems, microprocessors, robotics, and IoT. Turn lines of code into machines that sense and act in the real world.',
    bg: 'bg-[#1EE87A]',
    accent: 'text-[#0b4a26]',
    icon: (
      <svg
        className="h-8 w-8"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
        <rect x="10.5" y="10.5" width="3" height="3" rx="0.5" />
        <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
      </svg>
    ),
  },
  {
    title: 'Systems',
    description:
      'Connect it all with networking, cybersecurity, and cloud infrastructure. Learn to build — and defend — the foundations modern tech relies on.',
    bg: 'bg-[#FBBF24]',
    accent: 'text-[#5c3a00]',
    icon: (
      <svg
        className="h-8 w-8"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="5" r="2.5" />
        <circle cx="5" cy="19" r="2.5" />
        <circle cx="19" cy="19" r="2.5" />
        <path d="M12 7.5v4M12 11.5l-5 5M12 11.5l5 5" />
      </svg>
    ),
  },
];

const SKILLS = [
  'Data Structures',
  'Algorithms',
  'Web Development',
  'Mobile Apps',
  'AI & Machine Learning',
  'Embedded Systems',
  'Networking',
  'Cybersecurity',
  'Databases',
  'Cloud Computing',
  'Computer Architecture',
  'Operating Systems',
];

export default function AboutMajor() {
  return (
    <section
      id="about"
      className="w-full bg-gray-100 px-6 py-24 transition-colors duration-300 dark:bg-gray-950"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-16 text-center">
            <p className="mb-4 font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
              The Major
            </p>
            <h2 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 dark:text-white md:text-5xl">
              What is{' '}
              <span className="text-blue-600 dark:text-blue-400">CEIT</span>?
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-700 dark:text-gray-300">
              CEIT —{' '}
              <strong className="text-gray-900 dark:text-white">
                Computer Engineering and Information Technology
              </strong>{' '}
              — is where code meets hardware. Our five-year B.E. program trains
              engineers to design, build, and secure the systems the modern
              world runs on.
            </p>
          </div>
        </ScrollReveal>

        {/* Pillar cards */}
        <div className="mb-20 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <ScrollReveal key={pillar.title} delay={i * 0.1}>
              <div
                className={`flex h-full flex-col rounded-2xl border-4 border-slate-900 p-7 shadow-[8px_8px_0px_#0f172a] transition-transform duration-200 dark:border-slate-700 dark:shadow-[8px_8px_0px_#020617] ${pillar.bg} ${pillar.accent}`}
              >
                <div className="mb-4">{pillar.icon}</div>
                <h3 className="mb-3 font-pixel text-[14px] uppercase tracking-wider">
                  {pillar.title}
                </h3>
                <p className="text-[15px] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Skills cloud */}
        <ScrollReveal>
          <div className="mb-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
              What You&apos;ll Learn
            </h3>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-3">
            {SKILLS.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border-2 border-slate-900 bg-white px-4 py-2 font-pixel text-[14px] uppercase tracking-wider text-slate-800 shadow-[3px_3px_0px_#0f172a] transition-all duration-150 hover:-translate-y-0.5 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[3px_3px_0px_#020617] dark:hover:bg-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}