// src/api/agentApi.ts
import { mainAxiosClient } from "./axiosClient";
import { ENDPOINTS } from "./endpoints";
import {
  CreateAgentRequest,
  CreateAgentResponse,
} from "./models/agent.model";

/** API for Agent Operations */
export const agentApi = {
  /** Create a new agent with form data (multipart) */
  create: (formData: FormData) =>
    mainAxiosClient.post<CreateAgentResponse>(ENDPOINTS.AGENTS.CREATE, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  /** Update agent status - Backend expects FormData with 'status' field */
  updateStatus: (agent_id: string, status: string) => {
    const formData = new FormData();
    formData.append("status", status);
    return mainAxiosClient.put(ENDPOINTS.AGENTS.UPDATE_STATUS(agent_id), formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  
};