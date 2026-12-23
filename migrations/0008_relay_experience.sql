-- One bounded counter per participating actor and relay language mode.
-- Count only the winning room revision. Never copy answers or room credentials.
CREATE TABLE relay_experience (
  player TEXT NOT NULL, english INTEGER NOT NULL, completed INTEGER NOT NULL,
  PRIMARY KEY(player, english)
);
CREATE TRIGGER relay_completion AFTER UPDATE OF state_json ON relay_rooms
WHEN json_extract(NEW.state_json,'$.status')='finished'
 AND json_extract(OLD.state_json,'$.status')='playing'
 AND json_extract(NEW.state_json,'$.rules')=2
BEGIN
  INSERT INTO relay_experience(player,english,completed)
  SELECT DISTINCT json_extract(p.value,'$.owner'),coalesce(json_extract(NEW.state_json,'$.english'),0),1
  FROM json_each(NEW.state_json,'$.players') p
  WHERE json_extract(p.value,'$.owner') IS NOT NULL
    AND json_extract(p.value,'$.attempted')=1
    AND NOT coalesce(json_extract(p.value,'$.left'),0)
    AND NOT coalesce(json_extract(p.value,'$.bot'),0)
  ON CONFLICT(player,english) DO UPDATE SET completed=completed+1 WHERE completed<20;
END;
