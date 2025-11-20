import { Text, View, Image, TouchableOpacity, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import icons from "@/constants/icons";
import { router } from "expo-router";

export default function Contact() {
    const handleEmailPress = () => {
        Linking.openURL('mailto:adibasadiya9502@gmail.com');
    };

    const handlePhonePress = () => {
        Linking.openURL('tel:+919963661025');
    };

    return (
        <SafeAreaView className="bg-white h-full">
            <View className="px-5">
                <View className="flex flex-row items-center justify-between mt-5">
                    <TouchableOpacity 
                        onPress={() => router.back()} 
                        className="flex flex-row bg-primary-200 rounded-full size-11 items-center justify-center"
                    >
                        <Image source={icons.backArrow} className="size-5"/>
                    </TouchableOpacity>
                    <Text className="text-base mr-2 text-center font-rubik-medium text-black-300 mt-2">
                        Contact Us
                    </Text>
                    <View className="size-11" />
                </View>

                <View className="mt-10">
                    <View className="bg-accent-100 rounded-2xl p-6 mb-4">
                        <Text className="text-lg font-rubik-medium text-black-300 mb-2">
                            Email Us
                        </Text>
                        <TouchableOpacity onPress={handleEmailPress}>
                            <Text className="text-base font-rubik text-primary-300">
                                adibasadiya9502@gmail.com
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View className="bg-accent-100 rounded-2xl p-6">
                        <Text className="text-lg font-rubik-medium text-black-300 mb-2">
                            Call Us
                        </Text>
                        <TouchableOpacity onPress={handlePhonePress}>
                            <Text className="text-base font-rubik text-primary-300">
                                +91 9963661025
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View className="mt-8">
                        <Text className="text-base font-rubik text-black-200 text-center">
                            Our team is available Monday through Friday,{"\n"}9:00 AM to 5:00 PM IST.
                        </Text>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
} 