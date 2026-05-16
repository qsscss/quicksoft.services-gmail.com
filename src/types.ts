export interface NewsStory {
  id: string;
  title: string;
  summary: string;
  category: 'Global Conflicts' | 'Market Pulse' | 'Tech & Innovation';
  source: string;
  url: string;
  imageUrl?: string;
  timestamp: string;
  bullets: string[];
}

export interface NewsReport {
  stories: NewsStory[];
  marketSentiment: {
    label: string;
    value: number; // -1 to 1
  }[];
  lastUpdated: string;
}
