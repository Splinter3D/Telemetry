-- The app gives each sample a random id and may send it again (it crashed after
-- the server accepted it but before forgetting it locally): keep one copy.
-- Rows stored before this migration have no id (NULLs never conflict).
alter table samples add column sample_id uuid;
create unique index samples_sample_id_key on samples (sample_id);
