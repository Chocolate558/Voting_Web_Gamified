import React from 'react';

interface MarqueeRowProps {
  items: string[];
  direction?: 'left' | 'right';
  bgColor: string;
  textColor?: string;
  angleClass?: string;
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({
  items,
  direction = 'left',
  bgColor,
  textColor = 'text-[#141414]',
  angleClass = '',
}) => {
  const animationClass =
    direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right';

  // Duplicate the list to ensure a seamless 50% loop
  const duplicatedItems = [...items, ...items];

  return (
    <div
      className={`relative -mx-6 flex overflow-hidden py-3.5 select-none shadow-sm ${bgColor} ${textColor} ${angleClass}`}
    >
      <div
        className={`flex w-max shrink-0 items-center ${animationClass} hover:[animation-play-state:paused]`}
      >
        {duplicatedItems.map((item, idx) => (
          <div key={idx} className="flex items-center whitespace-nowrap">
            <span className="px-5 text-sm font-black tracking-wider uppercase md:text-base">
              {item}
            </span>
            <span className="h-1.5 w-1.5 shrink-0 bg-current" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default function DualMarquee() {
  const topBannerItems = [
    'PARTNERED & WORKED ALONGSIDE 200+ BUSINESS OWNERS',
    'WON 16+ PRESTIGIOUS DESIGN AWARDS',
    '10+ YEARS OF AGENCY, DESIGN & DIGITAL EXPERIENCE',
    "SPENT 10 000+ HOURS QA'ING WEBSITES",
  ];

  const bottomBannerItems = [
    'LAUNCHED 10+ BUSINESSES',
    'BOOTSTRAPPED & BUILT A 7-FIGURE DESIGN STUDIO AS A SOLO OPERATOR',
    'HELPED BUSINESSES DOING $300K PER YEAR TO $50M PER YEAR',
    'HIGH-CONVERTING BRANDING & WEBSITE',
  ];

  return (
    <section className="w-full overflow-x-hidden py-12">
      <div className="flex flex-col">
        {/* Green Row: Right to Left */}
        <MarqueeRow
          items={topBannerItems}
          direction="left"
          bgColor="bg-[#1EE87A]"
          angleClass="-rotate-2 z-10"
        />

        {/* Blue Row: Left to Right */}
        <MarqueeRow
          items={bottomBannerItems}
          direction="right"
          bgColor="bg-[#7CC8F8]"
          angleClass="-rotate-1 -mt-1"
        />
      </div>
    </section>
  );
};