import { View, Image, TextInput } from "react-native";
import React, { useState } from "react";
import { router, useLocalSearchParams, usePathname } from "expo-router";
import icons from "@/constants/icons";
import { useDebouncedCallback } from "use-debounce";
import { useTheme } from "@/context/ThemeContext";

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
    <View
      style={{
        backgroundColor: colors.card,
        borderColor: colors.border,
      }}
      className="flex flex-row items-center justify-between w-full px-4 rounded-lg border mt-6"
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
          style={{ color: colors.text }}
          className="text-medium font-rubik ml-2 flex-1 mt-1"
        />
      </View>
    </View>
  );
};
export default Search;
