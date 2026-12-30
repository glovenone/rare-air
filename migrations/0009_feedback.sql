CREATE TABLE site_feedback (
 id TEXT PRIMARY KEY, created INTEGER NOT NULL, retry INTEGER NOT NULL DEFAULT 0,
 attempts INTEGER NOT NULL DEFAULT 0, message TEXT, email TEXT
);
CREATE INDEX feedback_age ON site_feedback(created);
