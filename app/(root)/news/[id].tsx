import React, { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  Linking,
  Share,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import icons from "@/constants/icons";
import images from "@/constants/images";
import { getVergeNews, NewsArticle } from "@/lib/newsApi";
import {
  toggleBookmark,
  isBookmarked,
  BookmarkedArticle,
} from "@/lib/bookmarks";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { generateAISummary, AISummary } from "@/lib/geminiAI";
import { useTheme } from "@/context/ThemeContext";

const NewsDetail = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    id: string;
    title: string;
    description: string;
    content: string;
    image: string;
    publishedAt: string;
    category: string;
    author: string;
    source: string;
  }>();
  const windowHeight = Dimensions.get("window").height;
  const [relatedNews, setRelatedNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiSummary, setAiSummary] = useState<AISummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    fetchRelatedNews();
    checkBookmarkStatus();
  }, [params.category, params.id]);

  const checkBookmarkStatus = async () => {
    const status = await isBookmarked(params.id);
    setBookmarked(status);
  };

  const fetchRelatedNews = async () => {
    try {
      setLoading(true);
      const category = params.category;
      const articles = await getVergeNews(category as any);
      const currentArticleDate = new Date(params.publishedAt).getTime();

      const related = articles
        .filter((article) => article.url !== params.id)
        .sort((a, b) => {
          const dateA = new Date(a.publishedAt).getTime();
          const dateB = new Date(b.publishedAt).getTime();
          return (
            Math.abs(dateA - currentArticleDate) -
            Math.abs(dateB - currentArticleDate)
          );
        })
        .slice(0, 5);

      setRelatedNews(related);
    } catch (error) {
      console.error("Error Fetching Related News:", error);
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

  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `${params.title}\n\n${params.description}\n\nRead more: ${params.id}`,
        url: params.id,
        title: params.title,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log("Shared with Activity Type: ", result.activityType);
        } else {
          console.log("Article Shared Successfully");
        }
      } else if (result.action === Share.dismissedAction) {
        console.log("Share Dismissed");
      }
    } catch (error: any) {
      Alert.alert("Error", "Failed to Share Article");
      console.error("Share Error:", error);
    }
  };

  const handleBookmark = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const article: BookmarkedArticle = {
        url: params.id,
        title: params.title,
        description: params.description || "",
        image: params.image || "",
        publishedAt: params.publishedAt,
        category: params.category,
        author: params.author || "",
        source: params.source || "",
        bookmarkedAt: new Date().toISOString(),
      };

      const newStatus = await toggleBookmark(article);
      setBookmarked(newStatus);
    } catch (error) {
      console.error("Bookmark Error:", error);
    }
  };

  const handleTextToSpeech = async () => {
    try {
      if (isSpeaking) {
        await Speech.stop();
        setIsSpeaking(false);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        const textToRead = `${params.title}. ${params.description}`;

        Speech.speak(textToRead, {
          language: "en-US",
          pitch: 1.0,
          rate: 0.9,
          onStart: () => setIsSpeaking(true),
          onDone: () => setIsSpeaking(false),
          onStopped: () => setIsSpeaking(false),
          onError: () => setIsSpeaking(false),
        });
      }
    } catch (error) {
      console.error("TTS Error:", error);
      setIsSpeaking(false);
    }
  };

  const handleAISummary = async () => {
    try {
      if (aiSummary) {
        setShowSummary(!showSummary);
        return;
      }

      setLoadingSummary(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const summary = await generateAISummary(
        params.title,
        params.description || "",
        params.content || params.description || ""
      );

      if (summary) {
        setAiSummary(summary);
        setShowSummary(true);
      } else {
        Alert.alert("Error", "Failed to Generate AI Summary");
      }
    } catch (error) {
      console.error("AI Summary Error:", error);
      Alert.alert("Error", "Failed to Generate AI Summary");
    } finally {
      setLoadingSummary(false);
    }
  };

  if (loading) {
    return (
      <View
        style={{ backgroundColor: colors.background }}
        className="flex-1 items-center justify-center"
      >
        <Text style={{ color: colors.text }} className="font-rubik-medium">
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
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
            className="z-50 absolute inset-x-4"
            style={{
              top: insets.top + 20,
            }}
          >
            <View className="flex flex-row items-center w-full justify-between">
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

              <View className="flex flex-row gap-2 mr-[-5]">
                <TouchableOpacity
                  onPress={handleBookmark}
                  className={`flex flex-row rounded-full size-11 items-center justify-center ${
                    bookmarked ? "bg-red-500" : ""
                  }`}
                  style={{
                    backgroundColor: bookmarked ? "#EF4444" : colors.card,
                  }}
                >
                  <Image
                    source={icons.heart}
                    className="size-5"
                    style={{
                      tintColor: bookmarked ? "#FFFFFF" : colors.textSecondary,
                    }}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleShare}
                  style={{ backgroundColor: colors.card }}
                  className="flex flex-row rounded-full size-11 items-center justify-center"
                >
                  <Image
                    source={icons.send}
                    className="size-5"
                    style={{ tintColor: colors.textSecondary }}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View className="px-5 mt-7 flex gap-2">
          <Text
            style={{ color: colors.text }}
            className="text-2xl font-rubik-extrabold"
          >
            {params.title}
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="flex flex-row items-center gap-3 py-2"
          >
            <View
              style={{
                backgroundColor: colors.card,
                borderColor: colors.border,
              }}
              className="flex flex-row items-center px-4 py-2 rounded-full border"
            >
              <Text
                style={{ color: colors.text }}
                className="text-xs font-rubik-bold"
              >
                {params.category}
              </Text>
            </View>

            <View className="flex flex-row items-center gap-2">
              <Image
                source={icons.calendar}
                className="size-5"
                style={{ tintColor: colors.textSecondary }}
              />
              <Text
                style={{ color: colors.textSecondary }}
                className="text-sm mt-1 font-rubik-medium"
              >
                {formattedDate}
              </Text>
            </View>
            {params.author && (
              <View className="flex flex-row items-center gap-2">
                <Image
                  source={icons.person}
                  className="size-5"
                  style={{ tintColor: colors.textSecondary }}
                />
                <Text
                  style={{ color: colors.textSecondary }}
                  className="text-sm mt-1 font-rubik-medium"
                >
                  By {params.author}
                </Text>
              </View>
            )}
          </ScrollView>

          <View className="flex flex-row gap-2 mt-4">
            <TouchableOpacity
              onPress={handleTextToSpeech}
              style={{
                backgroundColor: isSpeaking ? colors.primary : colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              }}
              className="flex-1 flex-row items-center justify-center py-3 px-4 rounded-full"
            >
              <Image
                source={icons.wifi}
                className="size-5 mr-2"
                style={{
                  tintColor: isSpeaking ? "#FFFFFF" : colors.textSecondary,
                  transform: [{ rotate: "45deg" }],
                }}
              />
              <Text
                style={{
                  color: isSpeaking ? "#FFFFFF" : colors.text,
                }}
                className="font-rubik-bold"
              >
                {isSpeaking ? "Stop" : "Listen"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleAISummary}
              disabled={loadingSummary}
              className="flex-1 flex-row items-center justify-center py-3 px-4 rounded-full bg-accent-100 border border-primary-200"
            >
              {loadingSummary ? (
                <ActivityIndicator size="small" color="#0061FF" />
              ) : (
                <>
                  <Text className="font-rubik-bold text-primary-300 mr-2">
                    <Image source={icons.send} className="size-5" />
                  </Text>
                  <Text className="font-rubik-bold text-primary-300">
                    AI Summary
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {showSummary && aiSummary && (
            <View
              style={{
                backgroundColor: colors.card,
                borderColor: colors.border,
              }}
              className="mt-4 rounded-2xl p-5 border"
            >
              <Text
                style={{ color: colors.text }}
                className="text-lg font-rubik-bold mb-3"
              >
                ✨ AI-Generated Summary
              </Text>

              <View className="mb-4">
                <Text
                  style={{ color: colors.text }}
                  className="text-base font-rubik leading-6"
                >
                  {aiSummary.summary}
                </Text>
              </View>

              <View>
                <Text
                  style={{ color: colors.textSecondary }}
                  className="text-sm font-rubik-medium mb-2"
                >
                  Key Points:
                </Text>
                {aiSummary.keyPoints.map((point, index) => (
                  <View key={index} className="flex flex-row mb-2">
                    <Text className="text-primary-300 mr-2">•</Text>
                    <Text
                      style={{ color: colors.text }}
                      className="flex-1 text-base font-rubik"
                    >
                      {point}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View className="mt-7">
            <Text
              style={{ color: colors.text }}
              className="text-xl font-rubik-bold"
            >
              Brief News Description
            </Text>
            {params.source ? (
              <Text
                style={{ color: colors.text }}
                className="text-sm font-rubik-medium mt-2"
              >
                Source: {params.source}
              </Text>
            ) : null}
            <Text
              style={{ color: colors.textSecondary }}
              className="text-base font-rubik mt-2"
            >
              {params.description
                ?.replace(/&amp;/g, "&")
                .replace(/&#39;|&apos;|'|'|'/g, "'")
                .replace(/&quot;|"|"|"/g, '"')
                .replace(/\u2013|\u2014/g, "-")
                .replace(/\u2018|\u2019/g, "'")
                .replace(/\u201C|\u201D/g, '"')
                .replace(/\u00A0/g, " ")
                .replace(
                  /[\u0000-\u001F\u007F-\u009F\u00AD\u200B-\u200F\uFEFF]/g,
                  ""
                )
                .replace(/\n/g, " ")
                .trim()}
            </Text>
            <TouchableOpacity
              onPress={handleReadMore}
              className="mt-4 bg-primary-300 py-3 px-6 rounded-full self-start"
            >
              <Text className="text-white font-rubik-bold">
                Read Full Article
              </Text>
            </TouchableOpacity>
          </View>

          {relatedNews.length > 0 && (
            <View className="mt-7 mb-8">
              <Text
                style={{ color: colors.text }}
                className="text-xl font-rubik-bold mb-4"
              >
                Related Articles
              </Text>
              {relatedNews.map((article) => (
                <TouchableOpacity
                  key={article.url}
                  onPress={() => {
                    router.push({
                      pathname: "/news/[id]",
                      params: {
                        id: article.url,
                        title: article.title,
                        description: article.description || "",
                        content: article.content || "",
                        image: article.urlToImage || "",
                        publishedAt: article.publishedAt,
                        category: params.category,
                        author: article.author || "",
                        source: article.source.name,
                      },
                    });
                  }}
                  style={{
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  }}
                  className="flex flex-row items-center gap-4 mb-4 p-3 rounded-xl border"
                >
                  <Image
                    source={{ uri: article.urlToImage || "" }}
                    className="w-20 h-20 rounded-lg"
                  />
                  <View className="flex-1">
                    <Text
                      style={{ color: colors.text }}
                      className="font-rubik-bold"
                      numberOfLines={2}
                    >
                      {article.title}
                    </Text>
                    <Text
                      style={{ color: colors.textSecondary }}
                      className="text-sm font-rubik mt-1"
                    >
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
