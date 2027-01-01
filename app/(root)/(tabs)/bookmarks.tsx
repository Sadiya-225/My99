import {
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState, useCallback } from "react";
import {
  getBookmarks,
  removeBookmark,
  BookmarkedArticle,
} from "@/lib/bookmarks";
import images from "@/constants/images";
import icons from "@/constants/icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";

export default function Bookmarks() {
  const { colors } = useTheme();
  const [bookmarks, setBookmarks] = useState<BookmarkedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBookmarks();
  }, []);

  // Reload bookmarks when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadBookmarks();
    }, [])
  );

  const loadBookmarks = async () => {
    try {
      setLoading(true);
      const savedBookmarks = await getBookmarks();
      setBookmarks(savedBookmarks);
    } catch (error) {
      console.error("Error loading bookmarks:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookmarks();
    setRefreshing(false);
  };

  const handleRemoveBookmark = async (articleUrl: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await removeBookmark(articleUrl);
      setBookmarks(bookmarks.filter((bookmark) => bookmark.url !== articleUrl));
    } catch (error) {
      console.error("Remove bookmark error:", error);
    }
  };

  const handleCardPress = (article: BookmarkedArticle) => {
    router.push({
      pathname: "/news/[id]",
      params: {
        id: article.url,
        title: article.title,
        description: article.description || "",
        content: "",
        image: article.image || "",
        publishedAt: article.publishedAt,
        category: article.category,
        author: article.author || "",
        source: article.source || "",
      },
    });
  };

  const renderBookmarkCard = ({ item }: { item: BookmarkedArticle }) => {
    const dateObj = new Date(item.publishedAt);
    const formattedDate = dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return (
      <TouchableOpacity
        onPress={() => handleCardPress(item)}
        style={{
          backgroundColor: colors.card,
          shadowColor: colors.text,
        }}
        className="flex-1 w-full mt-4 px-3 py-4 rounded-lg shadow-lg shadow-black-100/70 relative"
      >
        <Image source={{ uri: item.image }} className="w-full h-40 rounded-lg" />

        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            handleRemoveBookmark(item.url);
          }}
          className="absolute top-6 right-5 bg-red-500 rounded-full size-9 items-center justify-center"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}
        >
          <Image
            source={icons.heart}
            className="size-5"
            style={{ tintColor: "#FFFFFF" }}
          />
        </TouchableOpacity>

        <View className="flex flex-col mt-2">
          <Text
            style={{ color: colors.text }}
            className="text-base font-rubik-bold"
          >
            {item.title}
          </Text>
          <Text
            style={{ color: colors.textSecondary }}
            className="text-xs font-rubik"
          >
            {item.source ? `${item.source} · ${formattedDate}` : formattedDate}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="h-full">
      <View className="px-5">
        <View className="flex flex-row items-center justify-between mt-5 mb-5">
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
            className="text-base text-center font-rubik-medium flex-1 mt-2"
          >
            Saved Articles ({bookmarks.length})
          </Text>
          <View className="size-11" />
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0061FF" />
        </View>
      ) : bookmarks.length === 0 ? (
        <View className="flex-1 items-center justify-center px-5">
          <Image
            source={icons.heart}
            className="size-20 mb-4"
            style={{ tintColor: colors.border }}
          />
          <Text
            style={{ color: colors.text }}
            className="text-xl font-rubik-bold mb-2 text-center"
          >
            No Bookmarks Yet
          </Text>
          <Text
            style={{ color: colors.textSecondary }}
            className="text-base font-rubik text-center mb-6"
          >
            Save Articles You Want to Read Later by Tapping the Heart Icon
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/")}
            className="bg-primary-300 px-6 py-3 rounded-full"
          >
            <Text className="text-white font-rubik-bold">Browse News</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          renderItem={renderBookmarkCard}
          keyExtractor={(item) => item.url}
          numColumns={2}
          contentContainerClassName="pb-32"
          columnWrapperClassName="flex gap-5 px-5"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#0061FF"]}
              tintColor="#0061FF"
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
