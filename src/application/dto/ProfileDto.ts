export interface UpdateProfileDto {
  name?: string;
  avatarUrl?: string;
  headlineRoles?: string[] | string;
  bio?: string;
  location?: string;
  status?: string;
  email?: string;
}
