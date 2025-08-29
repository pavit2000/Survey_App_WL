import express from "express";
import db from "./db";
import { createSurvey, getSurveyById, submitResponses } from "./Controllers/SurveyControllers";
import cors from "cors";


const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.get("/", (_req, res) => res.send("Hello from Express + TypeScript!"));

app.use(cors());

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});



app.post("/create/survey", createSurvey);
app.get("/survey/:id", getSurveyById);
app.post("/submit/survey/:id", submitResponses);

