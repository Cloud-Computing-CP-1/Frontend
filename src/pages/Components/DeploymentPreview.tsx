import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Box,
  Check,
  Cloud,
  GitBranch,
  GitCommitHorizontal,
  Layers,
  Radio,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { FaGithub as Github } from 'react-icons/fa';
import { EditorialReveal } from '../../components/MotionPrimitives';
import { EXPO_EASE } from '../../components/motionTokens';

const stages = [
  {
    name: 'Build',
    icon: Box,
    title: 'Your code. Ready for the cloud.',
    description:
      'Turn your repository into a container image, with build progress and logs in one place.',
    lines: [
      'Repository connected · main',
      'Docker image built successfully',
      'Container image ready to deploy',
    ],
    status: 'Image ready',
    label: 'Container image',
    value: 'api-service:main',
    foot: 'One image, ready for your infrastructure.',
  },
  {
    name: 'Deploy',
    icon: Cloud,
    title: 'Choose your cloud. Ship your app.',
    description:
      'Select your infrastructure and follow your application from container image to running deployment.',
    lines: [
      'Container image selected',
      'Primary provider configured · AWS',
      'Application deployment complete',
    ],
    status: 'Deployment ready',
    label: 'Primary provider',
    value: 'Amazon Web Services',
    foot: 'A clear view of every deployment.',
  },
  {
    name: 'Monitor',
    icon: Activity,
    title: 'Know what is running. Stay ahead.',
    description:
      'Keep application health, cloud availability, and deployment history together in one workspace.',
    lines: [
      'Application health check passed',
      'Backup providers on standby',
      'Traffic routed to healthy application',
    ],
    status: 'Checks passing',
    label: 'Application health',
    value: 'Healthy & available',
    foot: 'Visibility across your entire deployment.',
  },
];

export default function DeploymentPreview() {
  const [selected, setSelected] = useState(0);
  const stage = stages[selected];

  return (
    <section className="deployment-preview section" aria-labelledby="preview-heading">
      <EditorialReveal className="preview-heading">
        <div>
          <span className="eyebrow">
            <Layers size={14} /> From commit to cloud
          </span>
          <h2 id="preview-heading">
            Less switching tabs.
            <br />
            <span className="df-serif-italic text-[#9aa7bd]">More shipping.</span>
          </h2>
        </div>
        <p>
          Your deployment journey, connected.
          <br />
          Bring builds, cloud deployments, and application health into one workspace.
        </p>
      </EditorialReveal>

      <EditorialReveal delay={0.1} className="preview-workspace">
        <div className="preview-toolbar">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
            </div>
            <span className="flex items-center gap-2 text-xs text-[#d6e2f5] font-medium">
              <Terminal size={14} className="text-[#7ba8ff]" /> DeployForge workspace
            </span>
          </div>
          <span className="preview-example">Interactive preview · sample data</span>
        </div>

        <div className="preview-body">
          <div className="preview-sidebar">
            <div className="preview-tabs" role="tablist" aria-label="Deployment workflow">
              {stages.map(({ name, icon: StageIcon }, index) => {
                const isSelected = index === selected;
                return (
                  <button
                    key={name}
                    id={`preview-tab-${index}`}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    aria-controls="preview-panel"
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelected(index)}
                    onKeyDown={(event) => {
                      const next =
                        event.key === 'ArrowRight' || event.key === 'ArrowDown'
                          ? (index + 1) % stages.length
                          : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
                            ? (index + stages.length - 1) % stages.length
                            : event.key === 'Home'
                              ? 0
                              : event.key === 'End'
                                ? stages.length - 1
                                : null;
                      if (next !== null) {
                        event.preventDefault();
                        setSelected(next);
                        document.getElementById(`preview-tab-${next}`)?.focus();
                      }
                    }}
                    className="relative"
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="preview-active-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#192844] border border-[#3a5c94]/60 -z-0"
                        style={{ boxShadow: 'inset 2px 0 0 #7ba8ff' }}
                      />
                    )}
                    <StageIcon size={16} className="relative z-10 shrink-0" />
                    <span className="relative z-10">{name}</span>
                    <span className="preview-tab-number relative z-10">0{index + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className="preview-sidebar-note">
              <ShieldCheck size={18} className="text-[#7ba8ff] mb-2" />
              <p>
                One workflow.
                <br />
                Every cloud.
              </p>
            </div>
          </div>

          <div
            className="preview-panel"
            id="preview-panel"
            role="tabpanel"
            aria-labelledby={`preview-tab-${selected}`}
            tabIndex={0}
          >
            <div className="preview-project">
              <div className="preview-project-icon">
                <Github size={21} />
              </div>
              <div>
                <strong>api-service</strong>
                <span>
                  <GitBranch size={12} /> main <i /> Production
                </span>
              </div>
              <span className="preview-ready">
                <span />
                {stage.status}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selected}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EXPO_EASE }}
                className="preview-details"
              >
                <div className="preview-stage-copy">
                  <h3>{stage.title}</h3>
                  <p>{stage.description}</p>
                </div>

                <div className="preview-console">
                  <div className="preview-console-label">
                    <GitCommitHorizontal size={14} /> Deployment activity <span>EXAMPLE</span>
                  </div>
                  {stage.lines.map((line, index) => (
                    <motion.div
                      className="preview-log"
                      key={line}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.08, ease: EXPO_EASE }}
                    >
                      <span>0{index + 1}</span>
                      <Check size={14} />
                      <span>{line}</span>
                      <span>done</span>
                    </motion.div>
                  ))}
                </div>

                <div className="preview-result">
                  <div>
                    <span>{stage.label}</span>
                    <strong>{stage.value}</strong>
                  </div>
                  <div className="preview-result-icon">
                    <Radio size={22} />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="preview-panel-footer">
              <span>
                <ShieldCheck size={14} />
                {stage.foot}
              </span>
              <a href="/login">
                Open your workspace <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </EditorialReveal>
    </section>
  );
}
