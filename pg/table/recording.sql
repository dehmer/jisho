
--
-- An audio recording referencing a reference audio.
--
CREATE TABLE recording (
  uuid uuid PRIMARY KEY,
  reference_uuid uuid REFERENCES audio (uuid),
  created_at timestamptz DEFAULT now()
  -- NOTE: skip recording device for now
);
