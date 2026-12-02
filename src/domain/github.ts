import type { Repository, Developer, Day } from "./model";
export interface PublicProfile extends Developer {
  avatar: string | null;
  website: string | null;
  publicRepos: number;
  followers: number;
}
export interface PublicRepository extends Repository {
  fork: boolean;
  archived: boolean;
  created: string;
  branch: string;
  url: string;
  bytes: Record<string, number> | null;
}
export interface ProfileResult {
  profile: PublicProfile;
  refreshed: string;
}
export interface PublicDetails {
  refreshAfter: string;
  repositories: PublicRepository[];
  complete: boolean;
  stars: number | null;
  forks: number | null;
  events: { id: string; date: string; title: string; repo: string }[] | null;
  days: Day[] | null;
  languages: { name: string; share: number }[];
  bytes: number;
  analyzed: number;
  notes: string[];
  refreshed: string;
}
export type Section = "profile" | "details";
