export const MATERIALS = ['Plastic', 'Paper', 'Metal', 'Glass', 'E-waste', 'Organic'] as const;
export type Material = (typeof MATERIALS)[number];

export const VOLUNTEER_STATUSES = ['Pending Review', 'Pre-qualified', 'Orientation Scheduled', 'Approved', 'Archived'] as const;
export type VolunteerStatus = (typeof VOLUNTEER_STATUSES)[number];

export const INITIATIVE_STATUSES = ['New', 'Contacted', 'Active', 'Closed'] as const;
export type InitiativeStatus = (typeof INITIATIVE_STATUSES)[number];

export interface Metrics {
  currentKg: number;
  targetKg: number;
  volunteersCount: number;
  eventsCount: number;
  communitiesCount: number;
  schoolsCount: number;
}

export interface VolunteerForm {
  name: string;
  email: string;
  phone: string;
  city: string;
  skills: string;
  availability: string;
  appliedRole: string;
  message: string;
}
export interface Volunteer extends VolunteerForm {
  id: string;
  status: VolunteerStatus;
  createdAt: string;
}

export interface InitiativeForm {
  name: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  message: string;
}
export interface Initiative extends InitiativeForm {
  id: string;
  status: InitiativeStatus;
  createdAt: string;
}

export interface CollectionForm {
  collected_on: string;
  material: Material;
  kg: number;
  source: string;
  note: string;
}
export interface Collection extends CollectionForm {
  id: string;
  created_at: string;
}

export interface LogEntry {
  id: string;
  type: string;
  description: string;
  value: string | null;
  createdAt: string;
}

export interface AdminData {
  volunteers: Volunteer[];
  initiatives: Initiative[];
  collections: Collection[];
  logs: LogEntry[];
}

export interface Backend {
  getMetrics(): Promise<Metrics>;
  onMetrics(cb: (m: Metrics) => void): () => void;
  submitVolunteer(f: VolunteerForm): Promise<void>;
  submitInitiative(f: InitiativeForm): Promise<void>;

  /** Email of the signed-in admin, or null. */
  currentAdmin(): Promise<string | null>;
  signIn(email: string, password: string): Promise<string>;
  signOut(): Promise<void>;
  changePassword(password: string): Promise<void>;

  loadAdmin(): Promise<AdminData>;
  onAdminChange(cb: () => void): () => void;
  saveMetrics(m: Partial<Metrics>): Promise<void>;
  addCollection(c: CollectionForm): Promise<void>;
  remove(table: 'volunteers' | 'initiatives' | 'collections', id: string): Promise<void>;
  setStatus(table: 'volunteers' | 'initiatives', id: string, status: string): Promise<void>;
}
