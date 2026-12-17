CREATE TABLE IF NOT EXISTS midnighthotel_curriculum (
  case_id TEXT PRIMARY KEY NOT NULL,
  solution_json TEXT NOT NULL CHECK(json_valid(solution_json))
);
