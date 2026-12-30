import {
  Text,
  View,
  Image,
  TouchableOpacity,
  Linking,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import icons from "@/constants/icons";
import { router } from "expo-router";
import { useTheme } from "@/context/ThemeContext";

export default function Contact() {
  const { theme, setTheme, colors } = useTheme();

  const handleEmailPress = () => {
    Linking.openURL("mailto:my99.developer@gmail.com");
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: colors.background }}
      className="h-full"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-20"
      >
        <View className="px-5">
          <View className="flex flex-row items-center justify-between mt-5">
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
              Contact Us
            </Text>
            <View className="size-11" />
          </View>

          <View className="mt-10">
            <Text
              style={{ color: colors.text }}
              className="text-xl font-rubik-bold mb-2 px-6"
            >
              Get in Touch
            </Text>
            <Text
              style={{ color: colors.textSecondary }}
              className="text-base font-rubik mb-6 px-6"
            >
              Have Questions, Feedback, or Need Support? We're Here to Help!
            </Text>

            <View
              style={{ backgroundColor: colors.card }}
              className="rounded-2xl p-6 mb-4"
            >
              <Text
                style={{ color: colors.text }}
                className="text-lg font-rubik-medium mb-2"
              >
                Email Us
              </Text>
              <TouchableOpacity onPress={handleEmailPress}>
                <Text className="text-base font-rubik text-primary-300">
                  my99.developer@gmail.com
                </Text>
              </TouchableOpacity>
              <Text
                style={{ color: colors.textSecondary }}
                className="text-sm font-rubik mt-3"
              >
                We Typically Respond Within 24-48 Hours.
              </Text>
            </View>

            <View
              style={{ backgroundColor: colors.card }}
              className="rounded-2xl p-6 mb-4"
            >
              <Text
                style={{ color: colors.text }}
                className="text-lg font-rubik-medium mb-2"
              >
                Support
              </Text>
              <Text
                style={{ color: colors.textSecondary }}
                className="text-base font-rubik"
              >
                For Technical Support, Bug Reports, or Feature Requests, Please
                Email Us at the Address Above.
              </Text>
            </View>

            <View
              style={{ backgroundColor: colors.card }}
              className="rounded-2xl p-6 mb-4"
            >
              <Text
                style={{ color: colors.text }}
                className="text-lg font-rubik-medium mb-4"
              >
                Appearance
              </Text>

              <View className="flex flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setTheme("light")}
                  style={{
                    backgroundColor:
                      theme === "light" ? colors.primary : colors.card,
                    borderColor:
                      theme === "light" ? colors.primary : colors.border,
                  }}
                  className="flex-1 py-3 px-4 rounded-full border-2"
                >
                  <Text
                    style={{
                      color: theme === "light" ? "#FFFFFF" : colors.text,
                    }}
                    className="text-center font-rubik-bold mt-0.5"
                  >
                    Light
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setTheme("dark")}
                  style={{
                    backgroundColor:
                      theme === "dark" ? colors.primary : colors.card,
                    borderColor:
                      theme === "dark" ? colors.primary : colors.border,
                  }}
                  className="flex-1 py-3 px-4 rounded-full border-2"
                >
                  <Text
                    style={{
                      color: theme === "dark" ? "#FFFFFF" : colors.text,
                    }}
                    className="text-center font-rubik-bold mt-0.5"
                  >
                    Dark
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setTheme("system")}
                  style={{
                    backgroundColor:
                      theme === "system" ? colors.primary : colors.card,
                    borderColor:
                      theme === "system" ? colors.primary : colors.border,
                  }}
                  className="flex-1 py-3 px-4 rounded-full border-2"
                >
                  <Text
                    style={{
                      color: theme === "system" ? "#FFFFFF" : colors.text,
                    }}
                    className="text-center font-rubik-bold mt-0.5"
                  >
                    Auto
                  </Text>
                </TouchableOpacity>
              </View>

              <Text
                style={{ color: colors.textSecondary }}
                className="text-sm font-rubik mt-3 text-center"
              >
                Choose Your Preferred Theme or Let Your System Decide
              </Text>
            </View>

            <View className="mt-2 mb-8">
              <Text
                style={{ color: colors.textSecondary }}
                className="text-base font-rubik text-center"
              >
                Thank You for Using My99!{"\n"}Stay Informed, Stay Ahead.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
