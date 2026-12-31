import { Component, useCallback, useEffect, useRef, useState, Suspense, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Link } from 'react-router-dom';
import { Sphere, Ring, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useTranslation } from 'react-i18next';

const BASE = import.meta.env.BASE_URL;

interface MoonConfig {
  id: string;
  distance: number;
  size: number;
  color: string;
  speed: number;
  inclination: [number, number, number];
}

interface PlanetData {
  id: string;
  baseColor: string;
  atmosColor: string;
  textureMap: string;
  isGasGiant: boolean;
  hasRings?: boolean;
}

const PLANET_MOONS: Record<string, MoonConfig[]> = {
  earth: [
    { id: 'moon', distance: 1.85, size: 0.095, color: '#d4d4d8', speed: 0.45, inclination: [0.25, 0, 0.1] },
  ],
  mars: [
    { id: 'phobos', distance: 1.65, size: 0.052, color: '#78716c', speed: 0.7, inclination: [0.15, 0, 0.1] },
    { id: 'deimos', distance: 1.95, size: 0.042, color: '#a8a29e', speed: 0.48, inclination: [-0.2, 0, 0.15] },
  ],
  jupiter: [
    { id: 'io', distance: 1.68, size: 0.065, color: '#facc15', speed: 0.75, inclination: [0.1, 0, 0] },
    { id: 'europa', distance: 1.92, size: 0.06, color: '#f8fafc', speed: 0.52, inclination: [-0.15, 0, 0.1] },
    { id: 'ganymede', distance: 2.18, size: 0.095, color: '#94a3b8', speed: 0.35, inclination: [0.25, 0, -0.1] },
  ],
  saturn: [
    { id: 'enceladus', distance: 2.22, size: 0.048, color: '#ffffff', speed: 0.58, inclination: [-0.15, 0, -0.1] },
    { id: 'titan', distance: 2.42, size: 0.1, color: '#f59e0b', speed: 0.32, inclination: [0.3, 0, 0.1] },
  ],
  uranus: [
    { id: 'titania', distance: 1.75, size: 0.07, color: '#cbd5e1', speed: 0.48, inclination: [0.35, 0, 0.2] },
    { id: 'oberon', distance: 2.05, size: 0.062, color: '#94a3b8', speed: 0.32, inclination: [-0.25, 0, -0.15] },
  ],
  neptune: [
    { id: 'triton', distance: 1.8, size: 0.088, color: '#e2e8f0', speed: -0.36, inclination: [0.4, 0, 0.1] },
    { id: 'proteus', distance: 2.1, size: 0.048, color: '#64748b', speed: 0.5, inclination: [-0.2, 0, 0.2] },
  ],
};

const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    baseColor: '#71717a',
    atmosColor: '#a1a1aa',
    textureMap: `${BASE}textures/mercury.webp`,
    isGasGiant: false,
  },
  {
    id: 'venus',
    baseColor: '#b45309',
    atmosColor: '#fbbf24',
    textureMap: `${BASE}textures/venus.webp`,
    isGasGiant: false,
  },
  {
    id: 'earth',
    baseColor: '#1d4ed8',
    atmosColor: '#60a5fa',
    textureMap: `${BASE}textures/earth.webp`,
    isGasGiant: false,
  },
  {
    id: 'mars',
    baseColor: '#b91c1c',
    atmosColor: '#f87171',
    textureMap: `${BASE}textures/mars.webp`,
    isGasGiant: false,
  },
  {
    id: 'jupiter',
    baseColor: '#9a3412',
    atmosColor: '#fcd34d',
    textureMap: `${BASE}textures/jupiter.webp`,
    isGasGiant: true,
  },
  {
    id: 'saturn',
    baseColor: '#854d0e',
    atmosColor: '#fde047',
    textureMap: `${BASE}textures/saturn.webp`,
    isGasGiant: true,
    hasRings: true,
  },
  {
    id: 'uranus',
    baseColor: '#0e7490',
    atmosColor: '#a5f3fc',
    textureMap: `${BASE}textures/uranus.webp`,
    isGasGiant: true,
  },
  {
    id: 'neptune',
    baseColor: '#1e3a8a',
    atmosColor: '#3b82f6',
    textureMap: `${BASE}textures/neptune.webp`,
    isGasGiant: true,
  },
];

interface TextureErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface TextureErrorBoundaryState {
  hasError: boolean;
}

class TextureErrorBoundary extends Component<TextureErrorBoundaryProps, TextureErrorBoundaryState> {
  state: TextureErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): TextureErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface OrbitingMoonProps extends MoonConfig {
  animate: boolean;
}

const OrbitingMoon = ({ distance, size, color, speed, inclination, animate }: OrbitingMoonProps) => {
  const orbitRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!animate || !orbitRef.current) return;
    orbitRef.current.rotation.y += Math.min(delta, 0.05) * speed;
  });

  return (
    <group rotation={inclination}>
      <group ref={orbitRef}>
        <mesh position={[distance, 0, 0]}>
          <sphereGeometry args={[size, 16, 16]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

interface TextureSphereProps {
  textureUrl: string;
  isGasGiant: boolean;
  args: [number, number, number];
}

const TextureSphere = ({ textureUrl, isGasGiant, args }: TextureSphereProps) => {
  const texture = useTexture(textureUrl);
  const { invalidate, gl } = useThree();

  useEffect(() => {
    let updated = false;
    if (texture.colorSpace !== THREE.SRGBColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
      updated = true;
    }
    const maxAnisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 4);
    if (texture.anisotropy !== maxAnisotropy) {
      texture.anisotropy = maxAnisotropy;
      updated = true;
    }
    if (updated) {
      texture.needsUpdate = true;
    }
    invalidate();
  }, [texture, gl, invalidate]);

  return (
    <Sphere args={args}>
      <meshStandardMaterial
        map={texture}
        roughness={isGasGiant ? 0.35 : 0.75}
        metalness={0.05}
        color="#ffffff"
      />
    </Sphere>
  );
};

interface Planet3DModelProps {
  planet: PlanetData;
  animate: boolean;
}

const Planet3DModel = ({ planet, animate }: Planet3DModelProps) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!animate || !groupRef.current) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.15;
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.05;
  });

  const moons = PLANET_MOONS[planet.id] ?? [];
  const fallbackSphere = (
    <Sphere args={[1.3, 32, 32]}>
      <meshStandardMaterial color={planet.baseColor} roughness={0.7} />
    </Sphere>
  );

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[5, 3, 5]} intensity={2.0} />
      <directionalLight position={[-5, -2, -4]} intensity={0.9} />

      <group ref={groupRef}>
        <TextureErrorBoundary fallback={fallbackSphere}>
          <Suspense fallback={fallbackSphere}>
            <TextureSphere
              textureUrl={planet.textureMap}
              isGasGiant={planet.isGasGiant}
              args={[1.3, 48, 48]}
            />
          </Suspense>
        </TextureErrorBoundary>

        <Sphere args={[1.34, 36, 36]}>
          <meshStandardMaterial
            color={planet.atmosColor}
            transparent
            opacity={0.12}
            roughness={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </Sphere>

        {moons.map((moon) => (
          <OrbitingMoon key={moon.id} {...moon} animate={animate} />
        ))}

        {planet.hasRings && (
          <Ring args={[1.5, 2.1, 48]} rotation={[-Math.PI / 2.2, 0, 0]}>
            <meshStandardMaterial
              color="#d8ca9d"
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
            />
          </Ring>
        )}
      </group>
    </>
  );
};

interface PlanetVisualProps {
  planet: PlanetData;
  animate: boolean;
}

const PlanetVisual = ({ planet, animate }: PlanetVisualProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const handleContextLost = useCallback((event: Event) => {
    event.preventDefault();
    setContextLost(true);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '100px' }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (canvasRef.current) {
        canvasRef.current.removeEventListener('webglcontextlost', handleContextLost);
        canvasRef.current = null;
      }
    };
  }, [isVisible, handleContextLost]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="w-48 h-48 md:w-64 md:h-64 shrink-0 z-10 relative flex items-center justify-center"
    >
      {isVisible && !contextLost ? (
        <Canvas
          frameloop={animate ? 'always' : 'demand'}
          camera={{ position: [0, 0, 5.0], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
          onCreated={({ gl }) => {
            const domElement = gl.domElement;
            domElement.removeEventListener('webglcontextlost', handleContextLost);
            domElement.addEventListener('webglcontextlost', handleContextLost, false);
            canvasRef.current = domElement;
          }}
        >
          <Suspense fallback={null}>
            <Planet3DModel planet={planet} animate={animate} />
          </Suspense>
        </Canvas>
      ) : (
        <div
          className={`w-32 h-32 md:w-44 md:h-44 rounded-full transition-opacity duration-500 opacity-60 ${
            !contextLost && animate ? 'animate-pulse' : ''
          }`}
          style={{
            background: `radial-gradient(circle at 35% 35%, ${planet.atmosColor}, ${planet.baseColor} 70%, #000 100%)`,
            boxShadow: `0 0 35px ${planet.atmosColor}33`,
          }}
        />
      )}
    </div>
  );
};

export default function SolarSystem() {
  const { t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const animate = !prefersReducedMotion;

  return (
    <div className="pb-32 overflow-hidden">
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl"
        >
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter">
            {t('solar.title')}
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 leading-relaxed font-light">
            {t('solar.intro')}
          </p>
        </motion.div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="space-y-12 md:space-y-24">
          {PLANETS.map((planet) => (
            <motion.div
              key={planet.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.8 }}
              className="group flex flex-col md:flex-row items-center gap-8 md:gap-16 p-6 sm:p-8 md:p-12 rounded-3xl bg-zinc-950 border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden"
            >
              <PlanetVisual planet={planet} animate={animate} />

              <div className="flex-1 w-full text-center md:text-start">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                      {t(`solar.planets.${planet.id}.name`)}
                    </h2>
                    <span className="inline-block text-xs px-3 py-1 rounded-full bg-white/5 text-zinc-400 border border-white/5">
                      {t(`solar.planets.${planet.id}.type`)}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="hidden md:flex w-10 h-10 rounded-full border border-white/10 items-center justify-center text-zinc-400 group-hover:bg-white group-hover:text-black group-hover:border-white transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 -rotate-45 ltr:-scale-x-100" />
                  </div>
                </div>

                <p className="text-zinc-400 font-light leading-relaxed text-base md:text-lg mb-8">
                  {t(`solar.planets.${planet.id}.desc`)}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/5 pt-6">
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">{t('solar.labels.distance')}</div>
                    <div className="text-lg md:text-xl font-bold text-white">
                      {t(`solar.planets.${planet.id}.distance`)}{' '}
                      <span className="text-xs font-normal text-zinc-500">{t('solar.labels.km')}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">{t('solar.labels.year')}</div>
                    <div className="text-lg md:text-xl font-bold text-white">
                      {t(`solar.planets.${planet.id}.year`)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">{t('solar.labels.moons')}</div>
                    <div className="text-lg md:text-xl font-bold text-white">
                      {t(`solar.planets.${planet.id}.moons`)}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-28 text-center"
        >
          <p className="text-zinc-500 mb-6 font-light">{t('solar.endQuestion')}</p>
          <Link
            to="/deep-space"
            className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-white text-black font-medium hover:scale-105 active:scale-95 transition-transform"
          >
            <span>{t('solar.endButton')}</span>
            <ArrowLeft
              aria-hidden="true"
              className="w-4 h-4 ltr:-scale-x-100 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}