import { motion } from 'framer-motion';
import { FaAws, FaCloud, FaGithub, FaGoogle } from 'react-icons/fa';
import {
  HiArrowRight,
  HiCheck,
  HiOutlineArrowLeft,
  HiOutlineCube,
  HiOutlineShieldCheck,
  HiOutlineTerminal,
} from 'react-icons/hi';
import { MaskedTextReveal } from '../components/MotionPrimitives';
import { EXPO_EASE } from '../components/motionTokens';
import './Login.css';

export default function Login() {
  const loginWithGithub = () => {
    window.location.href = `${import.meta.env.VITE_BACKEND_URI}/auth/github`;
  };

  return (
    <main className="forge-login">
      <motion.header
        className="signin-header"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EXPO_EASE }}
      >
        <a className="signin-brand" href="/" aria-label="DeployForge home">
          <span>
            <FaCloud />
          </span>
          <strong>
            Deploy<span>Forge</span>
          </strong>
        </a>
        <a className="signin-back" href="/">
          <HiOutlineArrowLeft /> Back to home
        </a>
      </motion.header>

      <motion.div
        className="signin-layout"
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: EXPO_EASE }}
      >
        <section className="signin-story" aria-labelledby="signin-story-title">
          <div className="signin-story-copy">
            <motion.span
              className="signin-eyebrow"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: EXPO_EASE }}
            >
              <span /> BUILT FOR YOUR NEXT DEPLOYMENT
            </motion.span>
            <h1 id="signin-story-title">
              <MaskedTextReveal delay={0.14}>Your code.</MaskedTextReveal>
              <br />
              <MaskedTextReveal delay={0.2}>Any cloud.</MaskedTextReveal>
              <br />
              <MaskedTextReveal delay={0.26}>
                <span className="df-serif-italic">One workspace.</span>
              </MaskedTextReveal>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.32 }}
            >
              From your first commit to your next release.
              <br />
              Build, deploy, and keep everything in view.
            </motion.p>
          </div>

          <motion.div
            className="signin-deployment"
            aria-label="Example deployment workflow"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: EXPO_EASE }}
          >
            <div className="signin-demo-heading">
              <span>
                <HiOutlineTerminal /> Deployment workflow
              </span>
              <small>PREVIEW</small>
            </div>
            <div className="signin-demo-project">
              <span className="signin-repo-icon">
                <FaGithub />
              </span>
              <div>
                <strong>your-next-project</strong>
                <small>
                  main <span>·</span> Ready to ship
                </small>
              </div>
              <span className="signin-demo-tag">Production</span>
            </div>
            <ol className="signin-pipeline">
              {[
                {
                  icon: FaGithub,
                  title: 'Connect your repository',
                  subtitle: 'Start with the code you already have',
                  done: true,
                },
                {
                  icon: HiOutlineCube,
                  title: 'Build your container',
                  subtitle: 'A consistent image for every cloud',
                  done: true,
                },
                {
                  icon: FaCloud,
                  title: 'Make your next move',
                  subtitle: 'Choose a cloud. Deploy with confidence.',
                  done: false,
                },
              ].map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.li
                    key={step.title}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, delay: 0.36 + index * 0.1, ease: EXPO_EASE }}
                  >
                    <span className="signin-stage-icon">
                      <Icon />
                    </span>
                    <div>
                      <strong>{step.title}</strong>
                      <small>{step.subtitle}</small>
                    </div>
                    {step.done ? (
                      <HiCheck className="signin-stage-check" />
                    ) : (
                      <HiArrowRight className="signin-stage-arrow" />
                    )}
                  </motion.li>
                );
              })}
            </ol>
            <div className="signin-demo-footer">
              <HiOutlineShieldCheck /> Built for a more resilient application.
            </div>
          </motion.div>

          <motion.div
            className="signin-providers"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
          >
            <span>ONE PLATFORM. TWO CLOUDS.</span>
            <div>
              <span>
                <FaAws /> AWS ECS
              </span>
              <span>
                <FaGoogle /> Google Cloud Run
              </span>
            </div>
          </motion.div>
        </section>

        <section className="signin-access" aria-labelledby="signin-title">
          <motion.div
            className="signin-form"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: EXPO_EASE }}
          >
            <div className="signin-welcome-icon">
              <FaCloud />
              <span>
                <HiCheck />
              </span>
            </div>
            <span className="signin-form-kicker">YOUR NEXT RELEASE STARTS HERE</span>
            <h2 id="signin-title">
              Welcome to
              <br />
              Deploy<span className="df-serif-italic">Forge.</span>
            </h2>
            <p className="signin-description">
              Your projects. Your infrastructure.
              <br />
              Sign in to bring it all together.
            </p>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.18, ease: EXPO_EASE }}
              className="signin-github"
              type="button"
              onClick={loginWithGithub}
            >
              <FaGithub />
              <span>Continue with GitHub</span>
              <HiArrowRight />
            </motion.button>
            <p className="signin-account-note">Use your GitHub account to get started.</p>
            <div className="signin-security">
              <span>
                <HiOutlineShieldCheck />
              </span>
              <div>
                <strong>A familiar, secure sign-in</strong>
                <p>You’ll continue to GitHub to sign in and review the requested permissions.</p>
              </div>
            </div>
            <div className="signin-workspace-note">
              <span /> One account for your entire workspace
            </div>
          </motion.div>
          <div className="signin-access-footer">
            <HiOutlineCube /> Less setup. More shipping.
          </div>
        </section>
      </motion.div>

      <footer className="signin-footer">
        <span>© 2026 DeployForge</span>
        <span>From code to cloud, with confidence.</span>
      </footer>
    </main>
  );
}
