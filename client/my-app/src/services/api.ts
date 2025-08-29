// src/api/surveyApi.ts
export interface QuestionRequest {
  title: string;
  question_type: "text" | "textarea" | "radio" | "checkbox";
  isRequired: boolean;
  options?: string[];
}

export interface CreateSurveyRequest {
  title: string;
  description?: string;
  questions: QuestionRequest[];
}

const BASE_URL = "http://localhost:3000";

// ----------------- Fetch Survey by ID -----------------
export async function fetchSurvey(id: number) {
  const res = await fetch(`${BASE_URL}/survey/${id}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch survey with id ${id}`);
  }
  return res.json();
}

// ----------------- Create Survey -----------------
export async function createSurvey(payload: CreateSurveyRequest) {
  const res = await fetch(`${BASE_URL}/create/survey`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Failed to create survey");
  }
  return res.json();
}

export async function submitResponse(id, payload: any) {
  console.log("Submitting response payload:", payload);
  console.log("To survey ID:", id);
  const res = await fetch(`${BASE_URL}/submit/survey/${id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Failed to create survey");
  }
  return res.json();
}
