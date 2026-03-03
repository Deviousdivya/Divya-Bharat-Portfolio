import React, { useState, useEffect, useRef, Suspense } from 'react';
import { motion, useScroll, useSpring, useInView, AnimatePresence, useTransform } from 'motion/react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, PerspectiveCamera, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowDown, Github, Linkedin, Mail, ExternalLink, Menu, X, Star } from 'lucide-react';
import Lenis from 'lenis';
import gsap from 'gsap';

// --- Types ---
interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  image: string;
  tech: string[];
  link: string;
}

interface Experience {
  id: number;
  role: string;
  company: string;
  duration: string;
  description: string;
}

// --- Data ---
const PROJECTS: Project[] = [
  {
    id: 1,
    title: "HOSPITLY",
    category: "HEALTH TECH / MANAGEMENT",
    description: "A Hospitality Management System to streamline hotel and restaurant operations such as booking management, customer records, and service tracking.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200&h=800",
    tech: ["HTML", "CSS", "JAVASCRIPT"],
    link: "https://dheeraj12347.github.io/medical_website/"
  },
  {
    id: 2,
    title: "AI MOVIE INSIGHT BUILDER",
    category: "AI / WEB APP",
    description: "A high-performance web application designed to bridge the gap between static movie metadata and dynamic audience sentiment. Integrates OMDb API with Google Gemini AI.",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200&h=800",
    tech: ["REACT", "GEMINI AI", "OMDB API"],
    link: "https://ai-movie-pied.vercel.app/"
  },
  {
    id: 3,
    title: "MODERN LANDING PAGE",
    category: "WEB DESIGN / FRONTEND",
    description: "A high-end, modern landing page showcasing advanced CSS and responsive design techniques.",
    image: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=1200&h=800",
    tech: ["HTML", "CSS", "ANIMATIONS"],
    link: "https://deviousdivya.github.io/Modern-Landing-Page/"
  }
];

const EXPERIENCES: Experience[] = [
  {
    id: 1,
    role: "FREELANCE DEVELOPER",
    company: "SELF EMPLOYED",
    duration: "2025 - PRESENT",
    description: "Building high-performance web applications and digital solutions for international clients."
  },
  {
    id: 2,
    role: "TECHNICAL DOUBT SOLVER (C++)",
    company: "LAYG",
    duration: "JAN 2024 - JUNE 2024",
    description: "Solved complex C++ programming challenges and mentored students during a 6-month intensive internship."
  }
];

// --- Components ---

const Preloader = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ y: 0 }}
      exit={{ y: '-100%' }}
      transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 bg-bg z-[1000] flex items-center justify-center"
    >
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-xl font-display font-black tracking-widest uppercase mb-4"
        >
          DIVYA BHARAT<span className="text-accent">.</span>
        </motion.div>
        <div className="w-48 h-[1px] bg-text/10 relative overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
            className="absolute inset-0 bg-accent"
          />
        </div>
      </div>
    </motion.div>
  );
};

const Magnetic = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const xTo = gsap.quickTo(element, "x", { duration: 1, ease: "elastic.out(1, 0.3)" });
    const yTo = gsap.quickTo(element, "y", { duration: 1, ease: "elastic.out(1, 0.3)" });

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { left, top, width, height } = element.getBoundingClientRect();
      const x = clientX - (left + width / 2);
      const y = clientY - (top + height / 2);
      xTo(x * 0.35);
      yTo(y * 0.35);
    };

    const handleMouseLeave = () => {
      xTo(0);
      yTo(0);
    };

    element.addEventListener("mousemove", handleMouseMove);
    element.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      element.removeEventListener("mousemove", handleMouseMove);
      element.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return <div ref={ref} className="magnetic-area">{children}</div>;
};

const CustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      gsap.to(cursorRef.current, {
        x: clientX,
        y: clientY,
        duration: 0.1,
      });
      gsap.to(followerRef.current, {
        x: clientX,
        y: clientY,
        duration: 0.3,
      });
    };

    const handleMouseEnter = () => {
      gsap.to(followerRef.current, { scale: 2.5, backgroundColor: 'rgba(242, 125, 38, 0.1)', duration: 0.3 });
    };

    const handleMouseLeave = () => {
      gsap.to(followerRef.current, { scale: 1, backgroundColor: 'transparent', duration: 0.3 });
    };

    window.addEventListener('mousemove', moveCursor);
    
    const links = document.querySelectorAll('a, button, .magnetic-area');
    links.forEach(link => {
      link.addEventListener('mouseenter', handleMouseEnter);
      link.addEventListener('mouseleave', handleMouseLeave);
    });

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      links.forEach(link => {
        link.removeEventListener('mouseenter', handleMouseEnter);
        link.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  return (
    <>
      <div ref={cursorRef} className="fixed top-0 left-0 w-2 h-2 bg-accent rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden md:block" />
      <div ref={followerRef} className="fixed top-0 left-0 w-8 h-8 border border-accent rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 hidden md:block" />
    </>
  );
};

const Navbar = ({ onTransition }: { onTransition: (target: string) => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = ["HOME", "ABOUT", "PROJECTS", "EXPERIENCE", "CONTACT"];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: string) => {
    e.preventDefault();
    onTransition(`#${item.toLowerCase()}`);
  };

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${isScrolled ? 'bg-bg/80 backdrop-blur-md py-4' : 'bg-transparent py-8'}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-xl font-display font-black tracking-tighter cursor-pointer"
          onClick={() => onTransition('#home')}
        >
          DIVYA BHARAT<span className="text-accent">.</span>
        </motion.div>

        {/* Desktop Nav */}
        <div className="hidden md:flex gap-12">
          {navItems.map((item, i) => (
            <motion.a
              key={item}
              href={`#${item.toLowerCase()}`}
              onClick={(e) => handleNavClick(e, item)}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="text-[10px] tracking-[0.2em] font-medium hover:text-accent transition-colors relative group"
            >
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-accent transition-all duration-300 group-hover:w-full" />
            </motion.a>
          ))}
        </div>

        {/* Mobile Toggle */}
        <Magnetic>
          <button className="md:hidden text-text p-2" onClick={() => setIsMenuOpen(true)}>
            <Menu size={24} />
          </button>
        </Magnetic>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 bg-bg z-[60] flex flex-col items-center justify-center gap-8"
          >
            <button className="absolute top-8 right-8" onClick={() => setIsMenuOpen(false)}>
              <X size={32} />
            </button>
            {navItems.map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={(e) => {
                  e.preventDefault();
                  setIsMenuOpen(false);
                  onTransition(`#${item.toLowerCase()}`);
                }}
                className="text-4xl font-display font-bold tracking-tighter hover:text-accent transition-colors"
              >
                {item}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const SectionHeading = ({ title, number }: { title: string, number: string }) => {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="flex justify-between items-end mb-16 md:mb-24 overflow-hidden">
      <div className="text-reveal">
        <motion.h2
          initial={{ y: "100%", skewY: 10 }}
          animate={isInView ? { y: 0, skewY: 0 } : {}}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl md:text-8xl font-black leading-none origin-left"
        >
          /{title}
        </motion.h2>
      </div>
      <motion.span
        initial={{ opacity: 0, x: 20 }}
        animate={isInView ? { opacity: 0.5, x: 0 } : {}}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="text-xs md:text-sm font-mono tracking-widest mb-2"
      >
        {number}/05
      </motion.span>
    </div>
  );
};

const Marquee = () => {
  return (
    <div className="py-12 md:py-24 border-y border-text/5 overflow-hidden">
      <div className="marquee-container">
        <div className="marquee-content">
          {[...Array(6)].map((_, i) => (
            <React.Fragment key={i}>
              <span className="text-4xl md:text-6xl font-display font-black tracking-tighter">DESIGN BY DIVYA BHARAT</span>
              <Star className="text-accent fill-accent" size={32} />
              <span className="text-4xl md:text-6xl font-display font-black tracking-tighter">FULL STACK DEVELOPER</span>
              <Star className="text-accent fill-accent" size={32} />
            </React.Fragment>
          ))}
        </div>
        <div className="marquee-content" aria-hidden="true">
          {[...Array(6)].map((_, i) => (
            <React.Fragment key={i}>
              <span className="text-4xl md:text-6xl font-display font-black tracking-tighter">DESIGN BY DIVYA BHARAT</span>
              <Star className="text-accent fill-accent" size={32} />
              <span className="text-4xl md:text-6xl font-display font-black tracking-tighter">FULL STACK DEVELOPER</span>
              <Star className="text-accent fill-accent" size={32} />
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

const SceneContent = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const gridRef = useRef<THREE.GridHelper>(null);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const mouseX = state.mouse.x * 2;
    const mouseY = state.mouse.y * 2;
    
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(time * 0.2) * 0.2 + mouseY * 0.1;
      meshRef.current.rotation.y = time * 0.1 + mouseX * 0.1;
      meshRef.current.position.y = Math.sin(time * 0.5) * 0.2;
    }

    if (wireframeRef.current) {
      wireframeRef.current.rotation.x = Math.sin(time * 0.2) * 0.2 + mouseY * 0.15;
      wireframeRef.current.rotation.y = time * 0.1 + mouseX * 0.15;
      wireframeRef.current.scale.setScalar(1.05 + Math.sin(time * 2) * 0.03);
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.2;
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(time * 0.5) * 0.2;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = time * 0.03;
      particlesRef.current.position.z = Math.sin(time * 0.2) * 1;
    }

    if (gridRef.current) {
      gridRef.current.position.z = (time * 1.5) % 2;
    }
  });

  const particlesCount = 5000;
  const positions = React.useMemo(() => {
    const pos = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      const r = 8 + Math.random() * 15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 3, 12]} />
      <ambientLight intensity={0.05} />
      <pointLight position={[15, 15, 15]} intensity={3} color="#F27D26" />
      <pointLight position={[-15, -15, -15]} intensity={1.5} color="#4444ff" />
      <spotLight position={[0, 20, 0]} intensity={2} angle={0.5} penumbra={1} color="#ffffff" />
      
      <Suspense fallback={null}>
        <Float speed={2} rotationIntensity={0.8} floatIntensity={1}>
          <group>
            {/* Core Geometric Object */}
            <mesh ref={meshRef}>
              <octahedronGeometry args={[3, 2]} />
              <MeshDistortMaterial
                color="#020202"
                speed={2.5}
                distort={0.4}
                radius={1}
                roughness={0.05}
                metalness={1}
                emissive="#F27D26"
                emissiveIntensity={0.1}
              />
            </mesh>
            
            {/* Outer Wireframe Shell */}
            <mesh ref={wireframeRef}>
              <icosahedronGeometry args={[3.4, 1]} />
              <meshBasicMaterial 
                color="#F27D26" 
                wireframe 
                transparent 
                opacity={0.15} 
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Floating Ring */}
            <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[4.5, 0.02, 16, 100]} />
              <meshBasicMaterial color="#F27D26" transparent opacity={0.4} />
            </mesh>

            {/* Inner Glow Sphere */}
            <mesh scale={[2.8, 2.8, 2.8]}>
              <sphereGeometry args={[1, 32, 32]} />
              <meshBasicMaterial 
                color="#F27D26" 
                transparent 
                opacity={0.05} 
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        </Float>

        {/* Infinite Grid Floor */}
        <gridHelper 
          ref={gridRef}
          args={[200, 100, "#F27D26", "#050505"]} 
          position={[0, -8, 0]} 
        />

        {/* Atmospheric Star Field */}
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={particlesCount}
              array={positions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial 
            size={0.012} 
            color="#ffffff" 
            transparent 
            opacity={0.25} 
            sizeAttenuation 
            blending={THREE.AdditiveBlending}
          />
        </points>
        
        <Environment preset="night" />
      </Suspense>
    </>
  );
};

const Scene3D = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
      <Canvas>
        <SceneContent />
      </Canvas>
    </div>
  );
};

const PageTransition = ({ isVisible }: { isVisible: boolean }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] pointer-events-none flex flex-col">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ scaleX: 0 }}
              transition={{ 
                duration: 0.6, 
                delay: i * 0.05,
                ease: [0.76, 0, 0.24, 1] 
              }}
              className="flex-1 bg-accent origin-left"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};

const Hero = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -150]);
  const rotate = useTransform(scrollY, [0, 500], [0, 15]);

  return (
    <section id="home" className="min-h-screen flex flex-col justify-center px-6 md:px-12 relative overflow-hidden">
      <Scene3D />
      {/* Background Text - GARED MATTHEW style */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <motion.h1
          style={{ y: y1, rotate }}
          initial={{ opacity: 0, scale: 1.2 }}
          animate={{ opacity: 0.03, scale: 1 }}
          transition={{ duration: 2 }}
          className="text-[25vw] font-display font-black leading-none tracking-tighter whitespace-nowrap"
        >
          DIVYA BHARAT
        </motion.h1>
      </div>

      {/* Page Number Top Right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 1 }}
        className="absolute top-12 right-12 text-sm font-mono tracking-widest hidden md:block"
      >
        01/05
      </motion.div>

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-12 items-center relative z-10">
        <motion.div style={{ y: y2 }} className="md:col-span-7">
          <div className="text-reveal mb-4">
            <motion.h2
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-accent font-mono text-sm tracking-widest uppercase"
            >
              /FULL STACK DEVELOPER
            </motion.h2>
          </div>
          <div className="text-reveal">
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-[10vw] md:text-[8rem] font-black leading-[0.85] tracking-tighter"
            >
              DIVYA<br />BHARAT<span className="text-accent">.</span>
            </motion.h1>
          </div>
          
          <div className="mt-12 max-w-lg">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="text-text-muted text-lg md:text-xl leading-relaxed mb-4"
            >
              Busy in building the better version of myself. Crafting high-end digital experiences with a focus on performance and minimalism.
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 1.2 }}
              className="text-xs font-mono tracking-widest uppercase mb-8"
            >
              Full Stack Developer | Open to new opportunities
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="flex items-center gap-4 group cursor-pointer"
            >
              <Magnetic>
                <div className="w-12 h-12 rounded-full border border-text/20 flex items-center justify-center group-hover:border-accent group-hover:bg-accent group-hover:text-bg transition-all duration-300">
                  <ArrowDown size={20} className="group-hover:translate-y-1 transition-transform" />
                </div>
              </Magnetic>
              <span className="text-[10px] tracking-[0.3em] font-bold uppercase">Scroll to explore</span>
            </motion.div>
          </div>
        </motion.div>
        
        <div className="md:col-span-5 relative">
          {/* Dream lies here annotation */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.8, duration: 1 }}
            className="absolute -left-32 top-1/4 hidden lg:flex flex-col items-end gap-3 z-30"
          >
            <span className="text-xs font-mono tracking-[0.4em] text-accent font-bold uppercase whitespace-nowrap">Dream lies here</span>
            <svg width="60" height="40" viewBox="0 0 60 40" fill="none" className="text-accent">
              <path 
                d="M5 10C25 10 35 25 55 30M55 30L45 22M55 30L48 38" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
            </svg>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="aspect-[3/4] overflow-hidden grayscale hover:grayscale-0 transition-all duration-700 border border-text/10 relative z-20"
          >
            <img 
              src="https://alphalead.co.in/wp-content/uploads/2024/04/pxfuel-scaled-1-1024x642.jpg" 
              alt="Divya Bharat" 
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          {/* Decorative elements */}
          <div className="absolute -bottom-6 -right-6 w-24 h-24 border-r-2 border-b-2 border-accent opacity-50 z-10" />
        </div>
      </div>

      {/* Decorative Arrow Bottom Left */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.1, scale: 1 }}
        transition={{ delay: 1.5, duration: 2 }}
        className="absolute bottom-12 left-12 hidden md:block"
      >
        <svg width="100" height="100" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 20L180 180M180 180V60M180 180H60" stroke="currentColor" strokeWidth="2" />
        </svg>
      </motion.div>
    </section>
  );
};

const About = () => {
  const skills = [
    { category: "FRONTEND", items: ["REACT", "NEXT.JS", "TYPESCRIPT", "THREE.JS", "TAILWIND"] },
    { category: "BACKEND", items: ["DJANGO", "PYTHON", "MYSQL", "REST FRAMEWORK"] },
    { category: "TOOLS", items: ["GIT", "GITHUB", "MOTION", "FIGMA", "BOOTSTRAP"] }
  ];

  return (
    <section id="about" className="py-24 md:py-48 px-6 md:px-12 bg-bg">
      <div className="max-w-7xl mx-auto">
        <SectionHeading title="ABOUT" number="02" />
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-24">
          <div className="md:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-2xl md:text-4xl font-medium leading-tight mb-12"
            >
              I am <span className="text-accent">Divya Bharat</span>, a Full Stack Developer obsessed with the intersection of <span className="text-accent">logic</span> and <span className="text-accent">creativity</span>.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-text-muted text-lg leading-relaxed mb-6"
            >
              Busy in building the better version of myself. I believe in clean code, accessible design, and the power of a well-placed animation. My goal is to create digital products that are not only functional but also visually striking.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-text-muted text-lg leading-relaxed mb-6"
            >
              I am a passionate and disciplined individual with a strong background as a state-level cricket player, which has shaped my leadership, teamwork, and resilience. Sports have always been an integral part of my life, and I am constantly eager to challenge myself both physically and mentally.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="text-text-muted text-lg leading-relaxed mb-12"
            >
              Alongside my technical journey, I hold a deep ambition to serve the nation by joining the Indian Defence Services. The values of dedication, integrity, and perseverance guide both my personal and professional growth. I strive to continuously improve myself, embrace challenges, and contribute meaningfully wherever I go.
              <br /><br />
              I have also participated in <span className="text-accent font-bold">10+ National level Hackathons</span>, where I honed my problem-solving skills and collaborative spirit.
            </motion.p>
          </div>
          
          <div className="md:col-span-5 space-y-12">
            {skills.map((skillGroup, i) => (
              <motion.div
                key={skillGroup.category}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <h3 className="text-xs font-mono tracking-widest text-text-muted mb-4">{skillGroup.category}</h3>
                <div className="flex flex-wrap gap-2">
                  {skillGroup.items.map((skill, j) => (
                    <motion.span 
                      key={skill}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: (i * 0.1) + (j * 0.05) }}
                      className="px-3 py-1 border border-text/10 text-[10px] tracking-widest font-bold hover:border-accent hover:text-accent transition-colors"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const CursorFollower = ({ projects, activeProject }: { projects: Project[], activeProject: number | null }) => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        gsap.to(cursorRef.current, {
          x: e.clientX,
          y: e.clientY,
          duration: 0.8,
          ease: "power4.out"
        });
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <motion.div 
      ref={cursorRef}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: activeProject !== null ? 1 : 0,
        scale: activeProject !== null ? 1 : 0.8,
        rotate: activeProject !== null ? 2 : 0
      }}
      className="fixed top-0 left-0 w-[400px] h-[250px] pointer-events-none z-[100] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl bg-bg/80 backdrop-blur-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]"
    >
      <div 
        className="flex flex-col transition-transform duration-700 ease-[0.16,1,0.3,1]"
        style={{ transform: `translateY(-${(activeProject || 0) * 250}px)` }}
      >
        {projects.map((project) => (
          <div key={project.id} className="w-full h-[250px] relative">
            <img 
              key={project.id}
              src={project.image} 
              alt={project.title}
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
            <div className="absolute bottom-6 left-8">
              <p className="text-[10px] font-mono tracking-[0.3em] text-accent uppercase mb-1">{project.category}</p>
              <h4 className="text-2xl font-black tracking-tighter">{project.title}</h4>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const Projects = () => {
  const [activeProject, setActiveProject] = useState<number | null>(null);

  return (
    <section id="projects" className="py-24 md:py-48 px-6 md:px-12 relative">
      <CursorFollower projects={PROJECTS} activeProject={activeProject} />
      <div className="max-w-7xl mx-auto">
        <SectionHeading title="PROJECTS" number="03" />
        <div className="space-y-0">
          {PROJECTS.map((project, i) => (
            <motion.a
              key={project.id}
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setActiveProject(i)}
              onMouseLeave={() => setActiveProject(null)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group flex flex-col md:flex-row justify-between items-start md:items-center py-12 border-b border-text/10 hover:px-4 transition-all duration-500 relative overflow-hidden"
            >
              <div className="relative z-10">
                <h3 className="text-4xl md:text-7xl font-black tracking-tighter group-hover:text-accent transition-colors">
                  {project.title}
                </h3>
                <p className="text-xs font-mono tracking-widest text-text-muted mt-2 uppercase">
                  {project.category}
                </p>
              </div>
              
              <div className="flex flex-col md:items-end gap-4 mt-6 md:mt-0 relative z-10">
                <div className="flex gap-2">
                  {project.tech.map(t => (
                    <span key={t} className="text-[9px] font-bold tracking-widest border border-text/10 px-2 py-0.5 group-hover:border-accent group-hover:text-accent transition-colors">
                      {t}
                    </span>
                  ))}
                </div>
                <p className="text-text-muted text-sm max-w-xs md:text-right group-hover:text-text transition-colors">
                  {project.description}
                </p>
              </div>

              {/* Hover background slide */}
              <div className="absolute inset-0 bg-white/[0.02] -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out" />
            </motion.a>
          ))}
          
          <motion.a
            href="https://github.com/Deviousdivya"
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center justify-center py-24 group cursor-pointer"
          >
            <Magnetic>
              <div className="text-center">
                <p className="text-xs font-mono tracking-widest text-text-muted mb-4 group-hover:text-accent">WANT TO SEE MORE?</p>
                <h3 className="text-3xl font-black tracking-tighter">VIEW ALL ARCHIVE</h3>
              </div>
            </Magnetic>
          </motion.a>
        </div>
      </div>
    </section>
  );
};

const Experience = () => {
  return (
    <section id="experience" className="py-24 md:py-48 px-6 md:px-12 bg-bg">
      <div className="max-w-7xl mx-auto">
        <SectionHeading title="EXPERIENCE" number="04" />
        
        <div className="space-y-12 md:space-y-0">
          {EXPERIENCES.map((exp, i) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group grid grid-cols-1 md:grid-cols-12 gap-6 py-12 border-b border-text/10 hover:bg-white/[0.02] transition-colors px-4 -mx-4"
            >
              <div className="md:col-span-3">
                <span className="text-xs font-mono tracking-widest text-text-muted">{exp.duration}</span>
              </div>
              <div className="md:col-span-5">
                <h3 className="text-2xl md:text-3xl font-black tracking-tighter group-hover:text-accent transition-colors">{exp.role}</h3>
                <p className="text-sm font-bold tracking-widest text-text-muted mt-1">{exp.company}</p>
              </div>
              <div className="md:col-span-4">
                <p className="text-text-muted leading-relaxed">{exp.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Contact = () => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');
    
    const mailtoLink = `mailto:divyabharat@gmail.com?subject=Portfolio Message from ${name}&body=Name: ${name}%0D%0AEmail: ${email}%0D%0AMessage: ${message}`;
    window.location.href = mailtoLink;
  };

  return (
    <section id="contact" className="py-24 md:py-48 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <SectionHeading title="CONTACT" number="05" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24">
          <div>
            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-7xl font-black tracking-tighter leading-none mb-12"
            >
              LET'S WORK<br />TOGETHER<span className="text-accent">.</span>
            </motion.h3>
            
            <div className="space-y-8">
              <motion.a
                href="mailto:divyabharat@gmail.com"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-4 text-xl md:text-2xl font-medium hover:text-accent transition-colors group"
              >
                <Mail size={24} className="text-accent" />
                divyabharat@gmail.com
              </motion.a>
              
              <div className="flex gap-6 mt-12">
                {[
                  { icon: <Github size={24} />, link: "https://github.com/Deviousdivya" },
                  { icon: <Linkedin size={24} />, link: "https://www.linkedin.com/in/divya-bharat-348868276?utm_source=share_via&utm_content=profile&utm_medium=member_android" },
                ].map((social, i) => (
                  <motion.a
                    key={i}
                    href={social.link}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + (i * 0.1) }}
                    className="w-14 h-14 rounded-full border border-text/10 flex items-center justify-center hover:border-accent hover:text-accent transition-all"
                  >
                    {social.icon}
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
          
          <motion.div className="relative">
            <motion.form
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-[10px] font-mono tracking-widest text-text-muted uppercase">Name</label>
                <input name="name" type="text" required className="w-full bg-transparent border-b border-text/20 py-4 focus:border-accent outline-none transition-colors" placeholder="YOUR NAME" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono tracking-widest text-text-muted uppercase">Email</label>
                <input name="email" type="email" required className="w-full bg-transparent border-b border-text/20 py-4 focus:border-accent outline-none transition-colors" placeholder="YOUR EMAIL" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono tracking-widest text-text-muted uppercase">Message</label>
                <textarea name="message" rows={4} required className="w-full bg-transparent border-b border-text/20 py-4 focus:border-accent outline-none transition-colors resize-none" placeholder="YOUR MESSAGE"></textarea>
              </div>
              <Magnetic>
                <button type="submit" className="w-full py-6 bg-text text-bg font-display font-black tracking-widest uppercase hover:bg-accent transition-colors mt-8">
                  Send Message
                </button>
              </Magnetic>
            </motion.form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-12 px-6 md:px-12 border-t border-text/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[10px] font-mono tracking-widest text-text-muted uppercase">
          © 2026 DIVYA BHARAT PORTFOLIO. ALL RIGHTS RESERVED.
        </p>
        <div className="flex gap-8">
          <a href="#" className="text-[10px] font-mono tracking-widest text-text-muted uppercase hover:text-accent transition-colors">Privacy Policy</a>
          <a href="#" className="text-[10px] font-mono tracking-widest text-text-muted uppercase hover:text-accent transition-colors">Terms of Service</a>
        </div>
        <p className="text-[10px] font-mono tracking-widest text-text-muted uppercase">
          DESIGNED BY DIVYA BHARAT<span className="text-accent">.</span>
        </p>
      </div>
    </footer>
  );
};

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-accent z-[100] origin-left"
      style={{ scaleX }}
    />
  );
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis();
    lenisRef.current = lenis;
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }, []);

  const handleTransition = (target: string) => {
    setIsTransitioning(true);
    setTimeout(() => {
      const element = document.querySelector(target);
      if (element && lenisRef.current) {
        lenisRef.current.scrollTo(element as HTMLElement);
      }
      setTimeout(() => {
        setIsTransitioning(false);
      }, 500);
    }, 800);
  };

  return (
    <div className="relative selection:bg-accent selection:text-bg cursor-none">
      <CustomCursor />
      <AnimatePresence mode="wait">
        {isLoading && <Preloader onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>
      
      <PageTransition isVisible={isTransitioning} />
      
      <div className="grain" />
      <ScrollProgress />
      <Navbar onTransition={handleTransition} />
      
      <main>
        <Hero />
        <Marquee />
        <About />
        <Projects />
        <Experience />
        <Contact />
      </main>
      
      <Footer />
    </div>
  );
}
