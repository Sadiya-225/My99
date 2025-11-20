import {
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import icons from "@/constants/icons";
import Search from "@/components/search";
import { Card } from "@/components/Cards";
import Filters from "@/components/Filters";
import { useEffect, useState } from "react";
import NoResults from "@/components/NoResults";
import { getVergeNews, NewsArticle, NewsCategory } from "@/lib/newsApi";

export default function Explore() {
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredNews, setFilteredNews] = useState<NewsArticle[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchNews();
  }, [params.filter]);

  useEffect(() => {
    if (news.length > 0) {
      filterNews();
    }
  }, [params.query, news]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const category = params.filter as NewsCategory;
      const articles = await getVergeNews(category);
      setNews(articles);
      setFilteredNews(articles);
    } catch (error) {
      console.error("Error fetching news:", error);
    } finally {
      setLoading(false);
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
      },
    });
  };

  return (
    <SafeAreaView className="bg-white h-full">
      <FlatList
        data={filteredNews}
        renderItem={({ item }) => (
          <Card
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
        numColumns={2}
        contentContainerClassName="pb-32"
        columnWrapperClassName="flex gap-5 px-5"
        showsVerticalScrollIndicator={false}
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
                className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center"
              >
                <Image source={icons.backArrow} className="size-5" />
              </TouchableOpacity>
              <Text className="text-base font-rubik-medium text-black-300 flex-1 text-center mt-2">
                Search for News
              </Text>
              <View className="size-11" />
            </View>
            <Search />
            <View className="mt-2">
              <Filters />
              <Text className="text-xl font-rubik-bold text-black-300 mt-7">
                {params.filter
                  ? `${filteredNews.length} ${params.filter} News Article(s)`
                  : `${filteredNews.length} News Article(s)`}
              </Text>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}
