export interface BuybackModel {
  id: string;
  brand: string;
  model: string;
  storage: string;
  color?: string;
  base_price: number;
}

export interface BuybackDeal {
  id: string;
  customer_name: string;
  customer_phone: string;
  model: string;
  details: string; // JSON string of ConditionAnswers
  offer_price: number;
  status: 'saved' | 'shared';
  created_at: string;
}

export interface Dealer {
  id: string;
  name: string;
  phone: string;
  city: string;
  verified_status: 'unverified' | 'verified';
  created_at: string;
}

export interface ConditionAnswers {
  screen: 'perfect' | 'scratches' | 'cracked';
  body: 'like_new' | 'dents' | 'damaged';
  battery: 'above_80' | '60_80' | 'below_60';
  accessories: boolean;
  functional_issues: boolean;
}
