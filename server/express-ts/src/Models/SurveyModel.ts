import db from '../db';
import { Survey, createSurveyRequest } from '../types/types';

export class SurveyModel {
    static async createSurvey(data: createSurveyRequest): Promise<Survey> {
        try {
        const tx = db.transaction((payload: createSurveyRequest) => {
            //Insert Survey
            console.log('Creating survey:', payload);
            const insSurvey = db.prepare(
                'INSERT INTO surveys (title, description) VALUES (?, ?)'
            );
            const result = insSurvey.run(payload.title, payload.description ?? null);
            const surveyId = result.lastInsertRowid as number;
            console.log('Created survey with ID:', surveyId);
            console.log('Inserting questions:', payload.questions);

            const insQ = db.prepare(
                'INSERT INTO Questions (survey_id, question_text, question_type, is_required) VALUES (?, ?, ?, ?)'
            );
            for (const question of payload.questions) {
                insQ.run(
                    surveyId,
                    question.title,
                    question.question_description ?? null,
                    question.question_type,
                    question.is_required ? 1 : 0,
                    question.options ? JSON.stringify(question.options) : null
                );
            }
            // Return the created survey with its ID
            const survey = db.prepare('SELECT * FROM surveys WHERE id = ?').get(surveyId) as Survey;
            return survey;
        });
        return tx(data);
    } catch (error) {
        console.error('Error creating survey:', error);
    }
}
    static async findById(surveyId: number): Promise<Survey & { questions: Question[] } | null> {
        try {
        const survey = db.prepare('SELECT id, title, description FROM surveys WHERE id = ?').get(surveyId) as Survey | undefined;
        console.log('Fetched survey:', survey);
        if (!survey) {
            return null;
        }
        const rows = db
        .prepare(
            `SELECT id, survey_id, title, question_type, options 
            FROM Questions 
            WHERE survey_id = ?
            ORDER BY id ASC`).all(surveyId) as unknown as any[];
        const questions = rows.map(row => ({
            id: row.id,
            survey_id: row.survey_id,
            title: row.title,
            question_description: row.question_description,
            question_type: row.question_type,
            options: row.options ? JSON.parse(row.options) : null
        }));

        return { ...survey, questions };

        } catch (error) {
        console.error('Error fetching survey by ID:', error);
        }
    }
    static async submitResponses(payload: SubmitSurveyResponse): Promise<void> {
        const insert = db.prepare(
            "INSERT INTO answers (question_id, answer_text) VALUES (?, ?)"
        );
        console.log('Submitting responses:', payload);
        try {
            const tx = db.transaction((payload: SubmitSurveyResponse) => {
                Object.entries(payload.responses).forEach(([question_id, answer]) => {
                    console.log(`Inserting answer for question ${question_id}: ${answer}`);
                    console.log('Payload user ID:', payload.user_id);
                    insert.run(Number(question_id), JSON.stringify(answer));
                });
            });
            return tx(payload);
        } catch (error) {
            console.error('Error submitting responses:', error);
            throw error;
        }
    }
};

