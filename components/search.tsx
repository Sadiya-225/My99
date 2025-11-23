import { View, Image, TextInput } from "react-native";
import React, { useState, useRef, useCallback, useEffect } from "react";
import { router, useLocalSearchParams, usePathname } from "expo-router";
import icons from "@/constants/icons";
import { useTheme } from "@/context/ThemeContext";

function useDebouncedCallback<T extends (...args: any[]) => void>(
  callback: T,
  delay: number
) {
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  return useCallback(
    (...args: Parameters<T>) => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
      timer.current = setTimeout(() => {
        callback(...(args as any));
      }, delay) as unknown as number;
    },
    [callback, delay]
  );
}

const Search = () => {
  const { colors } = useTheme();
  const path = usePathname();
  const params = useLocalSearchParams<{ query?: string }>();
  const [search, setSearch] = useState(params.query);
  const debouncedSearch = useDebouncedCallback(
    (text: string) => router.setParams({ query: text }),
    500
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    debouncedSearch(text);
  };

  return (
    <View className="flex flex-row items-center mt-6 gap-2">
      <TextInput
        value={search}
        onChangeText={handleSearch}
        placeholder="Search for Latest News"
        placeholderTextColor={colors.textSecondary}
        style={{
          backgroundColor: colors.card,
          borderColor: colors.border,
          color: colors.text,
        }}
        className="flex-1 px-4 py-3 rounded-lg border font-rubik"
      />
    </View>
  );
};
export default Search;
