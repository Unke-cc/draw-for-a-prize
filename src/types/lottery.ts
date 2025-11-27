export interface Lottery {
  id: string;
  name: string;
  description: string;
  prize_count: number;
  status: 'draft' | 'active' | 'completed';
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface Participant {
  id: string;
  lottery_id: string;
  name: string;
  email?: string;
  phone?: string;
  joined_at: string;
}

export interface LotteryResult {
  id: string;
  lottery_id: string;
  participant_id: string;
  prize_name: string;
  draw_order: number;
  drawn_at: string;
}

export interface ParticipantWithResult extends Participant {
  result?: LotteryResult;
}