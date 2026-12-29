-- Survey Report Analyser output (UC4 Commercial Property).
--
-- document_hash is a SHA-256 of the uploaded file: it satisfies the audit
-- requirement to record which exact document produced a given analysis, and
-- lets a re-upload of the same survey be recognised without storing the file
-- itself.

create table if not exists uw_survey_analyses (
  id bigserial primary key,
  created_at timestamptz default now(),
  submission_id bigint references uw_submissions(id), -- nullable: a survey can be analysed before a submission exists
  product_line text not null,
  file_name text,
  document_hash text not null,
  page_count integer,
  chunk_count integer,
  scanned boolean default false,
  findings jsonb,              -- SurveyFinding[]: category, finding, severity, citation{page,section,quote}, verified
  blocked_count integer,       -- findings the model produced that failed citation verification and were withheld
  categories_with_no_content jsonb,
  provider text,
  total_tokens integer,
  processing_time_ms integer
);

create index if not exists idx_uw_survey_analyses_submission on uw_survey_analyses (submission_id);
create index if not exists idx_uw_survey_analyses_hash on uw_survey_analyses (document_hash);
create index if not exists idx_uw_survey_analyses_created_at on uw_survey_analyses (created_at desc);
