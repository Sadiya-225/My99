import {
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Search from "@/components/search";
import { Card, FeaturedCard } from "@/components/Cards";
import Filters from "@/components/Filters";
import { useEffect, useState } from "react";
import NoResults from "@/components/NoResults";
import images from "@/constants/images";
import { getVergeNews, NewsArticle, NewsCategory } from "@/lib/newsApi";
import { useTheme } from "@/context/ThemeContext";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning!";
  if (hour < 18) return "Good Afternoon!";
  return "Good Evening!";
};

export default function Index() {
  const { colors } = useTheme();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [allNews, setAllNews] = useState<NewsArticle[]>([]);
  const [filteredNews, setFilteredNews] = useState<NewsArticle[]>([]);
  const [latestNews, setLatestNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [latestLoading, setLatestLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "relevance">(
    "newest"
  );
  const [dateFilter, setDateFilter] = useState<
    "today" | "week" | "month" | "all"
  >("all");
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchLatestNews();
  }, []);

  useEffect(() => {
    setPage(1);
    fetchNews(1, false);
  }, [params.filter]);

  useEffect(() => {
    if (allNews.length > 0) {
      filterNews();
    }
  }, [params.query, allNews, sortBy, dateFilter]);

  const fetchLatestNews = async () => {
    try {
      setLatestLoading(true);
      const articles = await getVergeNews("General");
      setLatestNews(articles.slice(0, 5));
    } catch (error) {
      console.error("Error fetching latest news:", error);
    } finally {
      setLatestLoading(false);
    }
  };

  const fetchNews = async (pageNum: number = 1, append: boolean = false) => {
    try {
      if (!append) {
        setLoading(true);
      }
      const category = params.filter as NewsCategory;
      const articles = await getVergeNews(category, pageNum, 20);

      if (articles.length === 0) {
        setHasMore(false);
      }

      if (append) {
        setAllNews((prev) => [...prev, ...articles]);
        setFilteredNews((prev) => [...prev, ...articles]);
      } else {
        setAllNews(articles);
        setFilteredNews(articles);
        setHasMore(true);
      }
    } catch (error) {
      console.error("Error fetching news:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    setLatestLoading(true);
    setPage(1);
    await Promise.all([fetchLatestNews(), fetchNews(1, false)]);
    setLoading(false);
    setLatestLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await handleRefresh();
    setRefreshing(false);
  };

  const loadMoreNews = async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    await fetchNews(nextPage, true);
  };

  const filterNews = () => {
    let filtered = [...allNews];

    if (params.query) {
      const query = params.query.toLowerCase();
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(query) ||
          article.description?.toLowerCase().includes(query) ||
          false
      );
    }

    if (dateFilter !== "all") {
      const now = new Date();
      filtered = filtered.filter((article) => {
        const articleDate = new Date(article.publishedAt);
        const diffTime = Math.abs(now.getTime() - articleDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        switch (dateFilter) {
          case "today":
            return diffDays <= 1;
          case "week":
            return diffDays <= 7;
          case "month":
            return diffDays <= 30;
          default:
            return true;
        }
      });
    }

    if (sortBy === "newest") {
      filtered.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } else if (sortBy === "oldest") {
      filtered.sort(
        (a, b) =>
          new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
      );
    }

    setFilteredNews(filtered);
  };

  const handleCardPress = (article: NewsArticle) => {
    router.push({
      pathname: "/news/[id]",
      params: {
        id: article.url,
        title: article.title,
        description: article.description || "",
        content: article.content || "",
        image: article.urlToImage || "",
        publishedAt: article.publishedAt,
        category: params.filter || "General",
        author: article.author || "",
      },
    });
  };

  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    const seconds = date.getSeconds().toString().padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: colors.background }}
      className="h-full"
    >
      <FlatList
        data={filteredNews}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#0061FF"]}
            tintColor="#0061FF"
          />
        }
        renderItem={({ item }) => (
          <Card
            item={{
              $id: item.url,
              title: item.title,
              description: item.description || "",
              image: item.urlToImage || "",
              publishedAt: item.publishedAt,
              category: params.filter || "General",
              author: item.author || "",
            }}
            onPress={() => handleCardPress(item)}
          />
        )}
        keyExtractor={(item) => item.url}
        numColumns={2}
        contentContainerClassName="pb-32"
        columnWrapperClassName="flex gap-5 px-5"
        showsVerticalScrollIndicator={false}
        onEndReached={loadMoreNews}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View className="py-4">
              <ActivityIndicator size="small" color="#0061FF" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator size="large" color="text-primary-300 mt-5" />
          ) : (
            <NoResults />
          )
        }
        ListHeaderComponent={
          <View className="px-5">
            <View className="flex flex-row items-center justify-between mt-5">
              <View className="flex flex-row items-center">
                <Image source={images.favicon} className="size-10 rounded" />
                <View className="flex flex-col items-start ml-2 justify-center">
                  <Text
                    style={{ color: colors.text }}
                    className="text-base font-rubik-medium"
                  >
                    {getGreeting()}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }}
                className="px-3 py-2 rounded-lg border mt-[-5]"
              >
                <Text
                  style={{ color: colors.text }}
                  className="text-sm font-rubik-bold mt-1"
                >
                  {formatTime(currentTime)}
                </Text>
              </View>
            </View>
            <Search />
            <View className="my-5">
              <View className="flex flex-row items-center justify-between">
                <Text
                  style={{ color: colors.text }}
                  className="text-xl font-rubik-bold mt-1"
                >
                  Latest News
                </Text>
                <TouchableOpacity onPress={handleRefresh}>
                  <Text className="text-base font-rubik-bold text-primary-300">
                    Refresh
                  </Text>
                </TouchableOpacity>
              </View>
              {latestLoading ? (
                <ActivityIndicator size="large" className="text-primary-300" />
              ) : latestNews.length === 0 ? (
                <NoResults />
              ) : (
                <FlatList
                  data={latestNews}
                  renderItem={({ item }) => (
                    <FeaturedCard
                      item={{
                        $id: item.url,
                        title: item.title,
                        description: item.description || "",
                        image: item.urlToImage || "",
                        publishedAt: item.publishedAt,
                      }}
                      onPress={() => handleCardPress(item)}
                    />
                  )}
                  keyExtractor={(item) => item.url}
                  horizontal
                  bounces={false}
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="flex gap-5 mt-4"
                />
              )}
            </View>
            <View className="flex flex-row items-center justify-between mt-1">
              <Text
                style={{ color: colors.text }}
                className="text-xl font-rubik-bold"
              >
                {params.filter && params.filter !== "General"
                  ? `${params.filter} News`
                  : "General News"}
              </Text>
            </View>
            <Filters />
          </View>
        }
      />
    </SafeAreaView>
  );
}
