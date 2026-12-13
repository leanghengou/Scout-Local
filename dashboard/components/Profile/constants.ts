// Profile form fields. Placeholder values until the profile route is connected.
export type ProfileForm = {
  name: string;
  phone: string;
  timezone: string;
  city: string;
  industry: string;
  overdueFirst: boolean;
  hideNoPhone: boolean;
};

// Used by every field, so the parent can update one value by key.
export type ChangeField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => void;

export const PROFILE_EMAIL = 'bao@example.com';

export const INITIAL_PROFILE: ProfileForm = {
  name: 'Bao',
  phone: '(514) 555-0142',
  timezone: 'Eastern (Toronto, Montreal)',
  city: 'Montreal',
  industry: 'Hair salons',
  overdueFirst: true,
  hideNoPhone: false,
};

export const TIMEZONES = [
  'Eastern (Toronto, Montreal)',
  'Central (Winnipeg)',
  'Mountain (Edmonton)',
  'Pacific (Vancouver)',
];

export const CITIES = ['Montreal', 'Toronto', 'Quebec City', 'Ottawa'];

export const INDUSTRIES = ['Hair salons', 'Restaurants', 'Dentists', 'Gyms'];
