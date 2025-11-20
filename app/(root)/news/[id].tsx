import {
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  Platform,
  Linking,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import icons from "@/constants/icons";
import images from "@/constants/images";
import { getVergeNews, NewsArticle } from "@/lib/newsApi";
import { useEffect, useState } from "react";

const NewsDetail = () => {
  const params = useLocalSearchParams<{
    id: string;
    title: string;
    description: string;
    content: string;
    image: string;
    publishedAt: string;
    category: string;
    author: string;
  }>();
  const windowHeight = Dimensions.get("window").height;
  const [relatedNews, setRelatedNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchRelatedNews();
  }, [params.category]);

  const fetchRelatedNews = async () => {
    try {
      setLoading(true);
      // Fetch news from the same category as the current article
      const category = params.category;
      const articles = await getVergeNews(category as any);
      const currentArticleDate = new Date(params.publishedAt).getTime();
      
      // Filter out the current article and get related articles
      const related = articles
        .filter(article => article.url !== params.id)
        .sort((a, b) => {
          const dateA = new Date(a.publishedAt).getTime();
          const dateB = new Date(b.publishedAt).getTime();
          return Math.abs(dateA - currentArticleDate) - Math.abs(dateB - currentArticleDate);
        })
        .slice(0, 5);

      setRelatedNews(related);
    } catch (error) {
      console.error('Error fetching related news:', error);
    } finally {
      setLoading(false);
    }
  };

  const dateObj = new Date(params.publishedAt);
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleReadMore = () => {
    Linking.openURL(params.id);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-black-300 font-rubik-medium">Loading...</Text>
      </View>
    );
  }

  return (
    <View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="bg-white"
        scrollEventThrottle={16}
      >
        <View className="relative w-full" style={{ height: windowHeight / 2 }}>
          <Image
            source={{ uri: params.image }}
            className="size-full"
            resizeMode="cover"
          />
          <Image
            source={images.whiteGradient}
            className="absolute top-0 w-full z-40"
          />

          <View
            className="z-50 absolute inset-x-7"
            style={{
              top: Platform.OS === "ios" ? 70 : 20,
            }}
          >
            <View className="flex flex-row items-center w-full justify-between">
              <TouchableOpacity
                onPress={() => router.back()}
                className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center"
              >
                <Image source={icons.backArrow} className="size-5" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View className="px-5 mt-7 flex gap-2">
          <Text className="text-2xl font-rubik-extrabold">{params.title}</Text>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="flex flex-row items-center gap-3 py-2"
          >
            <View className="flex flex-row items-center px-4 py-2 bg-primary-100 rounded-full">
              <Text className="text-xs font-rubik-bold text-primary-300">
                {params.category}
              </Text>
            </View>

            <View className="flex flex-row items-center gap-2">
              <Image source={icons.calendar} className="size-5" />
              <Text className="text-black-200 text-sm mt-1 font-rubik-medium">
                {formattedDate}
              </Text>
            </View>
            {params.author && (
              <View className="flex flex-row items-center gap-2">
                <Image source={icons.person} className="size-5" />
                <Text className="text-black-200 text-sm mt-1 font-rubik-medium"> 
                  By {params.author}
                </Text>
              </View>
            )}
          </ScrollView>
          
          <View className="mt-7">
            <Text className="text-black-300 text-xl font-rubik-bold">
              Brief News Description
            </Text>
            <Text className="text-black-200 text-base font-rubik mt-2">
              {params.description?.replace(/&amp;/g, '&')
                .replace(/&#39;|&apos;|'|'|'/g, "'")
                .replace(/&quot;|"|"|"/g, '"')
                .replace(/\u2013|\u2014/g, "-")
                .replace(/\u2018|\u2019/g, "'")
                .replace(/\u201C|\u201D/g, '"')
                .replace(/\u00A0/g, ' ')
                .replace(/[\u0000-\u001F\u007F-\u009F\u00AD\u200B-\u200F\uFEFF]/g, '')
                .replace(/\n/g, ' ')
                .trim()}
            </Text>
            <TouchableOpacity 
              onPress={handleReadMore}
              className="mt-4 bg-primary-300 py-3 px-6 rounded-full self-start"
            >
              <Text className="text-white font-rubik-bold">Read Full Article</Text>
            </TouchableOpacity>
          </View>

          {relatedNews.length > 0 && (
            <View className="mt-7">
              <Text className="text-black-300 text-xl font-rubik-bold mb-4">
                Related Articles
              </Text>
              {relatedNews.map((article) => (
                <TouchableOpacity
                  key={article.url}
                  onPress={() => {
                    setCurrentIndex(relatedNews.findIndex(a => a.url === article.url));
                    router.push({
                      pathname: "/news/[id]",
                      params: { 
                        id: article.url,
                        title: article.title,
                        description: article.description || '',
                        content: article.content || '',
                        image: article.urlToImage || '',
                        publishedAt: article.publishedAt,
                        category: params.category,
                        author: article.author || ''
                      }
                    });
                  }}
                  className="flex flex-row items-center gap-4 mb-4"
                >
                  <Image
                    source={{ uri: article.urlToImage || '' }}
                    className="w-20 h-20 rounded-lg"
                  />
                  <View className="flex-1">
                    <Text className="text-black-300 font-rubik-bold" numberOfLines={2}>
                      {article.title}
                    </Text>
                    <Text className="text-black-200 text-sm font-rubik mt-1">
                      {new Date(article.publishedAt).toLocaleDateString()}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default NewsDetail;
