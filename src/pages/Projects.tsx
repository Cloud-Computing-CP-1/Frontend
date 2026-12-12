import { StatusBadge } from "./Components/WorkspaceUI";
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBox,
  FiGitBranch,
  FiGithub,
  FiKey,
  FiLayers,
  FiPlus,
  FiSearch,
  FiSettings,
  FiX,
} from "react-icons/fi";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { UsergetUser } from "../React-Query/Auth";
import { UsegetMyrepo } from "../React-Query/GetMyRepo";
import { UsegetProjects } from "../React-Query/GetProjects";
import { useQueryClient } from "@tanstack/react-query";
import type { RepoItem } from "./Components/AllRepo";
import { projectRepository } from "./project.service";
import { UseStateContext } from "../context/AuthContext";
import CurrentProjectImage from "./Components/CurrentProjectImage";
import ProjectEnvironment from "./Components/ProjectEnvironment";
import WorkspaceLayout from "./Components/WorkspaceLayout";
import ProjectSettings from "./Components/ProjectSettings";
import DeploymentLink from "./Components/DeploymentLink";
import ProjectDeployments from "./Components/ProjectDeployments";
import DeployProject from "./Components/DeployProject";
import { EXPO_EASE } from "../components/motionTokens";

export default function Projects() {
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId } = useParams();
  const [searchParams] = useSearchParams();
  const showingEnvironment = searchParams.get("tab") === "environment";
  const showingSettings = searchParams.get("tab") === "settings";
  const showingDeployments = searchParams.get("tab") === "deployments";
  const { data: user, isLoading: userLoading, isError: userError } = UsergetUser();
  const { data: repos, isLoading: reposLoading, isError: reposError, refetch } = UsegetMyrepo();
  const { data: allProjects = [], isLoading: projectsLoading, isError: projectsError, refetch: refetchProjects } = UsegetProjects();
  const queryClient = useQueryClient();
  const userId = user?.id == null ? "" : String(user.id);
  const projects = allProjects.filter((item) => String(item.user_id) === userId);
  const project = projects.find((item) => String(item.id) === projectId);
  const [creating, setCreating] = useState(Boolean(location.state?.openCreate));
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<RepoItem | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const repoList: RepoItem[] = Array.isArray(repos) ? repos : [];
  const filtered = repoList.filter((repo) =>
    `${repo.full_name} ${repo.name}`.toLowerCase().includes(search.toLowerCase())
  );

  const close = () => {
    setCreating(false);
    setName("");
    setSearch("");
    setSelected(null);
    setError("");
  };

  const { axiosInstance } = UseStateContext()!;
  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !userId || !name.trim() || !selected || saving) return;
    setSaving(true);
    try {
      const response = await axiosInstance.post("/project/create", {
        project_name: name.trim(),
        repo_name: selected.clone_url || selected.html_url,
        repo_id: selected.id,
        repo_owner: selected.owner?.login || selected.full_name.split("/")[0],
        repo_branch: selected.default_branch || "main",
        repo_email: user.email,
      });
      if (!response.data.Status || response.data.responseData?.id == null) {
        throw new Error("Project creation failed.");
      }
      await queryClient.invalidateQueries({ queryKey: ["get-projects"] });
      close();
      navigate(`/projects/${response.data.responseData.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create the project. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (userLoading) {
    return (
      <main className="min-h-screen bg-[var(--background)] flex items-center justify-center text-sm text-[var(--text-secondary)]">
        Loading your projects...
      </main>
    );
  }

  if (userError || !userId) {
    return (
      <main className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
        <div className="df-glass-card rounded-2xl p-8 text-center">
          <p className="text-sm text-[var(--text-secondary)] mb-4">Please sign in to view your projects.</p>
          <Link to="/login" className="text-[var(--primary-soft)] font-semibold hover:underline">
            Go to login
          </Link>
        </div>
      </main>
    );
  }

  const projectRepositoryInfo = project ? projectRepository(project) : null;
  const activeTab = showingDeployments
    ? "deployments"
    : showingEnvironment
      ? "environment"
      : showingSettings
        ? "settings"
        : "overview";

  return (
    <WorkspaceLayout
      user={user}
      active={
        showingDeployments
          ? "deployments"
          : showingEnvironment
            ? "environment"
            : showingSettings
              ? "settings"
              : "projects"
      }
      projectId={project?.id}
    >
      <section className="dfw-page-enter">
        <div>
          {projectsLoading ? (
            <div className="df-glass-card rounded-2xl p-8 text-sm text-[var(--text-secondary)]">
              Loading projects...
            </div>
          ) : projectsError ? (
            <div role="alert" className="df-glass-card rounded-2xl p-8 text-sm text-rose-400">
              Could not load projects.{" "}
              <button
                type="button"
                onClick={() => refetchProjects()}
                className="text-[var(--primary-soft)] font-semibold cursor-pointer underline"
              >
                Retry
              </button>
            </div>
          ) : projectId ? (
            project ? (
              <>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] hover:text-white mb-6 transition-colors"
                >
                  <FiArrowLeft /> All projects
                </Link>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EXPO_EASE }}
                  className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 pb-6 border-b border-[var(--border)]"
                >
                  <div className="min-w-0">
                    <p className="dfw-eyebrow mb-2">Project workspace</p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.04em] break-words text-[var(--text-primary)]">
                      {project.projects_name}
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-2">
                      Your deployments, image builds, and application configuration, in one place.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/build", { state: { repo: projectRepositoryInfo, projectId: project.id } })
                    }
                    className="dfw-button dfw-primary shrink-0 px-5 py-3"
                  >
                    <FiBox className="w-4 h-4" /> Build Image
                  </button>
                </motion.div>

                <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 shadow-xs xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--primary-soft)] border border-[var(--border)]">
                      <FiGithub className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Source repository
                      </p>
                      <p className="mt-1 break-all text-sm font-medium text-[var(--text-primary)]">
                        {projectRepositoryInfo?.full_name}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      <FiGitBranch /> {project.branch}
                    </span>
                    <StatusBadge status={project.statuss} />
                  </div>
                </div>

                <DeploymentLink
                  url={project.deployment_url}
                  projectName={project.projects_name}
                  cloudProvider={project.cloud_provider}
                />

                {!showingEnvironment && !showingSettings && (
                  <DeployProject key={project.id} projectId={String(project.id)} />
                )}

                <nav
                  aria-label="Project sections"
                  className="mt-8 mb-6 flex flex-wrap gap-x-2 border-b border-[var(--border)]"
                >
                  {[
                    { id: "overview", label: "Overview & builds", icon: FiBox, to: `/projects/${project.id}` },
                    {
                      id: "deployments",
                      label: "Deployments",
                      icon: FiLayers,
                      to: `/projects/${project.id}?tab=deployments`,
                    },
                    {
                      id: "environment",
                      label: "Environment variables",
                      icon: FiKey,
                      to: `/projects/${project.id}?tab=environment`,
                    },
                    {
                      id: "settings",
                      label: "Settings",
                      icon: FiSettings,
                      to: `/projects/${project.id}?tab=settings`,
                    },
                  ].map((tab) => {
                    const isCurrent = activeTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <Link
                        key={tab.id}
                        to={tab.to}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`relative inline-flex items-center gap-2 px-3.5 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#7ba8ff] ${
                          isCurrent
                            ? "text-[var(--text-primary)] font-semibold"
                            : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <Icon className={isCurrent ? "text-[var(--primary-soft)]" : ""} />
                        <span>{tab.label}</span>
                        {isCurrent && (
                          <motion.span
                            layoutId="project-tab-underline"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--primary-soft)]"
                          />
                        )}
                      </Link>
                    );
                  })}
                </nav>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${project.id}-${searchParams.get("tab") || "overview"}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: EXPO_EASE }}
                    className="dfw-page-enter"
                  >
                    {showingEnvironment ? (
                      <ProjectEnvironment key={project.id} projectId={project.id} />
                    ) : showingSettings ? (
                      <ProjectSettings project={project} />
                    ) : showingDeployments ? (
                      <ProjectDeployments key={project.id} projectId={String(project.id)} />
                    ) : (
                      <>
                        <ProjectDeployments key={project.id} projectId={String(project.id)} compact />
                        <CurrentProjectImage projectId={project.id} />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            ) : (
              <div role="alert" className="df-glass-card rounded-2xl p-8">
                <h1 className="font-semibold text-[var(--text-primary)]">Project not found</h1>
                <Link to="/projects" className="text-[var(--primary-soft)] text-sm mt-3 inline-block">
                  Back to Projects
                </Link>
              </div>
            )
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EXPO_EASE }}
                className="dfw-page-header"
              >
                <div>
                  <p className="dfw-eyebrow">Your workspace</p>
                  <h1>Projects</h1>
                  <p>Your repositories, organized for image building.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCreating(true)}
                  className="dfw-button dfw-primary px-5 py-3"
                >
                  <FiPlus className="w-4 h-4" /> Create Project
                </button>
              </motion.div>

              {projects.length ? (
                <>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">Your projects</h2>
                    <span className="font-mono text-xs text-[var(--text-muted)]">
                      {projects.length} {projects.length === 1 ? "project" : "projects"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {projects.map((item, idx) => (
                      <motion.article
                        key={item.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: idx * 0.05, ease: EXPO_EASE }}
                        className="group rounded-2xl border border-[var(--border)] bg-gradient-to-b from-[var(--surface-elevated)]/65 to-[var(--surface)] p-6 hover:border-[var(--border-hover)] transition-all flex flex-col"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/25 text-[var(--primary-soft)] flex items-center justify-center">
                            <FiLayers className="w-5 h-5" />
                          </span>
                          <StatusBadge status={item.statuss} />
                        </div>

                        <h3 className="text-lg font-semibold tracking-tight break-words mt-5 text-[var(--text-primary)]">
                          {item.projects_name}
                        </h3>
                        <p className="font-mono text-xs text-[var(--text-secondary)] mt-1.5 break-all">
                          {projectRepository(item).full_name}
                        </p>
                        <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] mt-4">
                          <FiGitBranch /> {item.branch}
                        </div>

                        <DeploymentLink
                          url={item.deployment_url}
                          projectName={item.projects_name}
                          cloudProvider={item.cloud_provider}
                        />

                        <div className="mt-6 pt-4 border-t border-[var(--border)]">
                          <Link
                            to={`/projects/${item.id}`}
                            className="inline-flex items-center gap-2 text-[var(--primary-soft)] text-xs font-semibold group-hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ba8ff]"
                          >
                            <span>Open project</span>
                            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </>
              ) : (
                <div className="df-glass-card rounded-2xl p-10 sm:p-14 text-center">
                  <FiGithub className="mx-auto text-[var(--primary-soft)] w-9 h-9" />
                  <h2 className="text-lg font-semibold mt-4 text-[var(--text-primary)]">No projects yet</h2>
                  <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-md mx-auto">
                    Choose a GitHub repository to create your first project.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="mt-6 dfw-button dfw-primary px-5 py-2.5"
                  >
                    Create Project
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={close}
          >
            <motion.form
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25, ease: EXPO_EASE }}
              onSubmit={create}
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-project-title"
              onClick={(event) => event.stopPropagation()}
              className="df-glass-card text-[var(--text-primary)] rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
                <div>
                  <span className="dfw-eyebrow">New workspace resource</span>
                  <h2 id="create-project-title" className="text-xl font-semibold text-[var(--text-primary)] mt-1">
                    Create Project
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close modal"
                  className="dfw-button dfw-icon-button"
                >
                  <FiX />
                </button>
              </div>

              <label
                htmlFor="project-name"
                className="block text-xs font-semibold mt-5 mb-2 text-[var(--text-secondary)]"
              >
                Project Name
              </label>
              <input
                id="project-name"
                autoFocus
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full border border-[var(--border)] bg-[var(--background)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary-glow)] focus:border-[var(--primary-soft)]"
                placeholder="My project"
              />

              <label
                htmlFor="repo-search"
                className="block text-xs font-semibold mt-5 mb-2 text-[var(--text-secondary)]"
              >
                Repository
              </label>
              <div className="relative">
                <FiSearch className="absolute left-3.5 top-3 text-[var(--text-muted)]" />
                <input
                  id="repo-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search repositories..."
                  className="w-full border border-[var(--border)] bg-[var(--background)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] rounded-xl pl-10 pr-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary-glow)] focus:border-[var(--primary-soft)]"
                />
              </div>

              <div
                className="mt-3 border border-[var(--border)] bg-[var(--background)] rounded-xl max-h-56 overflow-y-auto"
                role="radiogroup"
                aria-label="Repositories"
              >
                {reposLoading ? (
                  <p className="p-4 text-sm text-[var(--text-muted)]">Loading repositories...</p>
                ) : reposError ? (
                  <div className="p-4 text-sm text-rose-400" role="alert">
                    Could not load repositories.{" "}
                    <button type="button" onClick={() => refetch()} className="underline cursor-pointer">
                      Retry
                    </button>
                  </div>
                ) : filtered.length ? (
                  filtered.map((repo) => (
                    <label
                      key={repo.id}
                      className={`flex items-start gap-3 p-3.5 border-b border-[var(--border)] last:border-b-0 cursor-pointer hover:bg-white/[0.03] transition-colors ${
                        selected?.id === repo.id ? "bg-blue-600/15" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="repository"
                        checked={selected?.id === repo.id}
                        onChange={() => {
                          setSelected(repo);
                          if (!name.trim()) setName(repo.name);
                        }}
                        className="mt-1 accent-blue-600"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium break-all text-[var(--text-primary)]">
                          {repo.full_name}
                        </span>
                        <span className="block font-mono text-[11px] text-[var(--text-muted)] mt-1">
                          {repo.private ? "Private" : "Public"} ·{" "}
                          {repo.default_branch || "Default branch unavailable"}
                        </span>
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="p-4 text-sm text-[var(--text-muted)]">
                    {repoList.length ? "No repositories match your search." : "No connected repositories found."}
                  </p>
                )}
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-400 mt-3">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--border)]">
                <button type="button" onClick={close} className="dfw-button">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!name.trim() || !selected || !userId || saving}
                  className="dfw-button dfw-primary px-5"
                >
                  {saving ? "Creating..." : "Create Project"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </WorkspaceLayout>
  );
}
