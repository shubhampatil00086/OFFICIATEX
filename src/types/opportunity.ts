export type RequirementType = 'Umpire' | 'Scorer' | 'Commentator' | 'Match Referee';
export type OpportunityStatus = 'Open' | 'Filled' | 'Cancelled' | 'Expired';

export interface Opportunity {
  id: string;
  title: string;
  organizer_name: string;
  tournament_name: string | null;
  requirement_type: RequirementType;
  match_date: string;
  start_time: string | null;
  duration: string;
  ground_name: string;
  city: string;
  state: string;
  payment_amount: number;
  currency: string;
  umpires_required: number;
  match_format: string | null;
  contact_number: string | null;
  instructions: string | null;
  source_url: string | null;
  original_message: string | null;
  status: OpportunityStatus;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
