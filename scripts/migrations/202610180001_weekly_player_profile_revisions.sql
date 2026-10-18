CREATE TABLE weekly_player_profile_revisions (
  id BIGSERIAL PRIMARY KEY,
  player_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('updated', 'personal_best_updated', 'deactivated', 'restored')),
  reason TEXT NOT NULL DEFAULT '',
  before_record JSONB NOT NULL,
  after_record JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX weekly_player_profile_revisions_player_time ON weekly_player_profile_revisions(player_id, created_at DESC);
