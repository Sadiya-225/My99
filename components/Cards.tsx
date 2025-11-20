import {View, Text, TouchableOpacity, Image} from 'react-native'
import React from 'react'
import images from "@/constants/images";
import icons from "@/constants/icons";
import { NewsArticle } from "@/lib/newsApi";

interface Props {
    item: {
        $id: string;
        title: string;
        description: string;
        image: string;
        publishedAt: string;
    };
    onPress?: () => void;
}

export const FeaturedCard = ({item: {title, image, publishedAt, description}, onPress}: Props) => {
    const dateObj = new Date(publishedAt);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <TouchableOpacity onPress={onPress} className="flex flex-col items-start w-60 h-80 relative">
            <Image source={{uri: image}} className="size-full rounded-2xl"/>
            <Image source={images.cardGradient} className="size-full rounded-2xl absolute bottom-0"/>
            <View className="flex flex-col items-start absolute bottom-5 inset-x-5">
                <Text className="text-xl font-rubik-extrabold text-white" numberOfLines={1}>{title}</Text>
                <Text className="text-base font-rubik text-white">
                    {formattedDate}
                </Text>
            </View>
        </TouchableOpacity>
    )
}

export const Card = ({item: {title, image, publishedAt, description}, onPress}: Props) => {
    const dateObj = new Date(publishedAt);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    return (
        <TouchableOpacity onPress={onPress} className="flex-1 w-full mt-4 px-3 py-4 rounded-lg bg-white shadow-lg shadow-black-100/70 relative">
            <Image source={{uri: image}} className="w-full h-40 rounded-lg"/>

            <View className="flex flex-col mt-2">
                <Text className="text-base font-rubik-bold text-black-300">{title}</Text>
                <Text className="text-xs font-rubik text-black-200">
                    {formattedDate}
                </Text>
            </View>
        </TouchableOpacity>
    )
}