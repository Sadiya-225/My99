import AsyncStorage from "@react-native-async-storage/async-storage";
import { NewsArticle } from "./newsApi";
import { bookmarkEvents, BOOKMARK_CHANGED } from "./bookmarkEvents";

const BOOKMARKS_KEY = "@my99_bookmarks";

export interface BookmarkedArticle {
  url: string;
  title: string;
  description: string;
  image: string;
  publishedAt: string;
  category: string;
  author: string;
  bookmarkedAt: string;
}

export const getBookmarks = async (): Promise<BookmarkedArticle[]> => {
  try {
    const bookmarksJson = await AsyncStorage.getItem(BOOKMARKS_KEY);
    if (bookmarksJson) {
      return JSON.parse(bookmarksJson);
    }
    return [];
  } catch (error) {
    console.error("Error getting bookmarks:", error);
    return [];
  }
};

export const isBookmarked = async (articleUrl: string): Promise<boolean> => {
  try {
    const bookmarks = await getBookmarks();
    return bookmarks.some((bookmark) => bookmark.url === articleUrl);
  } catch (error) {
    console.error("Error checking bookmark:", error);
    return false;
  }
};

export const addBookmark = async (
  article: BookmarkedArticle
): Promise<boolean> => {
  try {
    const bookmarks = await getBookmarks();

    // Check if already bookmarked
    if (bookmarks.some((bookmark) => bookmark.url === article.url)) {
      return false;
    }

    // Add new bookmark
    const updatedBookmarks = [
      { ...article, bookmarkedAt: new Date().toISOString() },
      ...bookmarks,
    ];
    await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updatedBookmarks));
    bookmarkEvents.emit(BOOKMARK_CHANGED, article.url, true);
    return true;
  } catch (error) {
    console.error("Error adding bookmark:", error);
    return false;
  }
};

export const removeBookmark = async (articleUrl: string): Promise<boolean> => {
  try {
    const bookmarks = await getBookmarks();
    const updatedBookmarks = bookmarks.filter(
      (bookmark) => bookmark.url !== articleUrl
    );
    await AsyncStorage.setItem(
      BOOKMARKS_KEY,
      JSON.stringify(updatedBookmarks)
    );
    bookmarkEvents.emit(BOOKMARK_CHANGED, articleUrl, false);
    return true;
  } catch (error) {
    console.error("Error removing bookmark:", error);
    return false;
  }
};

export const toggleBookmark = async (
  article: BookmarkedArticle
): Promise<boolean> => {
  try {
    const bookmarked = await isBookmarked(article.url);
    if (bookmarked) {
      await removeBookmark(article.url);
      return false;
    } else {
      await addBookmark(article);
      return true;
    }
  } catch (error) {
    console.error("Error toggling bookmark:", error);
    return false;
  }
};

export const clearAllBookmarks = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(BOOKMARKS_KEY);
    return true;
  } catch (error) {
    console.error("Error clearing bookmarks:", error);
    return false;
  }
};
