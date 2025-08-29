import db from "better-sqlite3";

const database = new db("survey.db");
database.pragma("journal_mode = WAL");
database.pragma("foreign_keys = ON");

export default database;