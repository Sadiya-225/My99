const NEWS_API_KEY = process.env.EXPO_PUBLIC_NEWS_API_KEY ?? "";

const BASE_URL = "https://newsapi.org/v2";

export type NewsCategory =
  | "Business"
  | "Entertainment"
  | "Health"
  | "Science"
  | "Sports"
  | "Technology"
  | "General";

export interface NewsArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
  category?: NewsCategory;
}

const sortByDate = (articles: NewsArticle[]): NewsArticle[] => {
  return [...articles].sort((a, b) => {
    return (
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  });
};

const filterValidArticles = (articles: NewsArticle[]): NewsArticle[] => {
  return articles.filter(
    (article) =>
      article.source?.name &&
      article.author &&
      article.title &&
      article.description &&
      article.url &&
      article.urlToImage &&
      article.publishedAt &&
      article.content
  );
};

export const getVergeNews = async (
  category?: NewsCategory,
  page: number = 1,
  pageSize: number = 20
): Promise<NewsArticle[]> => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fromDate = sevenDaysAgo.toISOString().split("T")[0];

    const categoryParam = category?.toLowerCase() || "general";
    const response = await fetch(
      `${BASE_URL}/top-headlines?country=us&category=${categoryParam}&from=${fromDate}&page=${page}&pageSize=${pageSize}&sortBy=publishedAt&apiKey=${NEWS_API_KEY}`
    );

    if (!response.ok) {
      throw new Error("Failed to Fetch News");
    }

    const data = await response.json();
    let articles = data.articles;

    articles = filterValidArticles(articles);

    return sortByDate(articles);
  } catch (error) {
    console.error("Error Fetching News:", error);
    return [];
  }
};

export interface EverythingParams {
  q: string;
  searchIn?: string;
  sources?: string;
  domains?: string;
  from?: string;
  to?: string;
  language?: string;
  sortBy?: "relevancy" | "popularity" | "publishedAt";
  page?: number;
  pageSize?: number;
}

export const getEverythingNews = async (
  params: EverythingParams
): Promise<{
  articles: NewsArticle[];
  totalResults: number;
  error?: string;
}> => {
  try {
    const {
      q,
      searchIn,
      sources,
      domains,
      from,
      to,
      language = "en",
      sortBy = "publishedAt",
      page = 1,
      pageSize = 20,
    } = params;

    if (!q || q.trim().length === 0) {
      return { articles: [], totalResults: 0 };
    }

    const queryParams = new URLSearchParams({
      q, // URLSearchParams already encodes this
      language,
      sortBy,
      page: page.toString(),
      pageSize: pageSize.toString(),
      apiKey: NEWS_API_KEY,
    });

    if (searchIn) queryParams.append("searchIn", searchIn);
    if (sources) queryParams.append("sources", sources);
    if (domains) queryParams.append("domains", domains);
    if (from) queryParams.append("from", from);
    if (to) queryParams.append("to", to);

    const response = await fetch(
      `${BASE_URL}/everything?${queryParams.toString()}`
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to Fetch News");
    }

    const data = await response.json();

    return {
      articles: data.articles || [],
      totalResults: data.totalResults || 0,
    };
  } catch (error) {
    console.error("Error Fetching Everything News:", error);
    return {
      articles: [],
      totalResults: 0,
      error: error instanceof Error ? error.message : "Failed to Fetch News",
    };
  }
};
