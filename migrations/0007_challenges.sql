-- A link points to the immutable questions and answers of a finished flight.
CREATE TABLE flight_challenges (
  ref TEXT PRIMARY KEY,
  source TEXT NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  scoring INTEGER NOT NULL DEFAULT 1,
  created INTEGER NOT NULL
);
CREATE UNIQUE INDEX challenge_attempt ON sessions(player,seed) WHERE seed LIKE 'challenge:v1:%';
