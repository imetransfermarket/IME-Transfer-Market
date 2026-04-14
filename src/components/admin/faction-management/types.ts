export interface Faction {
  id: string;
  name: string;
  logo: string;
  type: string;
  color: string;
  description?: string;
}

export interface NewFactionForm {
  id: string;
  name: string;
  type: string;
  logo: string | null;
  description: string;
}

export const factionCategories = [
  { value: "high_tables", label: "High Tables" },
  { value: "mafia", label: "Mafia" },
  { value: "cs", label: "CS (Crime Syndicate)" },
  { value: "official", label: "Official" },
  { value: "unofficial", label: "Unofficial" },
  { value: "family", label: "Family" },
] as const;

export type FactionCategory = typeof factionCategories[number]["value"];
