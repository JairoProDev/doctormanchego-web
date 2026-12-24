export type AgendaAppointmentStatus = 'requested' | 'confirmed' | 'cancelled' | 'done';
export type AgendaChannel = 'wa' | 'web' | 'panel';

export type AgendaServiceRow = {
  id: string;
  business_profile_id: string;
  slug: string;
  name: string;
  duration_minutes: number;
  buffer_minutes: number;
  is_active: boolean;
  sort_order: number;
};

export type AgendaAvailabilityRow = {
  id: string;
  business_profile_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  timezone: string;
};

export type AgendaExceptionRow = {
  id: string;
  business_profile_id: string;
  day: string;
  is_closed: boolean;
  start_time: string | null;
  end_time: string | null;
  note: string | null;
};

export type AgendaAppointmentRow = {
  id: string;
  business_profile_id: string;
  service_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  starts_at: string;
  ends_at: string;
  status: AgendaAppointmentStatus;
  channel: AgendaChannel;
};

export type AgendaSlot = {
  startsAt: string;
  endsAt: string;
  label: string;
  buttonText: string;
  buttonId: string;
  serviceSlug: string;
  serviceName: string;
};
