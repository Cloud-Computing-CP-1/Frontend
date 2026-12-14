import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiActivity,
  FiArrowUpRight,
  FiCloud,
  FiGrid,
  FiKey,
  FiLayers,
  FiMenu,
  FiRefreshCw,
  FiSettings,
  FiX,
} from "react-icons/fi";
import type { AuthUser } from "../../React-Query/Auth";
import { UsegetProjects } from "../../React-Query/GetProjects";
import { isProjectDeploymentActive } from "../project.service";
import { formatTimestamp } from "../workspace.utils";
import "../Workspace.css";

export type WorkspaceSection = "overview" | "projects" | "deployments" | "environment" | "settings";

export default function WorkspaceLayout({
  user,
  active,
  children,
  projectId,
}: {
  user?: AuthUser;
  active: WorkspaceSection;
  children: ReactNode;
  projectId?: string;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const queryClient = useQueryClient();
  const activeDeployCount = useIsMutating({ mutationKey: ["deploy-project"] });
  const projectsQuery = UsegetProjects(Boolean(user?.id));
  const [dismissedKeys, setDismissedKeys] = useState<Record<string, boolean>>({});
  const name = user?.username || user?.email || "Your workspace";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const pendingMutationProjectIds = new Set(
    activeDeployCount > 0
      ? queryClient
          .getMutationCache()
          .findAll({ mutationKey: ["deploy-project"], status: "pending" })
          .map((mutation) => String(mutation.options.mutationKey?.[1] ?? ""))
          .filter(Boolean)
      : []
  );

  const userProjects = (projectsQuery.data || []).filter(
    (project) => !user?.id || String(project.user_id) === String(user.id)
  );

  const activeDeployments = userProjects
    .filter(
      (project) =>
        isProjectDeploymentActive(project.statuss) || pendingMutationProjectIds.has(String(project.id))
    )
    .map((project) => ({
      id: String(project.id),
      key: `${project.id}:${project.updated_at || project.statuss}`,
      name: project.projects_name,
      provider: project.cloud_provider || "Cloud provider",
      status: pendingMutationProjectIds.has(String(project.id))
        ? "DEPLOYING"
        : project.statuss.toUpperCase(),
      startedAt: project.updated_at || project.created_at,
    }))
    .filter((item) => !dismissedKeys[item.key]);

  for (const pendingId of pendingMutationProjectIds) {
    if (!activeDeployments.some((item) => item.id === pendingId)) {
      const key = `${pendingId}:pending`;
      if (!dismissedKeys[key]) {
        activeDeployments.push({
          id: pendingId,
          key,
          name: `Project #${pendingId}`,
          provider: "Cloud provider",
          status: "DEPLOYING",
          startedAt: new Date().toISOString(),
        });
      }
    }
  }

  useEffect(() => () => {
    document.body.style.overflow = "";
  }, []);

  const closeDrawer = () => {
    drawer.current?.close();
    document.body.style.overflow = "";
  };

  const projectQuery = projectId ? `&project=${encodeURIComponent(projectId)}` : "";
  const links = [
    { id: "overview", label: "Overview", icon: FiGrid, to: "/dashboard" },
    { id: "projects", label: "Projects", icon: FiLayers, to: "/projects" },
    { id: "deployments", label: "Deployments", icon: FiActivity, to: `/dashboard?view=deployments${projectQuery}` },
    {
      id: "environment",
      label: "Environment",
      icon: FiKey,
      to: projectId ? `/projects/${projectId}?tab=environment` : "/dashboard?view=environment",
    },
    {
      id: "settings",
      label: "Settings",
      icon: FiSettings,
      to: projectId ? `/projects/${projectId}?tab=settings` : "/dashboard?view=settings",
    },
  ];

  const brand = (
    <Link to="/dashboard" className="dfw-brand" onClick={closeDrawer}>
      <span>
        <FiCloud />
      </span>
      <strong>
        Deploy<span>Forge</span>
      </strong>
    </Link>
  );

  const renderNav = (inDrawer: boolean) => (
    <nav aria-label="Workspace navigation">
      {links.map((item) => {
        const isCurrent = active === item.id;
        return (
          <Link
            key={item.id}
            to={item.to}
            onClick={closeDrawer}
            aria-current={isCurrent ? "page" : undefined}
            className="relative"
          >
            {isCurrent && !inDrawer && (
              <motion.span
                layoutId="workspace-nav-pill"
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
                className="dfw-nav-active-bg"
                aria-hidden="true"
              />
            )}
            <item.icon className="relative z-10" />
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderSidebarContent = (inDrawer: boolean) => (
    <>
      <div className="dfw-sidebar-brand">{brand}</div>
      <div className="dfw-workspace-label">
        Workspace <span>Personal</span>
      </div>
      {renderNav(inDrawer)}
      <div className="dfw-sidebar-bottom">
        <div className="dfw-account">
          <span className="dfw-avatar">{initials}</span>
          <div>
            <strong>{name}</strong>
            <small>{user?.email || "Personal workspace"}</small>
          </div>
        </div>
        <Link to="/" onClick={closeDrawer}>
          DeployForge home <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="dfw-shell">
      <a className="dfw-skip" href="#workspace-content">
        Skip to content
      </a>
      <div className="dfw-mobile-bar">
        {brand}
        <button
          type="button"
          className="dfw-button"
          aria-label="Open workspace navigation"
          aria-haspopup="dialog"
          onClick={() => {
            drawer.current?.showModal();
            document.body.style.overflow = "hidden";
          }}
        >
          <FiMenu />
        </button>
      </div>
      <aside className="dfw-sidebar">{renderSidebarContent(false)}</aside>
      <dialog
        ref={drawer}
        className="dfw-drawer"
        aria-label="Workspace navigation"
        onClose={() => {
          document.body.style.overflow = "";
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
      >
        <div className="dfw-drawer-inner">
          <button
            type="button"
            autoFocus
            className="dfw-drawer-close dfw-button"
            aria-label="Close navigation"
            onClick={closeDrawer}
          >
            <FiX />
          </button>
          {renderSidebarContent(true)}
        </div>
      </dialog>
      <main id="workspace-content" className="dfw-main">
        <div className="dfw-content">
          <AnimatePresence>
            {activeDeployments.length > 0 && (
              <div className="dfw-deploy-notices" role="status" aria-live="polite" aria-label="Active deployment notifications">
                {activeDeployments.map((item) => (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="dfw-deploy-notice"
                    data-deploying-project={item.id}
                  >
                    <span className="dfw-deploy-notice-icon">
                      <FiRefreshCw className="dfw-spin" aria-hidden="true" />
                    </span>
                    <div className="dfw-deploy-notice-body">
                      <strong>Deployment started for {item.name}</strong>
                      <span>
                        {item.provider} · Status: {item.status} · Started{" "}
                        {item.startedAt ? formatTimestamp(item.startedAt) : "just now"} · In progress
                      </span>
                    </div>
                    <div className="dfw-deploy-notice-actions">
                      <Link className="dfw-deploy-notice-link" to={`/projects/${item.id}?tab=deployments`}>
                        View status <FiArrowUpRight aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        className="dfw-deploy-notice-dismiss"
                        aria-label={`Dismiss deployment notification for ${item.name}`}
                        onClick={() => setDismissedKeys((prev) => ({ ...prev, [item.key]: true }))}
                      >
                        <FiX aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
          {children}
        </div>
      </main>
    </div>
  );
}
