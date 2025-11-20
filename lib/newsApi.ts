const NEWS_API_KEY = "32a7ce885bfd4016bf1bcd33f7fa39ea";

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
  category?: NewsCategory
): Promise<NewsArticle[]> => {
  try {
    // Calculate date 7 days ago
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fromDate = sevenDaysAgo.toISOString().split("T")[0];

    // Fetch news based on category
    const categoryParam = category?.toLowerCase() || "general";
    const response = await fetch(
      `${BASE_URL}/top-headlines?country=us&category=${categoryParam}&from=${fromDate}&sortBy=publishedAt&apiKey=${NEWS_API_KEY}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch news");
    }

    const data = await response.json();
    let articles = data.articles;

    // Filter out articles with null fields
    articles = filterValidArticles(articles);

    // Sort by date
    return sortByDate(articles);
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
};
