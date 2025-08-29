export interface Survey {
  id: number;
  title: string;
  description: string | null;
}

export type QuestionType = "text" | "textarea" | "radio" | "checkbox";

export interface Question {
  id: number;
  survey_id: number;
  title: string;
  question_description: string;
  is_required: boolean;
  options: string[] | null;
}

export interface createQuestionRequest {
  title: string;
  question_description?: string;
  question_type: QuestionType;
  description?: string;
  is_required: boolean;
  options?: string[] | null;
}

export interface createSurveyRequest {
  title: string;
  description?: string;
  questions: createQuestionRequest[];
}

export interface SurveyResponse {
  id: number;
  survey_id: number;
  responses: { [questionId: number]: string | string[] };
  submitted_at: string;
  created_at: string;
}

export interface Answer {
  id: number;
  user_id?: number;
  ans_text: string;
  question_id: string;
  answer_text: string | null;
}

export interface user {
  id: number;
  name: string;
  email: string;
  created_at: string;
}
