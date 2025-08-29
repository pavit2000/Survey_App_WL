// SurveyForm.tsx
// Assumes your types are exported from './types' exactly as you posted.
import React, { useEffect, useMemo, useState } from "react";
import type { Survey, Question, QuestionType, SurveyResponse } from "./types";

type SurveyFormProps = {
  survey: Survey;
  questions: Question[];
  onSubmit: (payload: {
    survey_id: number;
    responses: SurveyResponse["responses"]; // { [questionId: number]: string | string[] }
  }) => Promise<void> | void;
  submitLabel?: string;
};

export const SurveyForm: React.FC<SurveyFormProps> = ({
  survey,
  questions,
  onSubmit,
  submitLabel = "Submit",
}) => {
  // Form state: map questionId -> answer (string | string[])
  const initialValues = useMemo(() => {
    console.log("Questions for initialValues:", questions);
    const m: SurveyResponse["responses"] = {};
    if (!questions || questions.length === 0) return m;
    for (const q of questions) {
      // initialize as empty string for text/textarea/radio, empty array for checkbox
      if (q.options && q.title) {
        if (q.question_description !== undefined) {
          /* no-op, just demonstrating fields are present */
        }
      }
      if (q.options && q.options.length > 0 && getKind(q) === "checkbox") {
        m[q.id] = [];
      } else {
        m[q.id] = "";
      }
    }
    return m;
  }, [questions]);

  const [responses, setResponses] =
    useState<SurveyResponse["responses"]>(initialValues);
  const [errors, setErrors] = useState<Record<number, string | null>>({});

  useEffect(() => {
    setResponses(initialValues);
    setErrors({});
  }, [initialValues]);

  function getKind(q: Question): QuestionType {
    // Your Question does not include a 'question_type' field,
    // so we infer kind from the presence of options + title semantics.
    // If you actually store kind elsewhere, replace this function accordingly.
    // For now, we will assume:
    // - has options:
    //     - 1 option -> "radio" (still radio)
    //     - >1 options -> "radio" or "checkbox" (defaulting to "radio" unless title includes "[multi]")
    // - no options: "text" by default; treat long descriptions as "textarea" if title hints "[long]"
    if (q.options && q.options.length > 0) {
      // crude hinting: put "[multi]" in title to make it a checkbox group
      return q.title.toLowerCase().includes("[multi]") ? "checkbox" : "radio";
    }
    // crude hinting: put "[long]" in title to render a textarea
    return q.title.toLowerCase().includes("[long]") ? "textarea" : "text";
  }

  const handleTextChange = (qid: number, value: string) => {
    setResponses((prev) => ({ ...prev, [qid]: value }));
  };

  const handleRadioChange = (qid: number, value: string) => {
    setResponses((prev) => ({ ...prev, [qid]: value }));
  };

  const handleCheckboxToggle = (
    qid: number,
    value: string,
    checked: boolean
  ) => {
    setResponses((prev) => {
      const current = Array.isArray(prev[qid]) ? (prev[qid] as string[]) : [];
      const next = checked
        ? Array.from(new Set([...current, value]))
        : current.filter((v) => v !== value);
      return { ...prev, [qid]: next };
    });
  };

  function getKind(q: Question): QuestionType {
    // If backend sends question_type, use it.
    const fromBackend = (q as any)?.question_type as QuestionType | undefined;
    if (fromBackend) return fromBackend;

    // Fallback to your existing inference logic:
    if (q.options && q.options.length > 0) {
      return q.title.toLowerCase().includes("[multi]") ? "checkbox" : "radio";
    }
    return q.title.toLowerCase().includes("[long]") ? "textarea" : "text";
  }

  const validate = (): boolean => {
    const newErrors: Record<number, string | null> = {};
    for (const q of questions) {
      if (!q.is_required) continue;
      const v = responses[q.id];

      switch (getKind(q)) {
        case "text":
        case "textarea":
        case "radio": {
          if (typeof v !== "string" || v.trim() === "") {
            newErrors[q.id] = "This field is required.";
          }
          break;
        }
        case "checkbox": {
          if (!Array.isArray(v) || v.length === 0) {
            newErrors[q.id] = "Select at least one option.";
          }
          break;
        }
        default:
          break;
      }
    }
    setErrors(newErrors);
    return Object.values(newErrors).every((e) => !e);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    console.log("Submitting responses:", responses);
    await onSubmit({
      survey_id: survey.id,
      responses,
    });
  };

  return (
    <form onSubmit={submit} className="max-w-2xl mx-auto space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">{survey.title}</h1>
        {survey.description ? (
          <p className="text-sm text-gray-600">{survey.description}</p>
        ) : null}
      </header>

      <div className="space-y-6">
        {questions.map((q) => {
          const kind = getKind(q);
          const err = errors[q.id] ?? null;

          return (
            <div key={q.id} className="space-y-2">
              <label className="block font-medium">
                {q.title}{" "}
                {q.is_required ? (
                  <span className="text-red-600" title="Required">
                    *
                  </span>
                ) : null}
              </label>
              {q.question_description ? (
                <p className="text-sm text-gray-500">
                  {q.question_description}
                </p>
              ) : null}

              {/* Render by kind */}
              {kind === "text" && (
                <input
                  type="text"
                  value={
                    typeof responses[q.id] === "string"
                      ? (responses[q.id] as string)
                      : ""
                  }
                  onChange={(e) => handleTextChange(q.id, e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-black"
                />
              )}

              {kind === "textarea" && (
                <textarea
                  rows={4}
                  value={
                    typeof responses[q.id] === "string"
                      ? (responses[q.id] as string)
                      : ""
                  }
                  onChange={(e) => handleTextChange(q.id, e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-black"
                />
              )}

              {kind === "radio" && (
                <div className="space-y-2">
                  {(q.options ?? []).map((opt) => (
                    <label key={opt} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={opt}
                        checked={responses[q.id] === opt}
                        onChange={(e) =>
                          handleRadioChange(q.id, e.target.value)
                        }
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                  {(q.options ?? []).length === 0 && (
                    <p className="text-sm text-amber-600">
                      No options provided for this radio question.
                    </p>
                  )}
                </div>
              )}

              {kind === "checkbox" && (
                <div className="space-y-2">
                  {(q.options ?? []).map((opt) => {
                    const arr = Array.isArray(responses[q.id])
                      ? (responses[q.id] as string[])
                      : [];
                    const checked = arr.includes(opt);
                    return (
                      <label key={opt} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          value={opt}
                          checked={checked}
                          onChange={(e) =>
                            handleCheckboxToggle(q.id, opt, e.target.checked)
                          }
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                  {(q.options ?? []).length === 0 && (
                    <p className="text-sm text-amber-600">
                      No options provided for this checkbox question.
                    </p>
                  )}
                </div>
              )}

              {err ? <p className="text-sm text-red-600">{err}</p> : null}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-xl border border-black bg-black px-4 py-2 font-semibold text-white hover:opacity-90"
      >
        {submitLabel}
      </button>
    </form>
  );
};
