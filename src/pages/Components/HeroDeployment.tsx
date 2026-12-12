import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Zap,
} from 'lucide-react';
import { FaAws, FaDocker, FaGoogle } from 'react-icons/fa';
import { demoReducer, initialDemoState, phases, providerState } from './failoverDemo';
import type { CloudState, PhaseName } from './failoverDemo';
import { EXPO_EASE } from '../../components/motionTokens';
import './HeroDeployment.css';

const providers = [
  {
    id: 'aws',
    name: 'AWS ECS',
    subtitle: 'Fargate · Application LB',
    region: 'ap-south-1',
    dns: 'CNAME -> ALB',
    icon: FaAws,
  },
  {
    id: 'gcp',
    name: 'Google Cloud Run',
    subtitle: 'Serverless · Global LB',
    region: 'asia-south1',
    dns: 'A Record -> Anycast IP',
    icon: FaGoogle,
  },
] as const;

const stateCopy: Record<CloudState, { badge: string; headline: string }> = {
  primary: { badge: 'PRIMARY · LIVE', headline: 'Serving 100% production traffic' },
  standby: { badge: 'STANDBY · READY', headline: 'Container image synced & pre-warmed' },
  outage: { badge: 'UNREACHABLE', headline: 'Health checks failed · isolated' },
  starting: { badge: 'PROVISIONING', headline: 'Pulling synced image & booting' },
  healthy: { badge: 'HEALTHY · VERIFIED', headline: 'HTTP 200 ready for DNS switch' },
};

const timelineSteps: { label: string; jumpPhase: PhaseName }[] = [
  { label: 'Detect Outage', jumpPhase: 'AWS_FAILURE' },
  { label: 'Select Cloud', jumpPhase: 'FAILOVER_TO_GCP' },
  { label: 'Deploy Image', jumpPhase: 'GCP_STARTING' },
  { label: 'Switch DNS', jumpPhase: 'RUNNING_GCP' },
];

const storyHeadlines: Record<PhaseName, string> = {
  NORMAL_AWS: 'Traffic runs live on AWS ECS.',
  AWS_FAILURE: 'Primary AWS health check drops.',
  DETECTING_AWS_FAILURE: 'Selecting healthy standby cloud.',
  FAILOVER_TO_GCP: 'Syncing container to Cloud Run.',
  GCP_STARTING: 'Provisioning Google Cloud service.',
  GCP_HEALTHY: 'Cloud Run passes HTTP 200 probe.',
  REDIRECTING_TO_GCP: 'Shifting Cloudflare DNS route.',
  RUNNING_GCP: 'Traffic live on Google Cloud Run.',
  MONITORING_GCP: 'Zero downtime across cloud failover.',
  RESET: 'Resetting two-cloud topology.',
};

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const getReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function HeroDeployment() {
  const [demo, dispatch] = useReducer(demoReducer, initialDemoState);
  const container = useRef<HTMLDivElement>(null);
  const visible = useInView(container, { amount: 0.2 });
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const phase = phases[demo.phase];
  const stopped = demo.paused || !!reducedMotion || !visible || !pageVisible;
  const clock = useRef({ key: '', remaining: 0 });

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start 92%', 'start 35%'],
  });
  const cardScale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const cardY = useTransform(scrollYProgress, [0, 1], [28, 0]);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const key = `${demo.phase}:${demo.replay}`;
    if (clock.current.key !== key) clock.current = { key, remaining: phase.duration };
    if (stopped) return;
    const started = performance.now();
    const timer = window.setTimeout(() => dispatch({ type: 'NEXT' }), clock.current.remaining);
    return () => {
      window.clearTimeout(timer);
      clock.current.remaining = Math.max(0, clock.current.remaining - (performance.now() - started));
    };
  }, [demo.phase, demo.replay, phase.duration, stopped]);

  const easeTransition = { duration: reducedMotion ? 0 : 0.35, ease: EXPO_EASE };
  const routeBadge =
    phase.active === 'gcp'
      ? 'Google Cloud Run · 100% Traffic'
      : phase.active === 'aws'
        ? 'AWS ECS Fargate · 100% Traffic'
        : 'Failover Cutover in Progress';

  return (
    <motion.div
      ref={container}
      style={reducedMotion ? undefined : { scale: cardScale, y: cardY }}
      className={`failover-demo df-showcase-deck ${stopped ? 'is-paused' : ''}`}
      data-phase={demo.phase}
      role="group"
      aria-label="Interactive two-cloud failover showcase"
    >
      <div className="df-deck-dotgrid" aria-hidden="true" />

      {/* Top Bold Editorial Story Bar */}
      <div className="df-deck-head">
        <div className="df-deck-story">
          <div className="df-deck-chips">
            <span className="df-deck-artifact-pill">
              <FaDocker />
              <span>my-app:latest</span>
            </span>
            <span className={`df-deck-phase-pill tone-${phase.tone}`}>
              <span className="df-deck-phase-dot" />
              <span>{phase.router}</span>
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.h3
              key={demo.phase}
              className="df-deck-headline"
              initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : -8 }}
              transition={easeTransition}
            >
              {storyHeadlines[demo.phase]}
            </motion.h3>
          </AnimatePresence>

          <p className="df-deck-subline">{phase.notice}</p>
        </div>

        <div className="df-deck-btn-group">
          {demo.phase === 'NORMAL_AWS' && !reducedMotion && (
            <button
              type="button"
              className="df-deck-pill-cta"
              onClick={() => dispatch({ type: 'NEXT' })}
            >
              <Zap size={14} />
              <span>Simulate outage</span>
            </button>
          )}

          {reducedMotion ? (
            <button
              type="button"
              className="failover-button"
              onClick={() => dispatch({ type: 'NEXT' })}
              aria-label="Next demo step"
            >
              <SkipForward size={14} />
              <span>Next step</span>
            </button>
          ) : (
            <button
              type="button"
              className="failover-button"
              onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
              aria-label={demo.paused ? 'Resume demo' : 'Pause demo'}
            >
              {demo.paused ? <Play size={14} /> : <Pause size={14} />}
              <span>{demo.paused ? 'Resume' : 'Pause'}</span>
            </button>
          )}

          <button
            type="button"
            className="failover-button is-icon"
            onClick={() => dispatch({ type: 'REPLAY' })}
            aria-label="Replay demo"
            title="Replay failover"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Animated Live DNS Route Bridge */}
      <div className="df-route-bridge">
        <div className="df-route-domain">
          <small>EDGE DOMAIN</small>
          <strong>app.deployforge.online</strong>
        </div>

        <div className="df-route-track" aria-hidden="true">
          <div className="df-route-line" />
          <motion.div
            className={`df-route-pulse ${phase.active === 'gcp' ? 'is-gcp' : phase.active === 'aws' ? 'is-aws' : 'is-switching'}`}
            animate={{
              x: phase.active === 'gcp' ? '100%' : phase.active === 'aws' ? '0%' : '50%',
            }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          >
            <ArrowRight size={13} />
          </motion.div>
        </div>

        <div className={`df-route-target tone-${phase.tone}`}>
          <small>ACTIVE TARGET</small>
          <strong>{routeBadge}</strong>
        </div>
      </div>

      {/* Giant Two-Cloud Showcase Cards */}
      <div className="df-cloud-stage">
        {providers.map(({ id, name, subtitle, region, dns, icon: Logo }) => {
          const state = providerState(demo.phase, id);
          const copy = stateCopy[state];
          const isServing = phase.active === id;
          const justFailed = demo.phase === 'AWS_FAILURE' && id === 'aws';

          return (
            <motion.div
              key={id}
              data-cloud={id}
              data-status={state}
              className={`failover-provider df-cloud-showcase is-${state} ${justFailed ? 'outage-pulse' : ''}`}
              animate={{
                scale: isServing && !reducedMotion ? 1.01 : state === 'outage' ? 0.985 : 1,
              }}
              transition={easeTransition}
            >
              {isServing && (
                <motion.div
                  layoutId="df-active-cloud-halo"
                  className="df-cloud-active-halo"
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  aria-hidden="true"
                />
              )}

              <div className="df-cloud-showcase-top">
                <div className={`df-cloud-emblem logo-${id}`}>
                  <Logo />
                </div>

                <span className="df-cloud-state-pill">
                  {state === 'outage' ? (
                    <AlertTriangle size={12} />
                  ) : state === 'primary' || state === 'healthy' ? (
                    <Check size={12} />
                  ) : (
                    <Activity size={12} />
                  )}
                  <span>{copy.badge}</span>
                </span>
              </div>

              <div className="df-cloud-showcase-body">
                <h4>{name}</h4>
                <span className="df-cloud-sub">{subtitle}</span>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={copy.headline}
                    initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : -6 }}
                    transition={easeTransition}
                    className="df-cloud-live-msg"
                  >
                    {copy.headline}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="df-cloud-showcase-foot">
                <span>Region · {region}</span>
                <span>{dns}</span>
              </div>

              {state === 'starting' && (
                <motion.div
                  className="df-cloud-boot-bar"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 1.35, ease: 'easeInOut' }}
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Interactive 4-Step Kinetic Selector Bar */}
      <ol className="df-stage-steps" aria-label="Failover progression steps">
        {timelineSteps.map((stepItem, index) => {
          const done =
            phase.step > index ||
            (demo.phase === 'RUNNING_GCP' && index === 3) ||
            demo.phase === 'MONITORING_GCP';
          const current = phase.step === index && !done;

          return (
            <li
              key={stepItem.label}
              className={`failover-step df-stage-step ${done ? 'is-complete' : ''} ${current ? 'is-current' : ''}`}
              aria-current={current ? 'step' : undefined}
            >
              <button
                type="button"
                className="df-stage-step-btn"
                onClick={() => dispatch({ type: 'JUMP', phase: stepItem.jumpPhase })}
              >
                {current && (
                  <motion.span
                    layoutId="df-stage-step-bg"
                    className="df-stage-step-bg"
                    transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                    aria-hidden="true"
                  />
                )}
                <span className="df-stage-step-num">0{index + 1}</span>
                <span className="df-stage-step-name">{stepItem.label}</span>
              </button>
              <div className="df-stage-step-line">
                <motion.span
                  initial={false}
                  animate={{ scaleX: done ? 1 : current ? 0.65 : 0 }}
                  transition={easeTransition}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
