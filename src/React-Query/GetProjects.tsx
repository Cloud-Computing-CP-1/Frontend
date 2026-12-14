import { useQuery } from "@tanstack/react-query";
import { UseStateContext } from "../context/AuthContext";
import { isProjectDeploymentActive, type Project } from "../pages/project.service";

export function UsegetProjects(enabled = true) {
  const { axiosInstance } = UseStateContext()!;
  return useQuery<Project[]>({
    queryKey: ["get-projects"],
    enabled,
    queryFn: async () => {
      const response = await axiosInstance.get("/project/get-projects");
      if (!response.data.Status || !Array.isArray(response.data.responseData)) {
        throw new Error(response.data.Sendmessage || "Could not load projects.");
      }
      return response.data.responseData;
    },
    refetchInterval: (query) => {
      const list = query.state.data;
      if (Array.isArray(list) && list.some((project) => isProjectDeploymentActive(project.statuss))) {
        return 4_000;
      }
      return false;
    },
  });
}
