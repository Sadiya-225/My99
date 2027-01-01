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
import icons from "@/constants/icons";
import Search from "@/components/search";
import { Card } from "@/components/Cards";
import Filters from "@/components/Filters";
import { useEffect, useState } from "react";
import NoResults from "@/components/NoResults";
import { getVergeNews, NewsArticle, NewsCategory } from "@/lib/newsApi";
import { useTheme } from "@/context/ThemeContext";

export default function Explore() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredNews, setFilteredNews] = useState<NewsArticle[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setPage(1);
    fetchNews(1, false);
  }, [params.filter]);

  useEffect(() => {
    if (news.length > 0) {
      filterNews();
    }
  }, [params.query, news]);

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
        setNews((prev) => [...prev, ...articles]);
        setFilteredNews((prev) => [...prev, ...articles]);
      } else {
        setNews(articles);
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

  const filterNews = () => {
    let filtered = [...news];

    // Apply search query filter
    if (params.query) {
      const query = params.query.toLowerCase();
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(query) ||
          article.description?.toLowerCase().includes(query) ||
          false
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
        source: article.source.name,
      },
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await fetchNews(1, false);
    setRefreshing(false);
  };

  const loadMoreNews = async () => {
    if (loadingMore || !hasMore || loading) return;

    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    await fetchNews(nextPage, true);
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
              source: item.source.name,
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
              <TouchableOpacity
                onPress={() => router.back()}
                style={{ backgroundColor: colors.card }}
                className="flex flex-row rounded-full size-11 items-center justify-center"
              >
                <Image
                  source={icons.backArrow}
                  className="size-5"
                  style={{ tintColor: colors.textSecondary }}
                />
              </TouchableOpacity>
              <Text
                style={{ color: colors.text }}
                className="text-base font-rubik-medium flex-1 text-center mt-2"
              >
                Search for News
              </Text>
              <View className="size-11" />
            </View>
            <Search />
            <View className="mt-2">
              <Filters />
            </View>
            <Text
              style={{ color: colors.text }}
              className="text-xl font-rubik-bold mt-5"
            >
              {params.filter
                ? `${filteredNews.length} ${params.filter} News Article(s)`
                : `${filteredNews.length} News Article(s)`}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
