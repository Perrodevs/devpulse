export interface Repository {
  name: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  license: string;
  topics: string[];
  updated: string;
}
export interface Day {
  date: string;
  count: number;
}
export interface Snapshot {
  date: string;
  repositories: number;
  stars: number;
  followers: number;
}
export interface Developer {
  name: string;
  handle: string;
  bio: string;
  location: string;
  joined: string;
  following: number;
}
export interface Dataset {
  profile: Developer;
  repositories: Repository[];
  days: Day[];
  history: Snapshot[];
  languages: { name: string; share: number }[];
  events: {
    date: string;
    title: string;
    repo: string;
    kind: "commit" | "release" | "pull";
  }[];
}
export type Scenario = "ready" | "loading" | "empty" | "error";
export interface DataProvider<Input = Scenario, Output = Dataset | null> {
  load(input: Input): Promise<Output>;
}
