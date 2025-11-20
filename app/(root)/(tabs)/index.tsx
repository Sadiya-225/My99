import {Text, View, Image, TouchableOpacity, FlatList, ActivityIndicator} from "react-native";
import {router, useLocalSearchParams, useRouter} from "expo-router";
import {SafeAreaView} from "react-native-safe-area-context";
import icons from "@/constants/icons";
import Search from "@/components/search";
import {Card, FeaturedCard} from "@/components/Cards";
import Filters from "@/components/Filters";
import {useEffect, useState} from "react";
import NoResults from "@/components/NoResults";
import images from "@/constants/images";
import { getVergeNews, NewsArticle, NewsCategory } from "@/lib/newsApi";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning!";
  if (hour < 18) return "Good Afternoon!";
  return "Good Evening!";
};

export default function Index() {
    const [allNews, setAllNews] = useState<NewsArticle[]>([]);
    const [filteredNews, setFilteredNews] = useState<NewsArticle[]>([]);
    const [latestNews, setLatestNews] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [latestLoading, setLatestLoading] = useState(true);
    const params = useLocalSearchParams<{query?: string; filter?: string}>();
    const router = useRouter();

    // Fetch latest news only on initial load
    useEffect(() => {
        fetchLatestNews();
    }, []);

    // Fetch filtered news when category changes
    useEffect(() => {
        fetchNews();
    }, [params.filter]);

    // Handle search query changes
    useEffect(() => {
        if (allNews.length > 0) {
            filterNews();
        }
    }, [params.query, allNews]);

    const fetchLatestNews = async () => {
        try {
            setLatestLoading(true);
            const articles = await getVergeNews("General");
            setLatestNews(articles.slice(0, 5));
        } catch (error) {
            console.error('Error fetching latest news:', error);
        } finally {
            setLatestLoading(false);
        }
    };

    const fetchNews = async () => {
        try {
            setLoading(true);
            const category = params.filter as NewsCategory;
            const articles = await getVergeNews(category);
            setAllNews(articles);
            setFilteredNews(articles);
        } catch (error) {
            console.error('Error fetching news:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setLoading(true);
        setLatestLoading(true);
        await Promise.all([fetchLatestNews(), fetchNews()]);
        setLoading(false);
        setLatestLoading(false);
    };

    const filterNews = () => {
        let filtered = [...allNews];
        
        // Apply search query filter
        if (params.query) {
            const query = params.query.toLowerCase();
            filtered = filtered.filter(article => 
                article.title.toLowerCase().includes(query) ||
                (article.description?.toLowerCase().includes(query) || false)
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
                description: article.description || '',
                content: article.content || '',
                image: article.urlToImage || '',
                publishedAt: article.publishedAt,
                category: params.filter || 'General',
                author: article.author || ''
            }
        });
    };

    return (
        <SafeAreaView className="bg-white h-full">
            <FlatList
                data={filteredNews}
                renderItem={({item}) => (
                    <Card 
                        item={{
                            $id: item.url,
                            title: item.title,
                            description: item.description || '',
                            image: item.urlToImage || '',
                            publishedAt: item.publishedAt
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
                    ) : <NoResults />
                }
                ListHeaderComponent={
                    <View className="px-5">
                        <View className="flex flex-row items-center justify-between mt-5">
                            <View className="flex flex-row items-center">
                                <Image source={images.favicon} className="size-10 rounded"/>
                                <View className="flex flex-col items-start ml-2 justify-center">
                                    <Text className="text-base font-rubik-medium text-black-300">{getGreeting()}</Text>
                                </View>
                            </View>
                        </View>
                        <Search />
                        <View className="my-5">
                            <View className="flex flex-row items-center justify-between">
                                <Text className="text-xl font-rubik-bold text-black-300 mt-1">Latest News</Text>
                                <TouchableOpacity onPress={handleRefresh}>
                                    <Text className="text-base font-rubik-bold text-primary-300">Refresh</Text>
                                </TouchableOpacity>
                            </View>
                            {latestLoading ? (
                                <ActivityIndicator size="large" className="text-primary-300"/>
                            ) : latestNews.length === 0 ? (
                                <NoResults/>
                            ) : (
                                <FlatList
                                    data={latestNews}
                                    renderItem={({item}) => (
                                        <FeaturedCard 
                                            item={{
                                                $id: item.url,
                                                title: item.title,
                                                description: item.description || '',
                                                image: item.urlToImage || '',
                                                publishedAt: item.publishedAt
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
                            <Text className="text-xl font-rubik-bold text-black-300">
                                {params.filter && params.filter !== 'General' ? `${params.filter} News` : 'General News'}
                            </Text>
                        </View>
                        <Filters/>
                    </View>
                }
            />
        </SafeAreaView>
    );
}
