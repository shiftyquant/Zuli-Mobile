export type ProviderSummary = {
  id: string;
  name: string;
  rating: number;
  category: string;
};

export type FeedItem = {
  id: string;
  videoUrl: string;
  thumbnailUrl: string;
  estimatedPrice: number;
  provider: ProviderSummary;
};

export type FeedResponse = {
  items: FeedItem[];
  page: number;
  totalPages: number;
};
