export type Provider = 'aws' | 'gcp';
export type CloudState = 'primary' | 'standby' | 'outage' | 'starting' | 'healthy';

type Phase = {
  duration: number;
  next: PhaseName;
  router: string;
  notice: string;
  message: string;
  application: string;
  active: Provider | null;
  aws: CloudState;
  gcp: CloudState;
  step: number;
  tone: 'normal' | 'danger' | 'warning' | 'success';
};

export type PhaseName =
  | 'NORMAL_AWS'
  | 'AWS_FAILURE'
  | 'DETECTING_AWS_FAILURE'
  | 'FAILOVER_TO_GCP'
  | 'GCP_STARTING'
  | 'GCP_HEALTHY'
  | 'REDIRECTING_TO_GCP'
  | 'RUNNING_GCP'
  | 'MONITORING_GCP'
  | 'RESET';

export const phases: Record<PhaseName, Phase> = {
  NORMAL_AWS: {
    duration: 3000,
    next: 'AWS_FAILURE',
    router: 'Monitoring',
    notice: 'AWS ECS & ALB operational',
    message: 'Application healthy · Running on AWS',
    application: 'Serving traffic via AWS ALB',
    active: 'aws',
    aws: 'primary',
    gcp: 'standby',
    step: -1,
    tone: 'normal',
  },
  AWS_FAILURE: {
    duration: 450,
    next: 'DETECTING_AWS_FAILURE',
    router: 'AWS health check failed',
    notice: 'Primary cloud unavailable',
    message: 'AWS ECS outage detected',
    application: 'Failover protection active',
    active: null,
    aws: 'outage',
    gcp: 'standby',
    step: 0,
    tone: 'danger',
  },
  DETECTING_AWS_FAILURE: {
    duration: 750,
    next: 'FAILOVER_TO_GCP',
    router: 'Outage confirmed',
    notice: 'Preparing standby cloud',
    message: 'Switching target to Google Cloud',
    application: 'Failover protection active',
    active: null,
    aws: 'outage',
    gcp: 'standby',
    step: 0,
    tone: 'danger',
  },
  FAILOVER_TO_GCP: {
    duration: 950,
    next: 'GCP_STARTING',
    router: 'Failover initiated',
    notice: 'Syncing container to Cloud Run',
    message: 'Deploying container to Google Cloud',
    application: 'Failover protection active',
    active: null,
    aws: 'outage',
    gcp: 'standby',
    step: 1,
    tone: 'warning',
  },
  GCP_STARTING: {
    duration: 1400,
    next: 'GCP_HEALTHY',
    router: 'Provisioning Cloud Run',
    notice: 'Attaching Serverless NEG & LB',
    message: 'Starting service on Google Cloud',
    application: 'Failover protection active',
    active: null,
    aws: 'outage',
    gcp: 'starting',
    step: 2,
    tone: 'warning',
  },
  GCP_HEALTHY: {
    duration: 750,
    next: 'REDIRECTING_TO_GCP',
    router: 'Health check passed',
    notice: 'Google Cloud Run is ready',
    message: 'New deployment verified healthy',
    application: 'Failover protection active',
    active: null,
    aws: 'outage',
    gcp: 'healthy',
    step: 2,
    tone: 'warning',
  },
  REDIRECTING_TO_GCP: {
    duration: 900,
    next: 'RUNNING_GCP',
    router: 'Updating Cloudflare DNS',
    notice: 'Switching route to Global IP',
    message: 'Routing traffic to Google Cloud',
    application: 'Connecting to Google Cloud',
    active: null,
    aws: 'outage',
    gcp: 'healthy',
    step: 3,
    tone: 'warning',
  },
  RUNNING_GCP: {
    duration: 2400,
    next: 'MONITORING_GCP',
    router: 'Failover complete',
    notice: 'Google Cloud is active primary',
    message: 'Automatic failover completed',
    application: 'Serving traffic via Cloud Run',
    active: 'gcp',
    aws: 'outage',
    gcp: 'primary',
    step: 3,
    tone: 'success',
  },
  MONITORING_GCP: {
    duration: 1600,
    next: 'RESET',
    router: 'Monitoring',
    notice: 'Both clouds tracked in real time',
    message: 'Application healthy · Running on Google Cloud',
    application: 'Serving traffic via Cloud Run',
    active: 'gcp',
    aws: 'outage',
    gcp: 'primary',
    step: 3,
    tone: 'success',
  },
  RESET: {
    duration: 600,
    next: 'NORMAL_AWS',
    router: 'Demo restarting',
    notice: 'Replaying two-cloud failover',
    message: 'If one cloud fails, the second takes over.',
    application: 'Serving traffic via Cloud Run',
    active: 'gcp',
    aws: 'outage',
    gcp: 'primary',
    step: 3,
    tone: 'normal',
  },
};

export const initialDemoState = { phase: 'NORMAL_AWS' as PhaseName, paused: false, replay: 0 };

export function demoReducer(
  state: typeof initialDemoState,
  action:
    | { type: 'NEXT' | 'TOGGLE_PAUSE' | 'REPLAY' }
    | { type: 'JUMP'; phase: PhaseName }
): typeof initialDemoState {
  switch (action.type) {
    case 'NEXT':
      return { ...state, phase: phases[state.phase].next };
    case 'TOGGLE_PAUSE':
      return { ...state, paused: !state.paused };
    case 'REPLAY':
      return { ...initialDemoState, replay: state.replay + 1 };
    case 'JUMP':
      return { ...state, phase: action.phase, paused: true };
  }
}

export function providerState(phase: PhaseName, provider: Provider): CloudState {
  return provider === 'aws' ? phases[phase].aws : phases[phase].gcp;
}
