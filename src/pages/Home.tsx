import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import PublicNavbar from './Components/PublicNavbar';
import HeroDeployment from './Components/HeroDeployment';
import DeploymentPreview from './Components/DeploymentPreview';
import {
  EditorialReveal,
  MaskedTextReveal,
  ParallaxShowcaseFrame,
  ScrollProgressBar,
  SectionDividerRule,
  SmoothAccordion,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  type AccordionItemData,
} from '../components/MotionPrimitives';
import { EXPO_EASE } from '../components/motionTokens';
import { FaAws, FaDocker, FaGithub, FaGoogle } from 'react-icons/fa';
import {
  HiArrowDown,
  HiArrowRight,
  HiChartBar,
  HiCheck,
  HiOutlineRefresh,
  HiOutlineShieldCheck,
  HiOutlineStatusOnline,
} from 'react-icons/hi';
import { HiServer } from 'react-icons/hi2';
import './Home.css';

const twoCloudProfiles = {
  aws: {
    id: 'aws',
    name: 'Amazon Web Services',
    short: 'AWS',
    icon: FaAws,
    accent: '#ffb454',
    runtime: 'AWS ECS Fargate',
    region: 'ap-south-1 (Mumbai)',
    routing: 'Application Load Balancer (ALB)',
    dns: 'CNAME → deployforge-alb',
    registry: 'Amazon ECR Public',
    summary:
      'Runs containerized applications on serverless ECS Fargate tasks behind your AWS Application Load Balancer with automatic listener rules and health checks.',
    capabilities: [
      'Automated ECS Task Definition registration',
      'Target Group & ALB host-header routing',
      'Amazon ECR container image builds',
      'Zero-manual-console ECS service updates',
    ],
  },
  gcp: {
    id: 'gcp',
    name: 'Google Cloud Platform',
    short: 'Google Cloud',
    icon: FaGoogle,
    accent: '#7baaff',
    runtime: 'Google Cloud Run (Gen2)',
    region: 'asia-south1 (Mumbai)',
    routing: 'Serverless NEG & Global HTTPS LB',
    dns: 'A Record → Global Static IP',
    registry: 'Docker Hub Auto-Sync',
    summary:
      'Deploys the same application container to Google Cloud Run backed by a Serverless NEG, Backend Service, and Global URL Map for instant scaling and failover.',
    capabilities: [
      'Automatic ECR-to-Docker Hub image syncing',
      'Cloud Run Serverless NEG provisioning',
      'Global HTTPS Load Balancer URL Map routing',
      'Seamless DNS switchover via Cloudflare API',
    ],
  },
} as const;

const features = [
  {
    title: 'One deployment. Two clouds.',
    text: 'Ship your containerized applications to AWS ECS Fargate or Google Cloud Run from the exact same control plane.',
    icon: HiServer,
    detail: 'DUAL-CLOUD DEPLOYMENT',
    metric: 'AWS ECS + GCP Cloud Run',
  },
  {
    title: 'From GitHub repo to container image.',
    text: 'Connect your GitHub repositories, build tagged Docker images automatically, and track every stage with live elapsed telemetry.',
    icon: HiOutlineRefresh,
    detail: 'AUTOMATED IMAGE BUILDS',
    metric: 'GitHub OAuth → Docker Image',
  },
  {
    title: 'DNS & failover built for continuity.',
    text: 'Route traffic between AWS ALB and Google Cloud Global Load Balancer using live Cloudflare DNS controls and provider health visibility.',
    icon: HiOutlineStatusOnline,
    detail: 'CLOUDFLARE TRAFFIC ROUTING',
    metric: 'CNAME ↔ A Record Sync',
  },
  {
    title: 'Secrets, history, and status in one view.',
    text: 'Manage masked .env variables, inspect every deployment instance and build digest, and monitor cloud heartbeats without switching consoles.',
    icon: HiChartBar,
    detail: 'UNIFIED WORKSPACE',
    metric: 'Env Vault + Audit History',
  },
];

const steps = [
  [
    'Connect',
    'Sign in with GitHub and pick any repository and branch to initialize your project.',
  ],
  [
    'Build',
    'Trigger a container build with automated language detection and real-time progress tracking.',
  ],
  [
    'Configure',
    'Paste or add environment variables, mask secrets, and verify container ports before launch.',
  ],
  [
    'Deploy & Route',
    'Launch on AWS or Google Cloud and manage live endpoints and Cloudflare DNS routes.',
  ],
];

const platformQuestions: AccordionItemData[] = [
  {
    id: 'two-clouds',
    tag: 'TWO-CLOUD SUPPORT',
    question: 'Which cloud providers does DeployForge support for production deployments?',
    answer:
      'DeployForge provides full deployment orchestration for two clouds: Amazon Web Services (ECS Fargate + Application Load Balancer + ECR) and Google Cloud Platform (Cloud Run + Serverless NEG + Global HTTPS Load Balancer with automatic Docker Hub image syncing).',
  },
  {
    id: 'workflow',
    tag: 'WORKFLOW',
    question: 'What does DeployForge do from code commit to a live URL?',
    answer:
      'Once you connect a GitHub repository, DeployForge builds a Docker container image, saves the image artifact and build digest, attaches your project’s environment variables, provisions the target cloud resources (AWS ECS or GCP Cloud Run), and returns your live HTTPS endpoint.',
  },
  {
    id: 'dns-failover',
    tag: 'TRAFFIC & FAILOVER',
    question: 'How does switching traffic between AWS and Google Cloud work?',
    answer:
      'In the Admin Console and Failover Pipeline, DeployForge monitors provider availability and integrates directly with Cloudflare DNS to switch records seamlessly between your AWS Application Load Balancer (CNAME) and Google Cloud Global Static IP (A Record).',
  },
  {
    id: 'env-security',
    tag: 'CONFIGURATION',
    question: 'How are runtime environment variables managed across builds?',
    answer:
      'Every project has a dedicated Environment vault supporting bulk .env import, masked secret values by default, and one-click reveal/hide controls. Saved variables are injected automatically into your container during deployment.',
  },
];

export default function Home() {
  const [activeChapter, setActiveChapter] = useState(0);
  const [activeCloud, setActiveCloud] = useState<'aws' | 'gcp'>('aws');
  const [copiedContact, setCopiedContact] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const dialRotate = useTransform(heroProgress, [0, 1], [0, -18]);
  const floatYLeft = useTransform(heroProgress, [0, 1], [0, -34]);
  const floatYRight = useTransform(heroProgress, [0, 1], [0, -46]);

  const processRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: processProgress } = useScroll({
    target: processRef,
    offset: ['start 75%', 'end 65%'],
  });
  const lineScaleX = useSpring(processProgress, { stiffness: 120, damping: 25 });

  const footerRef = useRef<HTMLElement>(null);
  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const watermarkY = useTransform(footerProgress, [0, 1], [34, 0]);

  const selectedCloud = twoCloudProfiles[activeCloud];
  const SelectedCloudIcon = selectedCloud.icon;

  return (
    <main id="top" className="landing-page">
      <ScrollProgressBar />
      <a className="home-skip-link" href="#home-content">
        Skip to content
      </a>

      <PublicNavbar items={['Two Clouds', 'Product', 'How It Works', 'Workspace']} />

      {/* CENTERED ARCHITECTURAL HERO SECTION */}
      <section
        ref={heroRef}
        className="home-hero"
        id="home-content"
        aria-labelledby="home-title"
      >
        <div className="df-hero-backdrop" aria-hidden="true" />
        <div className="df-hero-spotlight" aria-hidden="true" />

        {/* Floating Vector Mascots & Micro-Illustrations */}
        <motion.div
          className="df-hero-float df-hero-mascot-left"
          style={{ y: floatYLeft }}
          initial={{ opacity: 0, scale: 0.86, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: -6 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EXPO_EASE }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="18" y="24" width="66" height="54" rx="12" fill="#0e1729" stroke="#60a5fa" strokeWidth="4" />
            <path d="M18 39H84" stroke="#60a5fa" strokeWidth="3.5" />
            <circle cx="30" cy="31.5" r="2.6" fill="#60a5fa" />
            <circle cx="39" cy="31.5" r="2.6" fill="#60a5fa" />
            <circle cx="48" cy="31.5" r="2.6" fill="#60a5fa" />
            <circle cx="40" cy="53" r="4.2" fill="#e2e8f0" />
            <circle cx="62" cy="53" r="4.2" fill="#e2e8f0" />
            <path d="M43 62C47 67 55 67 59 62" stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M84 44C93 38 97 29 93 22" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
            <circle cx="93" cy="20" r="4" fill="#7ba8ff" />
            <path d="M18 52C9 55 8 64 14 68" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
            <path d="M36 78V92M66 78V92" stroke="#60a5fa" strokeWidth="4.2" strokeLinecap="round" />
            <ellipse cx="34" cy="94" rx="7" ry="4" fill="#60a5fa" />
            <ellipse cx="68" cy="94" rx="7" ry="4" fill="#60a5fa" />
          </svg>
        </motion.div>

        <motion.div
          className="df-hero-float df-hero-mascot-right"
          style={{ y: floatYRight }}
          initial={{ opacity: 0, scale: 0.86, rotate: 12 }}
          animate={{ opacity: 1, scale: 1, rotate: 8 }}
          transition={{ duration: 0.55, delay: 0.1, ease: EXPO_EASE }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 116 116" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M58 10V19M27 23L34 30M89 23L82 30M16 54H25M91 54H100" stroke="#7ba8ff" strokeWidth="3.5" strokeLinecap="round" />
            <path
              d="M36 76H80C89.4 76 96 69.2 96 60.5C96 52.6 90.2 46 82.4 45C79.8 33.4 69.5 25 57.2 25C43 25 31.6 36.2 31.6 50.2C24.8 52 20 58 20 65C20 71.2 25 76 31.4 76H36Z"
              fill="#0e1729"
              stroke="#7ba8ff"
              strokeWidth="4"
            />
            <path d="M44 54C46 50 50 50 52 54M64 54C66 50 70 50 72 54" stroke="#e2e8f0" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M49 62C53 67 63 67 67 62" stroke="#7ba8ff" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M45 76H71V85C71 89.4 67.4 93 63 93H53C48.6 93 45 89.4 45 85V76Z" fill="#2563eb" fillOpacity="0.35" stroke="#7ba8ff" strokeWidth="3.5" />
          </svg>
        </motion.div>

        <motion.div
          className="df-hero-float df-hero-spark-left"
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.14, ease: EXPO_EASE }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M24 4L28.8 19.2L44 24L28.8 28.8L24 44L19.2 28.8L4 24L19.2 19.2L24 4Z"
              fill="#111b33"
              stroke="#7ba8ff"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        <motion.div
          className="df-hero-float df-hero-spark-right"
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.16, ease: EXPO_EASE }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M24 4L29 19L44 24L29 29L24 44L19 29L4 24L19 19L24 4Z"
              fill="#2563eb"
              stroke="#dbeafe"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        <motion.div
          className="df-hero-float df-hero-stamp"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.12, ease: EXPO_EASE }}
          aria-hidden="true"
        >
          <svg className="df-hero-stamp-ring" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="60" cy="60" r="52" fill="#090e1a" stroke="rgba(123,168,255,0.45)" strokeWidth="2" />
            <circle cx="60" cy="60" r="30" fill="#101a32" stroke="rgba(123,168,255,0.28)" strokeWidth="1.5" />
            <defs>
              <path id="df-stamp-circle" d="M 60, 60 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0" />
            </defs>
            <text fill="#cfe0ff" fontSize="8.8" fontWeight="700" letterSpacing="2.4" fontFamily="JetBrains Mono, monospace">
              <textPath href="#df-stamp-circle" startOffset="0%">
                AWS ECS • CLOUD RUN • DOCKER • DNS •
              </textPath>
            </text>
          </svg>
          <span className="df-hero-stamp-core">
            <FaDocker />
          </span>
        </motion.div>

        <motion.div
          className="df-hero-float df-hero-cursor-badge"
          initial={{ opacity: 0, x: 14, y: 8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18, ease: EXPO_EASE }}
          aria-hidden="true"
        >
          <svg className="df-hero-cursor-arrow" viewBox="0 0 24 24" fill="none">
            <path d="M4 3L20 11L12.5 13.5L10 21L4 3Z" fill="#7ba8ff" stroke="#06080d" strokeWidth="1.6" />
          </svg>
          <span className="df-hero-cursor-pill">2 Clouds · Live</span>
        </motion.div>

        {/* Centered Headline Composition */}
        <div className="df-hero-center home-container">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EXPO_EASE }}
            className="df-hero-eyebrow"
          >
            DEPLOYFORGE · ONE REPO. TWO PRODUCTION CLOUDS.
          </motion.span>

          <h1 id="home-title" className="df-hero-title">
            <span className="df-hero-title-line">
              <MaskedTextReveal immediate delay={0.02}>
                <span>From your </span>
                <span className="df-hero-word-pill">repo</span>
              </MaskedTextReveal>
            </span>
            <span className="df-hero-title-line">
              <MaskedTextReveal immediate delay={0.08}>
                <span>to </span>
                <span className="df-hero-word-accent">two production clouds.</span>
              </MaskedTextReveal>
            </span>
          </h1>

          <motion.p
            className="df-hero-subtitle"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: EXPO_EASE }}
          >
            Build immutable Docker images directly from GitHub and deploy across AWS ECS{' '}
            <br />
            and Google Cloud Run—with encrypted secrets, audit history, and instant failover.
          </motion.p>

          <motion.div
            className="df-hero-actions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: EXPO_EASE }}
          >
            <Link className="home-button" to="/login">
              <span>Deploy your first app</span>
              <HiArrowRight />
            </Link>
            <a className="df-hero-scroll-pill" href="#live-topology">
              <span>SCROLL</span>
              <HiArrowDown />
            </a>
          </motion.div>
        </div>

        {/* Centerpiece Semicircular Protractor / Pipeline Dial Arc */}
        <div className="df-hero-dial-wrap" aria-hidden="true">
          <motion.div className="df-hero-dial-rotator" style={{ rotate: dialRotate }}>
            <svg viewBox="0 10 900 440" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="dialGlow" cx="50%" cy="100%" r="75%">
                  <stop offset="0%" stopColor="rgba(37, 99, 235, 0.28)" />
                  <stop offset="65%" stopColor="rgba(37, 99, 235, 0.06)" />
                  <stop offset="100%" stopColor="rgba(6, 8, 13, 0)" />
                </radialGradient>
                <path id="dialLabelArc" d="M 110 450 A 340 340 0 0 1 790 450" />
              </defs>

              <circle cx="450" cy="450" r="420" fill="url(#dialGlow)" />
              <circle cx="450" cy="450" r="415" stroke="rgba(123, 168, 255, 0.24)" strokeWidth="1.5" />
              <circle cx="450" cy="450" r="372" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="1" strokeDasharray="3 8" />
              <circle cx="450" cy="450" r="290" stroke="rgba(123, 168, 255, 0.12)" strokeWidth="1" />
              <circle cx="450" cy="450" r="205" stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1" strokeDasharray="4 6" />

              {Array.from({ length: 37 }, (_, i) => {
                const angleDeg = -90 + i * 5;
                const rad = (angleDeg * Math.PI) / 180;
                const isMajor = i % 6 === 0;
                const outer = 415;
                const inner = isMajor ? 391 : 403;
                const x1 = 450 + Math.sin(rad) * inner;
                const y1 = 450 - Math.cos(rad) * inner;
                const x2 = 450 + Math.sin(rad) * outer;
                const y2 = 450 - Math.cos(rad) * outer;
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={i === 18 ? '#7ba8ff' : isMajor ? 'rgba(207, 224, 255, 0.45)' : 'rgba(148, 163, 184, 0.2)'}
                    strokeWidth={i === 18 ? '3' : isMajor ? '1.6' : '1'}
                    strokeLinecap="round"
                  />
                );
              })}

              <text fill="rgba(182, 198, 226, 0.72)" fontSize="11" fontWeight="600" letterSpacing="3" fontFamily="JetBrains Mono, monospace">
                <textPath href="#dialLabelArc" startOffset="12%">
                  GITHUB REPO
                </textPath>
              </text>
              <text fill="rgba(182, 198, 226, 0.72)" fontSize="11" fontWeight="600" letterSpacing="3" fontFamily="JetBrains Mono, monospace">
                <textPath href="#dialLabelArc" startOffset="34%">
                  AWS ECS FARGATE
                </textPath>
              </text>
              <text fill="rgba(182, 198, 226, 0.72)" fontSize="11" fontWeight="600" letterSpacing="3" fontFamily="JetBrains Mono, monospace">
                <textPath href="#dialLabelArc" startOffset="59%">
                  GOOGLE CLOUD RUN
                </textPath>
              </text>
              <text fill="rgba(182, 198, 226, 0.72)" fontSize="11" fontWeight="600" letterSpacing="3" fontFamily="JetBrains Mono, monospace">
                <textPath href="#dialLabelArc" startOffset="82%">
                  FAILOVER DNS
                </textPath>
              </text>
            </svg>
          </motion.div>

          {/* Fixed vertical telemetry needle at 12 o'clock */}
          <div className="df-hero-dial-needle">
            <span className="df-hero-dial-needle-cap" />
          </div>
        </div>
      </section>

      {/* LIVE INTERACTIVE TWO-CLOUD FAILOVER SHOWCASE */}
      <section className="home-topology-stage home-container" id="live-topology" aria-labelledby="topology-title">
        <div className="df-centered-section-head">
          <EditorialReveal>
            <span className="home-kicker justify-center">
              <span /> 00 / AUTOMATIC FAILOVER
            </span>
          </EditorialReveal>
          <h2 id="topology-title" className="mt-4">
            <MaskedTextReveal delay={0.04}>
              <span>Zero-downtime </span>
              <span className="df-hero-word-pill is-inline">failover</span>
            </MaskedTextReveal>
            <br />
            <MaskedTextReveal delay={0.12}>
              <span className="df-hero-word-accent">across AWS &amp; Google Cloud.</span>
            </MaskedTextReveal>
          </h2>
          <EditorialReveal delay={0.16}>
            <p className="df-centered-sub">
              When AWS degrades, DeployForge detects the outage, spins up your synced container on Cloud Run,
              and updates Cloudflare DNS automatically.
            </p>
          </EditorialReveal>
        </div>

        <HeroDeployment />
      </section>

      <SectionDividerRule className="home-container" />

      {/* DEDICATED TWO-CLOUD ARCHITECTURE SHOWCASE (AWS + GCP) */}
      <section className="home-two-clouds home-container" id="two-clouds" aria-labelledby="two-clouds-title">
        <EditorialReveal className="home-section-heading mb-12">
          <span className="home-kicker">
            <span /> TWO-CLOUD INFRASTRUCTURE
          </span>
          <div>
            <h2 id="two-clouds-title">
              <MaskedTextReveal delay={0.04}>
                <span>Dual-cloud ready. </span>
                <span className="df-hero-word-accent">Zero lock-in.</span>
              </MaskedTextReveal>
            </h2>
            <p>
              DeployForge natively provisions and manages production workloads across Amazon Web Services and
              Google Cloud Platform, keeping your applications portable and resilient.
            </p>
          </div>
        </EditorialReveal>

        {/* Interactive Two-Cloud Selector + Live Spec Card */}
        <EditorialReveal delay={0.08}>
          <div className="df-cloud-switcher" role="tablist" aria-label="Compare supported cloud providers">
            {(['aws', 'gcp'] as const).map((cloudKey) => {
              const cloud = twoCloudProfiles[cloudKey];
              const Icon = cloud.icon;
              const isSelected = activeCloud === cloudKey;
              return (
                <button
                  key={cloudKey}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveCloud(cloudKey)}
                  className={`df-cloud-tab ${isSelected ? 'is-active' : ''}`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="two-cloud-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="df-cloud-tab-bg"
                      aria-hidden="true"
                    />
                  )}
                  <Icon style={{ color: cloud.accent }} className="relative z-10 text-lg shrink-0" />
                  <span className="relative z-10">{cloud.name}</span>
                  <small className="relative z-10">{cloud.runtime}</small>
                </button>
              );
            })}
          </div>
        </EditorialReveal>

        <div className="df-two-cloud-grid">
          {/* Interactive Active Cloud Deep-Dive */}
          <SpotlightCard className="df-cloud-detail-card">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCloud.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EXPO_EASE }}
              >
                <div className="df-cloud-detail-top">
                  <div className="flex items-center gap-3.5">
                    <span
                      className="df-cloud-badge-icon"
                      style={{ color: selectedCloud.accent, borderColor: `${selectedCloud.accent}40` }}
                    >
                      <SelectedCloudIcon />
                    </span>
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#6e7d96]">
                        Supported Cloud Target
                      </span>
                      <h3 className="text-xl font-semibold text-white mt-0.5">{selectedCloud.name}</h3>
                    </div>
                  </div>
                  <span className="df-cloud-live-tag">
                    <i /> Ready
                  </span>
                </div>

                <p className="text-sm text-[#9aa7bd] leading-relaxed mt-5">{selectedCloud.summary}</p>

                <dl className="df-cloud-specs">
                  <div>
                    <dt>Compute Engine</dt>
                    <dd>{selectedCloud.runtime}</dd>
                  </div>
                  <div>
                    <dt>Default Region</dt>
                    <dd>{selectedCloud.region}</dd>
                  </div>
                  <div>
                    <dt>Load Balancing</dt>
                    <dd>{selectedCloud.routing}</dd>
                  </div>
                  <div>
                    <dt>DNS Target</dt>
                    <dd>{selectedCloud.dns}</dd>
                  </div>
                </dl>

                <ul className="df-cloud-cap-list">
                  {selectedCloud.capabilities.map((cap) => (
                    <li key={cap}>
                      <HiCheck />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </SpotlightCard>

          {/* Side-by-Side Two-Cloud Architecture Summary */}
          <StaggerContainer className="df-two-cloud-stack" stagger={0.12}>
            {(['aws', 'gcp'] as const).map((cloudKey, idx) => {
              const cloud = twoCloudProfiles[cloudKey];
              const Icon = cloud.icon;
              const isSelected = activeCloud === cloudKey;
              return (
                <StaggerItem key={cloudKey}>
                  <SpotlightCard
                    className={`df-cloud-mini-card ${isSelected ? 'is-highlighted' : ''}`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setActiveCloud(cloudKey)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveCloud(cloudKey);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="df-cloud-mini-icon"
                            style={{ color: cloud.accent }}
                          >
                            <Icon />
                          </span>
                          <div>
                            <span className="font-mono text-[10px] tracking-[0.14em] text-[#6e7d96]">
                              CLOUD 0{idx + 1}
                            </span>
                            <h4 className="text-base font-semibold text-white">{cloud.short}</h4>
                          </div>
                        </div>
                        <span className="font-mono text-[10px] px-2.5 py-1 rounded-full border border-white/10 bg-white/[0.03] text-[#9aa7bd]">
                          {cloud.region.split(' ')[0]}
                        </span>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/[0.07] grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="block font-mono text-[9px] uppercase tracking-wider text-[#6e7d96]">
                            Service
                          </span>
                          <span className="text-[#d7e2f3] font-medium mt-0.5 block">{cloud.runtime}</span>
                        </div>
                        <div>
                          <span className="block font-mono text-[9px] uppercase tracking-wider text-[#6e7d96]">
                            Registry
                          </span>
                          <span className="text-[#d7e2f3] font-medium mt-0.5 block">{cloud.registry}</span>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              );
            })}

            <StaggerItem>
              <div className="df-dns-bridge-card">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#7ba8ff]">
                    Unified Traffic Layer
                  </span>
                  <span className="font-mono text-[10px] text-[#34d399]">Cloudflare DNS</span>
                </div>
                <p className="text-xs text-[#9aa7bd] mt-2 leading-relaxed">
                  Switch live domains between <strong className="text-white">AWS ALB (CNAME)</strong> and{' '}
                  <strong className="text-white">Google Cloud Global IP (A Record)</strong> from the Admin Console.
                </p>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      <SectionDividerRule className="home-container" />

      {/* CHAPTER 01: STICKY STORYTELLING PLATFORM ARCHITECTURE */}
      <section className="home-product home-container" id="product" aria-labelledby="product-title">
        <div className="home-story-layout">
          <div className="home-story-rail">
            <EditorialReveal>
              <span className="home-kicker">
                <span /> 01 / WHAT DEPLOYFORGE DOES
              </span>
              <h2 id="product-title">
                <MaskedTextReveal delay={0.04}>
                  <span>Less ops overhead.</span>
                </MaskedTextReveal>
                <br />
                <MaskedTextReveal delay={0.1}>
                  <span className="df-hero-word-accent">More room to ship.</span>
                </MaskedTextReveal>
              </h2>
              <p>
                Everything required to take a GitHub repository from source code to a resilient two-cloud
                container deployment—without juggling separate cloud consoles.
              </p>

              <div className="home-chapter-tracker" aria-label="Platform capabilities index">
                {features.map((feature, index) => (
                  <button
                    key={feature.detail}
                    type="button"
                    onClick={() => {
                      setActiveChapter(index);
                      document.getElementById(`feature-chapter-${index}`)?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      });
                    }}
                    className={`home-chapter-pill ${activeChapter === index ? 'is-active' : ''}`}
                  >
                    <span className="font-mono">0{index + 1}</span>
                    <span>{feature.detail}</span>
                  </button>
                ))}
              </div>
            </EditorialReveal>
          </div>

          <div className="home-features-stream">
            {features.map(({ title, text, icon: FeatureIcon, detail, metric }, index) => (
              <motion.div
                key={title}
                id={`feature-chapter-${index}`}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                onViewportEnter={() => setActiveChapter(index)}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.65, ease: EXPO_EASE }}
              >
                <SpotlightCard
                  className={`home-feature ${activeChapter === index ? 'is-focused' : ''}`}
                >
                  <div className="home-feature-meta">
                    <div className="home-feature-icon-wrap">
                      <FeatureIcon />
                    </div>
                    <span className="home-feature-index">0{index + 1} / 04</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="home-feature-label">{detail}</span>
                    <span className="font-mono text-[10px] text-[#9aa7bd] px-2.5 py-1 rounded-full border border-white/[0.07] bg-white/[0.02]">
                      {metric}
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 02: SCROLL-DRAWN PIPELINE WORKFLOW */}
      <section ref={processRef} className="home-process" id="how-it-works" aria-labelledby="process-title">
        <div className="home-container">
          <EditorialReveal className="home-section-heading">
            <span className="home-kicker">
              <span /> 02 / FROM IMAGE TO LIVE
            </span>
            <div>
              <h2 id="process-title">
                <MaskedTextReveal delay={0.04}>
                  <span>A clear path </span>
                  <span className="df-hero-word-accent">to production.</span>
                </MaskedTextReveal>
              </h2>
              <p>Connect your GitHub repo, build your image, save secrets, and ship to AWS or Google Cloud.</p>
            </div>
          </EditorialReveal>

          <div className="df-process-track-wrap" aria-hidden="true">
            <div className="df-process-track-bg" />
            <motion.div className="df-process-track-fill" style={{ scaleX: lineScaleX }} />
          </div>

          <StaggerContainer className="home-steps" stagger={0.1}>
            {steps.map(([title, description], index) => (
              <StaggerItem key={title}>
                <SpotlightCard className="home-step-card h-full">
                  <div className="home-step-number">
                    <span>0{index + 1}</span>
                    {index < steps.length - 1 ? <HiArrowRight /> : <HiCheck />}
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* INTERACTIVE WORKSPACE SHOWCASE WITH SCROLL-SCRUBBED PERSPECTIVE */}
      <div id="workspace" className="home-workspace">
        <ParallaxShowcaseFrame>
          <DeploymentPreview />
        </ParallaxShowcaseFrame>
      </div>

      <SectionDividerRule className="home-container" />

      {/* CHAPTER 03: DEVELOPER FIRST BLUEPRINT */}
      <section className="home-config home-container" aria-labelledby="config-title">
        <EditorialReveal className="home-config-copy">
          <span className="home-kicker">
            <span /> 03 / DEVELOPER FIRST
          </span>
          <h2 id="config-title">
            <MaskedTextReveal delay={0.04}>
              <span>Your deployment.</span>
            </MaskedTextReveal>
            <br />
            <MaskedTextReveal delay={0.1}>
              <span className="df-hero-word-accent">Your rules.</span>
            </MaskedTextReveal>
          </h2>
          <p>
            Choose where your app runs and where it goes next. DeployForge brings your container builds,
            environment variables, health checks, and deployment history together.
          </p>
          <ul>
            {[
              'AWS ECS & GCP Cloud Run',
              'Automated container builds',
              'Deployment audit history',
              'Cloudflare DNS failover',
            ].map((item) => (
              <li key={item}>
                <HiCheck />
                {item}
              </li>
            ))}
          </ul>
        </EditorialReveal>

        <EditorialReveal delay={0.12}>
          <SpotlightCard className="home-config-card">
            <div className="home-config-top">
              <span>
                <FaDocker /> Deployment blueprint
              </span>
              <span>TWO-CLOUD CONFIG</span>
            </div>
            <pre aria-label="Example deployment configuration">
              <code>
                <span className="home-code-comment"># One app. Ready for AWS &amp; Google Cloud.</span>
                {'\n\n'}
                <b>app</b>: my-app{'\n'}
                <b>image</b>: my-registry/my-app:latest{'\n\n'}
                <b>primary</b>: <span>aws</span>{' '}
                <span className="home-code-comment"># ECS Fargate + ALB</span>
                {'\n'}
                <b>standby</b>: <span>gcp</span>{' '}
                <span className="home-code-comment"># Cloud Run + Global LB</span>
                {'\n\n'}
                <b>dnsRouting</b>: <span>cloudflare</span>
                {'\n'}
                <b>healthCheck</b>: <span>enabled</span>
              </code>
            </pre>
            <div className="home-config-foot">
              <HiOutlineShieldCheck /> Built for two-cloud reliability.
            </div>
          </SpotlightCard>
        </EditorialReveal>
      </section>

      {/* CHAPTER 04: PLATFORM QUESTIONS ACCORDION */}
      <section className="home-faq home-container" aria-labelledby="faq-title">
        <EditorialReveal className="home-section-heading mb-12">
          <span className="home-kicker">
            <span /> 04 / PLATFORM DETAILS
          </span>
          <div>
            <h2 id="faq-title">
              <MaskedTextReveal delay={0.04}>
                <span>Built for clarity. </span>
                <span className="df-hero-word-accent">Engineered for uptime.</span>
              </MaskedTextReveal>
            </h2>
            <p>Everything you need to know about deploying and managing containers across AWS and GCP.</p>
          </div>
        </EditorialReveal>

        <EditorialReveal delay={0.1}>
          <SmoothAccordion items={platformQuestions} />
        </EditorialReveal>
      </section>

      {/* FINAL CTA */}
      <EditorialReveal className="home-container">
        <section className="home-cta" id="get-started" aria-labelledby="cta-title">
          <div className="home-cta-glow" aria-hidden="true" />
          <div>
            <span className="home-kicker">
              <span /> BUILD SOMETHING THAT LASTS
            </span>
            <h2 id="cta-title">
              Your next release.
              <br />
              <span className="df-hero-word-accent">On stronger ground.</span>
            </h2>
          </div>
          <div className="home-cta-action">
            <Link className="home-button" to="/login">
              <span>Start deploying</span>
              <HiArrowRight />
            </Link>
            <p>One workspace. AWS &amp; Google Cloud.</p>
          </div>
        </section>
      </EditorialReveal>

      {/* ARCHITECTURAL FLOATING CARD FOOTER */}
      <footer ref={footerRef} className="home-footer">
        <div className="df-footer-shell">
          <div className="df-footer-grid-bg" aria-hidden="true" />

          {/* Floating Sculpted Back-to-Top Notch */}
          <a href="#top" className="df-footer-top-fab" aria-label="Back to top">
            <HiArrowDown />
          </a>

          <div className="df-footer-main">
            {/* Left Editorial CTA Column */}
            <div className="df-footer-cta-col">
              <h2 className="df-footer-headline">
                One repository.
                <br />
                <span>Two live clouds.</span>
              </h2>
              <p className="df-footer-sub">
                Automated GitHub Docker builds and multi-cloud routing built in. Ship one image and run
                across AWS ECS Fargate and Google Cloud Run with failover ready.
              </p>

              <div className="df-footer-cta-buttons">
                <Link to="/login" className="df-footer-pill-primary">
                  <span>Deploy an app</span>
                  <span className="df-footer-pill-icon">
                    <HiArrowRight />
                  </span>
                </Link>
                <Link to="/dashboard" className="df-footer-pill-secondary">
                  <span>Sign in</span>
                </Link>
              </div>
            </div>

            {/* Platform Column */}
            <div className="df-footer-col">
              <span className="df-footer-col-title">Platform</span>
              <a href="#two-clouds">Two-Cloud Support</a>
              <a href="#live-topology" className="df-footer-link-badged">
                <span>Failover Simulator</span>
                <span className="df-footer-badge">LIVE</span>
              </a>
              <a href="#how-it-works">How It Works</a>
              <a href="#workspace">Workspace Preview</a>
            </div>

            {/* Account Column */}
            <div className="df-footer-col">
              <span className="df-footer-col-title">Account</span>
              <Link to="/dashboard">Overview</Link>
              <Link to="/projects">Projects</Link>
              <Link to="/build">Build Pipeline</Link>
              <Link to="/admin/dashboard">Admin Console</Link>
            </div>

            {/* Contact & Dual-Cloud Stack Column */}
            <div className="df-footer-col df-footer-contact-col">
              <span className="df-footer-col-title">Control Plane</span>

              <div className="df-footer-copy-row">
                <span>ops@deployforge.online</span>
                <button
                  type="button"
                  className="df-footer-copy-btn"
                  onClick={() => {
                    navigator.clipboard?.writeText('ops@deployforge.online').catch(() => {});
                    setCopiedContact(true);
                    setTimeout(() => setCopiedContact(false), 1800);
                  }}
                >
                  {copiedContact ? 'COPIED' : 'COPY'}
                </button>
              </div>

              <Link to="/login" className="df-footer-action-card">
                <div>
                  <small>Need dual-cloud failover?</small>
                  <strong>Start a deployment</strong>
                </div>
                <span className="df-footer-action-arrow">
                  <HiArrowRight />
                </span>
              </Link>

              <div className="df-footer-socials" aria-label="Supported providers and repository integration">
                <a
                  href="#two-clouds"
                  onClick={() => setActiveCloud('aws')}
                  aria-label="AWS ECS Fargate"
                  title="AWS ECS Fargate"
                >
                  <FaAws />
                </a>
                <a
                  href="#two-clouds"
                  onClick={() => setActiveCloud('gcp')}
                  aria-label="Google Cloud Run"
                  title="Google Cloud Run"
                >
                  <FaGoogle />
                </a>
                <a href="#how-it-works" aria-label="GitHub Integration" title="GitHub Integration">
                  <FaGithub />
                </a>
                <a href="#how-it-works" aria-label="Docker Containers" title="Docker Containers">
                  <FaDocker />
                </a>
              </div>
            </div>
          </div>

          {/* Mid-Footer Copyright & Telemetry Strip */}
          <div className="df-footer-meta">
            <span>&copy; 2026 DEPLOYFORGE. ALL RIGHTS RESERVED.</span>
            <div className="df-footer-meta-links">
              <span className="df-footer-status-pill">
                <span className="home-footer-status-dot" />
                <span>ACTIVE</span>
              </span>
              <span>AWS ECS</span>
              <span>CLOUD RUN</span>
              <span>CLOUDFLARE DNS</span>
            </div>
          </div>

          {/* Full-Span Curved & Cropped Architectural Wordmark SVG */}
          <motion.div
            aria-hidden="true"
            className="df-footer-giant-wordmark"
            style={{ y: watermarkY }}
          >
            <svg viewBox="0 0 1400 205" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax slice">
              <defs>
                <path id="df-footer-curve" d="M 30 198 Q 700 132 1370 198" />
                <linearGradient id="df-wordmark-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="100%" stopColor="#cbdcf8" />
                </linearGradient>
              </defs>

              <text
                fill="url(#df-wordmark-grad)"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="800"
                fontSize="162"
                letterSpacing="-5"
                textAnchor="middle"
              >
                <textPath href="#df-footer-curve" startOffset="50%">
                  DEPLOYFORGE
                </textPath>
              </text>

              {/* Dashed Kinetic Flight Trail + Accent Pointer over Wordmark */}
              <path
                d="M 452 28 C 466 86, 524 102, 578 80"
                stroke="rgba(123, 168, 255, 0.55)"
                strokeWidth="2.2"
                strokeDasharray="6 6"
                fill="none"
              />
              <path
                d="M 438 14 L 468 31 L 444 43 L 448 28 Z"
                fill="#3b82f6"
                stroke="#ffffff"
                strokeWidth="1.4"
              />
            </svg>
          </motion.div>
        </div>
      </footer>
    </main>
  );
}
