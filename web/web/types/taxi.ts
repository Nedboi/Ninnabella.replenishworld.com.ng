export interface TaxiDriver {
  id: number;
  user_id: number;
  vehicle_make?: string | null;
  vehicle_model?: string | null;
  vehicle_registration?: string | null;
  vehicle_category?: string | null;
  passenger_capacity?: number | null;
  vehicle_photo?: string | null;
  verification_status?: string;
  operating_city_id?: number | null;
  service_coverage?: number[] | null;
  availability_status?: string;
  lat_long?: { latitude?: number; longitude?: number } | null;
  created_at: string;
  updated_at: string;
}

export interface TaxiRideRequest {
  id: number;
  taxi_status: string;
  taxi_fare?: number | null;
  taxi_pickup_address?: string | null;
  taxi_dropoff_address?: string | null;
  created_at: string;
  user?: {
    id: number;
    firstname: string;
    lastname: string;
    phone: string;
  };
}
