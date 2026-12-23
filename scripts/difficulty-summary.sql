-- Aggregate only, no guessing text, session IDs or player data leave D1.
SELECT a.question, count(*) AS total, sum(a.correct) AS hits,
       sum(a.timed_out) AS timeouts,
       sum(CASE WHEN a.timed_out=0 AND a.answer='' THEN 1 ELSE 0 END) AS skips
FROM sessions s JOIN answers a ON s.id=a.session
WHERE s.created>=1000*unixepoch('now','-28 days')
  AND s.created>=1000*unixepoch('2026-12-24')
  AND (s.mode<>'daily' OR s.day>='2026-12-24')
  AND s.seed NOT LIKE 'replay:%' AND s.seed NOT LIKE 'challenge:%'
GROUP BY a.question;
