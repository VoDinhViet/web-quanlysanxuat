export type TimelineStepState = 'done' | 'current' | 'upcoming' | 'cancelled';

export type TimelineStep = {
  key: string;
  label: string;
  state: TimelineStepState;
  timestamp: string | null;
  actor: string | null;
  detail: string | null;
};
