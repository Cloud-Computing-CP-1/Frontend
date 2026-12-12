import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { FaCloud } from "react-icons/fa";
import { HiArrowRight, HiMenu, HiX } from "react-icons/hi";
import { UsergetUser } from "../../React-Query/Auth";
import { EXPO_EASE } from "../../components/motionTokens";
import "./PublicNavbar.css";

export default function PublicNavbar({ items = ["Product", "How It Works", "Pricing"] }: { items?: string[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { data: user, isLoading, isError } = UsergetUser();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);
  });

  const loggedIn = Boolean(user?.id) && !isError;
  const label = loggedIn ? "Dashboard" : "Login";
  const nav = items;

  const authAction = isLoading ? (
    <span className="df-auth-loading" role="status" aria-label="Checking session" />
  ) : (
    <Link
      key={label}
      className="df-auth-link"
      to={loggedIn ? "/dashboard" : "/login"}
      onClick={() => setMenuOpen(false)}
    >
      <span>{label}</span>
      <HiArrowRight />
    </Link>
  );

  return (
    <motion.header
      initial={{ y: -14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EXPO_EASE }}
      className={`df-nav df-public-nav ${scrolled ? "is-scrolled" : ""}`}
    >
      <Link className="df-brand" to="/" aria-label="DeployForge home">
        <span className="df-brand-icon">
          <FaCloud />
          <i />
        </span>
        <span className="df-brand-wordmark">
          Deploy<span>Forge</span>
          <small>YOUR CLOUD CONTROL PLANE</small>
        </span>
      </Link>

      <nav
        id="public-navigation"
        aria-label="Main navigation"
        className={menuOpen ? "open" : ""}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setMenuOpen(false);
            document.getElementById("public-menu-toggle")?.focus();
          }
        }}
      >
        {nav.map((item) => (
          <a
            onClick={() => setMenuOpen(false)}
            href={`#${item.toLowerCase().replaceAll(" ", "-")}`}
            key={item}
          >
            {item}
          </a>
        ))}
        <div className="df-mobile-auth">{authAction}</div>
      </nav>

      <div className="df-public-actions">{authAction}</div>

      <button
        type="button"
        id="public-menu-toggle"
        className="menu-button"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        aria-controls="public-navigation"
        onClick={() => setMenuOpen((value) => !value)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={menuOpen ? "close" : "open"}
            initial={{ opacity: 0, rotate: -45 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, rotate: 45 }}
            transition={{ duration: 0.16 }}
            className="grid place-items-center"
          >
            {menuOpen ? <HiX /> : <HiMenu />}
          </motion.span>
        </AnimatePresence>
      </button>
    </motion.header>
  );
}
