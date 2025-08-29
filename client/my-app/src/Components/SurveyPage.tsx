import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchSurvey, submitResponse } from "../services/api";
import { SurveyForm } from "./SurveyForm";

// Normalize various possible backend shapes into your exact types
function normalizeSurveyPayload(payload: any): {
  survey: any;
  questions: any[];
} {
  const survey: any = {
    id: Number(payload?.id ?? payload?.survey?.id),
    title: String(payload?.title ?? payload?.survey?.title ?? ""),
    description: payload?.description ?? payload?.survey?.description ?? null,
  };

  const rawQs: any[] =
    payload?.questions ??
    payload?.survey?.questions ??
    payload?.questionsList ??
    [];

  const questions: any[] = rawQs.map((q) => {
    const optionsParsed =
      typeof q?.options === "string"
        ? (JSON.parse(q.options) as string[])
        : q?.options ?? null;

    const isRequiredBool =
      typeof q?.is_required === "boolean"
        ? q.is_required
        : q?.is_required === 1 || q?.isRequired === true;

    return {
      id: Number(q?.id),
      survey_id: Number(q?.survey_id ?? survey.id),
      title: String(q?.title ?? q?.question_text ?? "Untitled"),
      question_description: q?.question_description ?? q?.description ?? "",
      is_required: isRequiredBool ?? false,
      options: optionsParsed,
      // Pass through question_type if your backend provides it
      ...(q?.question_type ? { question_type: q.question_type } : {}),
    } as any;
  });

  return { survey, questions };
}

export default function TakeSurveyPage() {
  const params = useParams();
  const surveyId = Number(params.id);

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [submittedResponses, setSubmittedResponses] = useState<Record<
    number,
    string | string[]
  > | null>(null);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchSurvey(surveyId);
        const { survey, questions } = normalizeSurveyPayload(data);
        if (!mounted) return;
        setSurvey(survey);
        setQuestions(questions);
      } catch (e: any) {
        if (!mounted) return;
        setErr(e?.message ?? "Failed to load survey");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [surveyId]);

  if (loading) return <div className="p-6">Loading survey…</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;
  if (!survey) return <div className="p-6">Survey not found.</div>;

  // No-op submit for now
  const handleSubmit = async (_payload: {
    survey_id: number;
    responses: Record<number, string | string[]>;
  }) => {
    console.log("Submit disabled for now. Payload:", _payload);
    try {
      await submitResponse(_payload.survey_id, _payload);
      setSubmittedResponses(_payload.responses);
      setSubmitted(true);
    } catch (e) {
      console.error("Error submitting survey:", e);
    }
  };
  if (submitted && submittedResponses) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-bold">Thank you for your responses!</h2>
        <div className="mt-4">
          <h3 className="text-lg font-semibold">Your Answers:</h3>
          <ul className="list-disc pl-6">
            {questions.map((q) => (
              <li key={q.id}>
                <strong>{q.title}:</strong>{" "}
                {console.log(submittedResponses)}
                {Array.isArray(submittedResponses[q.id])
                  ? submittedResponses[q.id].join(", ")
                  : submittedResponses[q.id]}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  return (
    <div className="p-6">
      <SurveyForm
        survey={survey}
        questions={questions}
        onSubmit={handleSubmit}
        submitLabel="Submit"
      />
    </div>
  );
}
