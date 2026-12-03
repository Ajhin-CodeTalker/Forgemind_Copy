// PREPARED ONLY. Back up the database and obtain owner approval before running.
exports.up = pgm => pgm.sql(`CREATE TABLE assistant_feedback (
 feedback_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 owner_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
 structured_result jsonb NOT NULL CHECK (jsonb_typeof(structured_result)='object'),
 answer_text text NOT NULL CHECK (length(answer_text)<=1000),
 provider text NOT NULL CHECK (provider IN ('rules','gemini','groq')),
 thumbs smallint NOT NULL CHECK (thumbs IN (-1,1))
); CREATE INDEX assistant_feedback_owner ON assistant_feedback(owner_user_id);`);
exports.down = pgm => pgm.sql('DROP TABLE assistant_feedback;');
