import { View, Text, Image } from "react-native";
import React from "react";
import images from "@/constants/images";
import { useTheme } from "@/context/ThemeContext";

const NoResults = () => {
  const { colors } = useTheme();

  return (
    <View className="flex items-center my-5">
      <Image
        source={images.noResult}
        className="w-11/12 h-80"
        resizeMode="contain"
      />
      <Text
        style={{ color: colors.text }}
        className="text-2xl font-rubik-bold mt-5"
      >
        No Results
      </Text>
      <Text
        style={{ color: colors.textSecondary }}
        className="text-base font-rubik mt-2"
      >
        We Could Not Find Any Results
      </Text>
    </View>
  );
};
export default NoResults;
