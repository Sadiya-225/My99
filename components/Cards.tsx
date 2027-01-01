import { View, Text, TouchableOpacity, Image } from "react-native";
import React, { useState, useEffect } from "react";
import images from "@/constants/images";
import icons from "@/constants/icons";
import { NewsArticle } from "@/lib/newsApi";
import {
  toggleBookmark,
  isBookmarked,
  BookmarkedArticle,
} from "@/lib/bookmarks";
import { bookmarkEvents, BOOKMARK_CHANGED } from "@/lib/bookmarkEvents";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";

interface Props {
  item: {
    $id: string;
    title: string;
    description: string;
    image: string;
    publishedAt: string;
    category?: string;
    author?: string;
    source?: string;
  };
  onPress?: () => void;
}

export const FeaturedCard = ({
  item: { title, image, publishedAt, description },
  onPress,
}: Props) => {
  const dateObj = new Date(publishedAt);
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex flex-col items-start w-60 h-80 relative"
    >
      <Image
        source={image && image.trim() ? { uri: image } : images.noResult}
        className="size-full rounded-2xl"
      />
      <Image
        source={images.cardGradient}
        className="size-full rounded-2xl absolute bottom-0"
      />
      <View className="flex flex-col items-start absolute bottom-5 inset-x-5">
        <Text
          className="text-xl font-rubik-extrabold text-white"
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text className="text-base font-rubik text-white">{formattedDate}</Text>
      </View>
    </TouchableOpacity>
  );
};

export const Card = ({ item, onPress }: Props) => {
  const { colors } = useTheme();
  const {
    $id,
    title,
    image,
    publishedAt,
    description,
    category,
    author,
    source,
  } = item;
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    checkBookmarkStatus();

    const handleBookmarkChange = (url: string, status: boolean) => {
      if (url === $id) {
        setBookmarked(status);
      }
    };

    bookmarkEvents.on(BOOKMARK_CHANGED, handleBookmarkChange);

    return () => {
      bookmarkEvents.off(BOOKMARK_CHANGED, handleBookmarkChange);
    };
  }, [$id]);

  const checkBookmarkStatus = async () => {
    const status = await isBookmarked($id);
    setBookmarked(status);
  };

  const handleBookmark = async (e: any) => {
    e.stopPropagation();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const article: BookmarkedArticle = {
        url: $id,
        title: title,
        description: description || "",
        image: image || "",
        publishedAt: publishedAt,
        category: category || "General",
        author: author || "",
        source: source || "",
        bookmarkedAt: new Date().toISOString(),
      };

      const newStatus = await toggleBookmark(article);
      setBookmarked(newStatus);
    } catch (error) {
      console.error("Bookmark error:", error);
    }
  };

  const dateObj = new Date(publishedAt);
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: colors.card,
        shadowColor: colors.text,
      }}
      className="flex-1 w-full mt-4 px-3 py-4 rounded-lg shadow-lg shadow-black-100/70 relative"
    >
      <Image
        source={image && image.trim() ? { uri: image } : images.noResult}
        className="w-full h-40 rounded-lg"
      />

      <TouchableOpacity
        onPress={handleBookmark}
        className={`absolute top-6 right-5 rounded-full size-9 items-center justify-center ${
          bookmarked ? "bg-red-500" : "bg-white/90"
        }`}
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
          style={{ tintColor: bookmarked ? "#FFFFFF" : "#666876" }}
        />
      </TouchableOpacity>

      <View className="flex flex-col mt-2">
        <Text
          style={{ color: colors.text }}
          className="text-base font-rubik-bold"
        >
          {title}
        </Text>
        <Text
          style={{ color: colors.textSecondary }}
          className="text-xs font-rubik"
        >
          {source ? `${source} · ${formattedDate}` : formattedDate}
        </Text>
      </View>
    </TouchableOpacity>
  );
};
