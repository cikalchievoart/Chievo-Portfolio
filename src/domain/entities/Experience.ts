export interface Experience {
  id?: string;
  company: string;
  role: string;
  type: string;
  period: string;
  duration: string;
  location: string;
  details: string[];
  skills: string[];
  order?: number;
}
