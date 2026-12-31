import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const BASE = import.meta.env.BASE_URL;

interface SpaceVisualProps {
  src: string;
  alt: string;
  isEven: boolean;
}

const SpaceVisual = ({ src, alt, isEven }: SpaceVisualProps) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div style={{ perspective: 1600 }} className="w-full aspect-square md:aspect-4/3 shrink-0">
      <div
        style={{
          transform: `rotateX(8deg) rotateY(${isEven ? '10deg' : '-10deg'})`,
          transformStyle: 'preserve-3d',
        }}
        className="w-full h-full relative group transition-transform duration-500 hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100"
      >
        <div
          aria-hidden="true"
          className="absolute -inset-2 rounded-3xl bg-white/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        />
        <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-zinc-950 relative">
          {!hasError ? (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              onError={() => setHasError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-full"
              style={{
                background: 'radial-gradient(circle at 50% 45%, rgba(63, 63, 70, 0.45), rgba(9, 9, 11, 1) 75%)',
              }}
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
};

interface DeepSpaceSection {
  id: string;
  image: string;
  statsCount: number;
}

const DEEP_SPACE_SECTIONS: DeepSpaceSection[] = [
  {
    id: 'black-holes',
    image: `${BASE}textures/blackhole.webp`,
    statsCount: 3,
  },
  {
    id: 'nebulae',
    image: `${BASE}textures/nebula.webp`,
    statsCount: 3,
  },
  {
    id: 'pulsars',
    image: `${BASE}textures/pulsar.webp`,
    statsCount: 3,
  },
];

export default function DeepSpace() {
  const { t } = useTranslation();

  return (
    <div className="pb-32 overflow-hidden">
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center border-b border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter">
            {t('deep.title')}
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            {t('deep.intro')}
          </p>
        </motion.div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-32">
        {DEEP_SPACE_SECTIONS.map((section, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <div
              key={section.id}
              className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-12 lg:gap-24 items-center`}
            >
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.8 }}
                className="flex-1 w-full lg:w-1/2"
              >
                <SpaceVisual
                  src={section.image}
                  alt={t('deep.imageAlt', {
                    title: t(`deep.sections.${section.id}.title`),
                    subtitle: t(`deep.sections.${section.id}.subtitle`),
                  })}
                  isEven={isEven}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: isEven ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.8 }}
                className="flex-1 space-y-6 text-center lg:text-start"
              >
                <div className="text-zinc-500 text-sm font-medium">
                  {t(`deep.sections.${section.id}.subtitle`)}
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
                  {t(`deep.sections.${section.id}.title`)}
                </h2>
                <div
                  aria-hidden="true"
                  className="w-12 h-1 bg-white/20 rounded-full mx-auto lg:ms-0 lg:me-auto my-6"
                />
                <p className="text-base md:text-lg text-zinc-400 leading-relaxed font-light mb-6">
                  {t(`deep.sections.${section.id}.desc`)}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/5">
                  {Array.from({ length: section.statsCount }, (_, statIdx) => (
                    <div
                      key={`${section.id}-stat-${statIdx}`}
                      className="bg-zinc-950 border border-white/10 hover:border-white/20 transition-colors rounded-2xl p-4 text-center"
                    >
                      <div className="text-xs text-zinc-500 mb-1">
                        {t(`deep.sections.${section.id}.stats.${statIdx}.label`)}
                      </div>
                      <div className="text-sm font-bold text-white">
                        {t(`deep.sections.${section.id}.stats.${statIdx}.value`)}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          );
        })}
      </section>

      <section className="py-20 border-t border-white/5 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-xl mx-auto px-4"
        >
          <p className="text-zinc-500 mb-6 font-light">{t('deep.endTitle')}</p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-medium hover:scale-105 active:scale-95 transition-transform"
            >
              <ArrowRight
                aria-hidden="true"
                className="w-4 h-4 ltr:-scale-x-100 rtl:group-hover:translate-x-1 ltr:group-hover:-translate-x-1 transition-transform"
              />
              <span>{t('deep.homeButton')}</span>
            </Link>
            <Link
              to="/solar-system"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full border border-white/20 text-white font-medium hover:bg-white/5 transition-colors"
            >
              <span>{t('deep.solarButton')}</span>
              <ArrowLeft
                aria-hidden="true"
                className="w-4 h-4 ltr:-scale-x-100 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}