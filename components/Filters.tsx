import {Text, ScrollView, TouchableOpacity} from 'react-native'
import React, {useState} from 'react'
import {router, useLocalSearchParams} from "expo-router";
import {categories} from "@/constants/data";
import { useTheme } from "@/context/ThemeContext";

const Filters = () => {
    const { colors } = useTheme();
    const params = useLocalSearchParams<{filter?: string}>();
    const [selectedCategory, setSelectedCategory] = useState(params.filter || 'General');

    const handleCategoryPress = (category: string) => {
        if (selectedCategory === category) {
            setSelectedCategory('General');
            router.setParams({filter: 'General'});
            return;
        }
        setSelectedCategory(category);
        router.setParams({filter: category});
    }

    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4">
            {categories.map((item, index) => (
                <TouchableOpacity
                    onPress={() => handleCategoryPress(item.category)}
                    key={index}
                    style={{
                        backgroundColor: selectedCategory === item.category ? '#0061FF' : colors.card,
                        borderColor: colors.border,
                    }}
                    className={`flex flex-col items-center mr-4 px-4 py-2 rounded-full ${
                        selectedCategory === item.category ? '' : 'border'
                    }`}
                >
                    <Text
                        style={{
                            color: selectedCategory === item.category ? '#FFFFFF' : colors.text
                        }}
                        className={`text-sm ${
                            selectedCategory === item.category
                                ? 'font-rubik-bold mt-0.5'
                                : 'font-rubik'
                        }`}
                    >
                        {item.title}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
};

export default Filters;
