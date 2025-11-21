import { View, Image, TextInput, useWindowDimensions } from "react-native";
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
  const { width } = useWindowDimensions();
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
    <View
      style={{
        backgroundColor: colors.card,
        borderColor: colors.border,
        width: width - 32,
      }}
      className="flex flex-row items-center justify-between px-4 rounded-lg border mt-6"
    >
      <View className="flex-1 flex flex-row items-center justify-start z-50">
        <Image
          source={icons.search}
          className="size-4"
          style={{ tintColor: colors.textSecondary }}
        />
        <TextInput
          value={search}
          onChangeText={handleSearch}
          placeholder="Search for Latest News"
          placeholderTextColor={colors.textSecondary}
          style={{ color: colors.text, flex: 1 }}
          className="text-medium font-rubik ml-2 mt-1"
        />
      </View>
    </View>
  );
};
export default Search;
