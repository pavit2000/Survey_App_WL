import { Request, Response } from "express";
import { SurveyModel } from "../Models/SurveyModel";

export const createSurvey = async (req: Request, res: Response) => {
  // Logic to create a survey
  try {
    const body = req.body;
    //console.log('Received survey creation request:', body);
    if (!body?.title || !Array.isArray(body.questions))
      return res.status(400).send("Invalid survey data");
    //console.log('Creating survey with data:', body);

    const survey = await SurveyModel.createSurvey(body);
    return res.status(201).json(survey);
  } catch (error) {
    res.status(500).send("Error creating survey");
  }
};

export const getSurveyById = async (req: Request, res: Response) => {
  //Logic to get the survey by Id
  try {
    const { id } = req.params;
    console.log("Fetching survey with ID:", id);
    const survey = await SurveyModel.findById(parseInt(id));
    if (!survey) {
      return res.status(404).send("Survey not found");
    }
    return res.json(survey);
  } catch (error) {
    return res.status(500).send("Error retrieving survey");
  }
};

export const submitResponses = async (req: Request, res: Response) => {
  try {
    const payload = req.body as any;
    if (!payload || !payload.responses) {
      return res.status(400).send("Invalid submission data");
    }

    const response = await SurveyModel.submitResponses(payload);
    return res.status(200).json({});
  } catch (error) {
    console.error("Error submitting responses:", error);
    return res.status(500).send("Error submitting responses");
  }
};
