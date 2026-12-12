import { useEffect, useReducer, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Check,
  Globe,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Zap,
} from 'lucide-react';
import { FaAws, FaDocker, FaGoogle } from 'react-icons/fa';
import { demoReducer, initialDemoState, phases, providerState } from './failoverDemo';
import type { CloudState, PhaseName } from './failoverDemo';
import { EXPO_EASE } from '../../components/motionTokens';
import './HeroDeployment.css';

const pipelineSteps: {
  num: string;
  title: string;
  detail: string;
  jumpPhase: PhaseName;
  icon: ComponentType<{ className?: string }>;
}[] = [
  {
    num: '01',
    title: 'Detect Outage',
    detail: 'Health probe flags AWS offline',
    jumpPhase: 'AWS_FAILURE',
    icon: Zap,
  },
  {
    num: '02',
    title: 'Select Standby Cloud',
    detail: 'Picks healthy Google Cloud Run',
    jumpPhase: 'FAILOVER_TO_GCP',
    icon: Layers,
  },
  {
    num: '03',
    title: 'Boot Synced Image',
    detail: 'Starts container without rebuilding',
    jumpPhase: 'GCP_STARTING',
    icon: FaDocker,
  },
  {
    num: '04',
    title: 'Switch Cloudflare DNS',
    detail: 'Routes domain to live Global IP',
    jumpPhase: 'RUNNING_GCP',
    icon: Globe,
  },
];

const storyHeadlines: Record<PhaseName, string> = {
  NORMAL_AWS: 'Traffic running live on AWS ECS Fargate',
  AWS_FAILURE: 'Primary AWS outage detected automatically',
  DETECTING_AWS_FAILURE: 'Isolating AWS & preparing standby cloud',
  FAILOVER_TO_GCP: 'Syncing container image to Google Cloud Run',
  GCP_STARTING: 'Starting Cloud Run service & Load Balancer',
  GCP_HEALTHY: 'Google Cloud Run passed HTTP 200 check',
  REDIRECTING_TO_GCP: 'Cloudflare switching live DNS target',
  RUNNING_GCP: 'Failover complete — serving from Google Cloud',
  MONITORING_GCP: 'Zero downtime across cloud failover',
  RESET: 'Restarting live failover walkthrough',
};

const stateLabel: Record<CloudState, string> = {
  primary: 'ACTIVE · 100%',
  standby: 'STANDBY READY',
  outage: 'OUTAGE',
  starting: 'STARTING...',
  healthy: 'READY · 200 OK',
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

  const easeTransition = { duration: reducedMotion ? 0 : 0.3, ease: EXPO_EASE };
  const awsState = providerState(demo.phase, 'aws');
  const gcpState = providerState(demo.phase, 'gcp');
  const activeStepIndex = phase.step;
  const awsTrafficPct = phase.active === 'aws' ? 100 : 0;
  const gcpTrafficPct = phase.active === 'gcp' ? 100 : 0;

  return (
    <div
      ref={container}
      className={`failover-demo df-bento-shell ${stopped ? 'is-paused' : ''}`}
      data-phase={demo.phase}
      role="group"
      aria-label="Interactive two-cloud failover walkthrough"
    >
      {/* TILE 1 (Top-Left Wide): Clear Visual Flow — Domain -> Control Plane -> AWS / GCP */}
      <section className="df-bento-cell df-bento-hero-cell">
        <div className="df-bento-topbar">
          <div className={`df-bento-live-tag tone-${phase.tone}`}>
            <span className={`df-bento-dot is-${phase.tone}`} />
            <span>{phase.router}</span>
          </div>

          <div className="df-bento-controls">
            {demo.phase === 'NORMAL_AWS' && !reducedMotion && (
              <button
                type="button"
                className="failover-button is-pill"
                onClick={() => dispatch({ type: 'NEXT' })}
              >
                <Zap size={12} />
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
                <SkipForward size={12} />
                <span>Next step</span>
              </button>
            ) : (
              <button
                type="button"
                className="failover-button"
                onClick={() => dispatch({ type: 'TOGGLE_PAUSE' })}
                aria-label={demo.paused ? 'Resume demo' : 'Pause demo'}
              >
                {demo.paused ? <Play size={12} /> : <Pause size={12} />}
                <span>{demo.paused ? 'Resume' : 'Pause'}</span>
              </button>
            )}
            <button
              type="button"
              className="failover-button is-icon"
              onClick={() => dispatch({ type: 'REPLAY' })}
              aria-label="Replay demo"
              title="Replay"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        </div>

        {/* Spacious Dual-Cloud Router Canvas */}
        <div className="df-router-canvas">
          {/* Source & Edge Strip */}
          <div className="df-router-edge-bar">
            <div className="df-router-edge-item">
              <FaDocker className="df-edge-docker" />
              <span>my-app:latest</span>
            </div>
            <div className="df-router-beam" aria-hidden="true">
              <span />
            </div>
            <div className="df-router-edge-item">
              <Globe size={14} className="df-edge-globe" />
              <span>app.deployforge.online</span>
            </div>
          </div>

          {/* Two Generous Non-Wrapping Cloud Target Cards */}
          <div className="df-router-cards">
            <div
              className={`failover-provider df-target-card is-${awsState}`}
              data-cloud="aws"
              data-status={awsState}
            >
              {phase.active === 'aws' && (
                <motion.span
                  layoutId="df-router-active-ring"
                  className="df-target-active-ring"
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  aria-hidden="true"
                />
              )}
              <div className="df-target-top">
                <span className="df-target-icon-box">
                  <FaAws className="df-cloud-logo-aws" />
                </span>
                <span className="df-cloud-item-badge">
                  {awsState === 'outage' ? <AlertTriangle size={11} /> : <Check size={11} />}
                  <span>{stateLabel[awsState]}</span>
                </span>
              </div>
              <div className="df-target-body">
                <strong>AWS ECS Fargate</strong>
                <small>ap-south-1 · Application LB</small>
              </div>
            </div>

            <div
              className={`failover-provider df-target-card is-${gcpState}`}
              data-cloud="gcp"
              data-status={gcpState}
            >
              {phase.active === 'gcp' && (
                <motion.span
                  layoutId="df-router-active-ring"
                  className="df-target-active-ring"
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  aria-hidden="true"
                />
              )}
              <div className="df-target-top">
                <span className="df-target-icon-box">
                  <FaGoogle className="df-cloud-logo-gcp" />
                </span>
                <span className="df-cloud-item-badge">
                  {gcpState === 'primary' || gcpState === 'healthy' ? (
                    <Check size={11} />
                  ) : (
                    <Activity size={11} />
                  )}
                  <span>{stateLabel[gcpState]}</span>
                </span>
              </div>
              <div className="df-target-body">
                <strong>Google Cloud Run</strong>
                <small>asia-south1 · Global LB</small>
              </div>
            </div>
          </div>
        </div>

        <div className="df-bento-cell-copy">
          <AnimatePresence mode="wait">
            <motion.h3
              key={demo.phase}
              initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : -6 }}
              transition={easeTransition}
            >
              {storyHeadlines[demo.phase]}
            </motion.h3>
          </AnimatePresence>
          <p>{phase.notice} · Watch live traffic cut over between AWS and Google Cloud.</p>
        </div>
      </section>

      {/* TILE 2 (Right Tall): Clear Vertical Timeline Rail (Click any step to inspect) */}
      <section className="df-bento-cell df-bento-steps-cell">
        <div className="df-steps-header">
          <span className="df-cell-kicker">HOW FAILOVER WORKS</span>
          <span className="df-cell-hint">Click any step</span>
        </div>

        <ol className="df-vertical-steps" aria-label="Failover progression steps">
          <div className="df-vertical-rail" aria-hidden="true">
            <motion.div
              className="df-vertical-rail-fill"
              animate={{
                scaleY:
                  demo.phase === 'RUNNING_GCP' || demo.phase === 'MONITORING_GCP'
                    ? 1
                    : activeStepIndex < 0
                      ? 0
                      : (activeStepIndex + 1) / 4,
              }}
              transition={{ duration: reducedMotion ? 0 : 0.45, ease: EXPO_EASE }}
            />
          </div>

          {pipelineSteps.map((step, index) => {
            const Icon = step.icon;
            const isDone =
              activeStepIndex > index ||
              demo.phase === 'RUNNING_GCP' ||
              demo.phase === 'MONITORING_GCP';
            const isCurrent = activeStepIndex === index && !isDone;
            return (
              <li
                key={step.num}
                className={`failover-step df-vstep ${isDone ? 'is-complete' : ''} ${isCurrent ? 'is-current' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="df-vstep-dot">
                  {isDone ? <Check size={11} /> : <span>{step.num}</span>}
                </span>
                <button
                  type="button"
                  className="df-vstep-card"
                  onClick={() => dispatch({ type: 'JUMP', phase: step.jumpPhase })}
                >
                  <div className="df-vstep-title">
                    <Icon className="df-vstep-icon" />
                    <strong>{step.title}</strong>
                  </div>
                  <small>{step.detail}</small>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="df-bento-cell-copy">
          <h3>Zero manual intervention</h3>
          <p>Automatic detection, image sync, and DNS failover in one workflow.</p>
        </div>
      </section>

      {/* TILE 3 (Bottom-Left): Crystal-Clear Live Traffic Split Meter */}
      <section className="df-bento-cell df-bento-split-cell">
        <span className="df-cell-kicker">LIVE TRAFFIC DISTRIBUTION</span>

        <div className="df-split-meters">
          <div className="df-split-row">
            <div className="df-split-label">
              <span>AWS ECS (Primary)</span>
              <strong className={awsState === 'outage' ? 'is-down' : ''}>
                {awsState === 'outage' ? '0% · Offline' : `${awsTrafficPct}%`}
              </strong>
            </div>
            <div className="df-split-track">
              <motion.span
                className={`df-split-fill ${awsState === 'outage' ? 'is-down' : ''}`}
                animate={{ scaleX: awsTrafficPct / 100 }}
                transition={{ duration: reducedMotion ? 0 : 0.45, ease: EXPO_EASE }}
              />
            </div>
          </div>

          <div className="df-split-row">
            <div className="df-split-label">
              <span>Google Cloud Run (Failover)</span>
              <strong className={gcpTrafficPct === 100 ? 'is-up' : ''}>
                {gcpTrafficPct === 100
                  ? '100% · Active'
                  : gcpState === 'starting' || gcpState === 'healthy'
                    ? 'Preparing...'
                    : '0% · Standby'}
              </strong>
            </div>
            <div className="df-split-track">
              <motion.span
                className="df-split-fill is-gcp"
                animate={{ scaleX: gcpTrafficPct / 100 }}
                transition={{ duration: reducedMotion ? 0 : 0.45, ease: EXPO_EASE }}
              />
            </div>
          </div>
        </div>

        <div className="df-bento-cell-copy">
          <h3>Instant cloud routing</h3>
          <p>Shifts requests away from failing regions the moment health drops.</p>
        </div>
      </section>

      {/* TILE 4 (Bottom-Center): Clear Live Domain & Health Check Readout */}
      <section className="df-bento-cell df-bento-probe-cell">
        <span className="df-cell-kicker">ENDPOINT &amp; DNS STATUS</span>

        <div className="df-probe-box">
          <div className="df-probe-row">
            <span>Container Image</span>
            <code>my-app:latest</code>
          </div>
          <div className="df-probe-row">
            <span>DNS Record</span>
            <code>{phase.active === 'gcp' ? 'A -> Global LB' : 'CNAME -> AWS ALB'}</code>
          </div>
          <div className="df-probe-row">
            <span>Health Check</span>
            <span className={`df-probe-pill ${phase.active ? 'is-ok' : ''}`}>
              <ShieldCheck size={12} />
              <span>{phase.active ? 'HTTP 200 OK' : 'Verifying...'}</span>
            </span>
          </div>
        </div>

        <div className="df-bento-cell-copy">
          <h3>Same URL, no rebuilds</h3>
          <p>Your custom domain stays live on the exact same container image.</p>
        </div>
      </section>
    </div>
  );
}
