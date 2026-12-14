import { useQuery } from "@tanstack/react-query";
import { UseStateContext } from "../context/AuthContext";

export interface ProjectDeploymentHistoryItem {
  id: string | number;
  deployment_instance_id: string | number | null;
  project_id: string | number;
  image_id: string | number | null;
  cloud_provider_name: string | null;
  status: string;
  task_definition?: string | null;
  image_uri?: string | null;
  image_tags?: string | null;
  image_digest?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deployed_at?: string | null;
}

export function UsegetProjectDeploymentHistory(projectId: string, enabled = true) {
  const { axiosInstance } = UseStateContext()!;
  return useQuery<ProjectDeploymentHistoryItem[]>({
    queryKey: ["project-deployment-history", projectId],
    enabled: Boolean(projectId) && enabled,
    queryFn: async ({ signal }) => {
      const response = await axiosInstance.get(
        `/deploy/get-history-deployment-by-project/${encodeURIComponent(projectId)}`,
        { signal }
      );
      if (!response.data.Status || !Array.isArray(response.data.responseData)) {
        throw new Error("Could not load project deployment history.");
      }
      return (response.data.responseData as ProjectDeploymentHistoryItem[])
        .filter((item) => String(item.project_id) === projectId)
        .sort(
          (a, b) =>
            String(b.id).localeCompare(String(a.id), undefined, { numeric: true })
        );
    },
    refetchInterval: 30_000,
  });
}
