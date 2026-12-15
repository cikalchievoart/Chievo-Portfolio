export interface ProfileStat {
  label: string;
  value: string;
}

export interface Profile {
  name: string;
  bio: string;
  avatarUrl: string;
  headlineRoles: string[];
  location: string;
  status: string;
  email?: string;
  stats?: ProfileStat[];
}
