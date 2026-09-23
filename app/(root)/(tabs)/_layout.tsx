import { Tabs } from "expo-router";
import { Image, ImageSourcePropType, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import icons from "@/constants/icons";
import { useTheme } from "@/context/ThemeContext";

const TabIcon = ({
  focused,
  icon,
  title,
  colors,
}: {
  focused: boolean;
  icon: ImageSourcePropType;
  title: string;
  colors: any;
}) => (
  <View className="flex-1 mt-3 flex flex-col items-center">
    <Image
      source={icon}
      tintColor={focused ? "#0061FF" : colors.textSecondary}
      resizeMode="contain"
      className="size-6"
    />
    <Text
      style={{ color: focused ? "#0061FF" : colors.textSecondary }}
      className={`${
        focused
          ? "font-rubik-medium"
          : "font-rubik"
      } text-xs w-full text-center mt-1`}
    >
      {title}
    </Text>
  </View>
);

const TabsLayout = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          position: "absolute",
          borderTopColor: colors.tabBar,
          borderTopWidth: 0,
          height: 70 + insets.bottom,
          paddingBottom: insets.bottom,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={icons.home} title="Home" colors={colors} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={icons.search} title="Explore" colors={colors} />
          ),
        }}
      />
      <Tabs.Screen
        name="advanced"
        options={{
          title: "Advanced",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={icons.filter} title="Advanced" colors={colors} />
          ),
        }}
      />
      <Tabs.Screen
        name="bookmarks"
        options={{
          title: "Bookmarks",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={icons.heart} title="Saved" colors={colors} />
          ),
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contact Us",
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <TabIcon focused={focused} icon={icons.info} title="Contact" colors={colors} />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabsLayout;
