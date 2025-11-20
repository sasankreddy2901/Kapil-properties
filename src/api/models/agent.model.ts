// src/models/agent.model.ts

/** --- Request Models --- */
export interface CreateAgentRequest {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  pan_number: string;
  aadhar_number?: string | null;
  about_text: string; // This is REQUIRED in backend
  // Removed: rera_id, specialization, commission_rate
}

/** --- Response Models --- */
export interface CreateAgentResponse {
  agent_id: string;
  message: string;
  first_name: string;
  last_name: string;
  email: string;
  status: string;
  documents_uploaded?: number;
}

export interface Agent {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  pan_number: string;
  aadhar_number?: string;
  about_text: string;
  status: string;
  created_at: string;
  // Removed: rera_id, specialization, commission_rate
}