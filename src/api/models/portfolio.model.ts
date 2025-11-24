export interface PortfolioResponse {
  data: PortfolioItem[];
  portfolio: PortfolioItem[];
}

export interface InvestmentSummaryResponse {
  total_units: number;
  total_invested: number;
  total_paid: number;
  total_balance: number;
}

export interface PortfolioItem {
  unit_id: string;
  unit_number: string;

  total_area_sqft: number;
  total_investment: number;
  monthly_rental: number;

  purchase_date: string | null;
  rental_start_date: string | null;

  payment_status: "none" | "advance_paid" | "partially_paid" | "fully_paid";
  unit_status: 'payment_ongoing' | 'active' | 'rental_active' | 'none';

  user_paid: number;
  balance_amount: number;

  project: Project;
  scheme: Scheme;
}
export interface Project {
  project_id: string;
  project_name: string;
  project_code: string;
  floor_number: number;
  base_price: number;
  pricing_details: Record<string, any>;
}

export interface Scheme {
  scheme_id: string;
  scheme_name: string;
  scheme_type: "single_payment" | "installment";
  total_installments: number | null;
  booking_advance: number;
  monthly_installment_amount: number;
  area_sqft: number;
}