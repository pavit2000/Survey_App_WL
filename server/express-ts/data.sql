---USERS Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

---SURVEYS Table
CREATE TABLE IF NOT EXISTS surveys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT
);

---QUESTIONS Table
CREATE TABLE IF NOT EXISTS Questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    survey_id INT REFERENCES surveys(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL,
    options TEXT,
    ---- survey id as foreign key
    FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
);

---ANSWERS Table
CREATE TABLE IF NOT EXISTS answers (
    id SERIAL PRIMARY KEY,
    question_id INT,
    answer_text TEXT
    ---- question id as foreign key
);