import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    StatusBar,
    Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// Mock Data for a Premium Feel
const CATEGORIES = [
    { id: "1", name: "All", icon: "🚗" },
    { id: "2", name: "Suv", icon: "🚙" },
    { id: "3", name: "Sedan", icon: "🚘" },
    { id: "4", name: "Luxury", icon: "✨" },
    { id: "5", name: "EV", icon: "⚡" },
];

const NEARBY_VEHICLES = [
    {
        id: "1",
        name: "Tesla Model Y",
        type: "Electric",
        price: "$45/hr",
        rating: "4.9",
        image: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=600",
    },
    {
        id: "2",
        name: "Range Rover Sport",
        type: "Premium SUV",
        price: "$68/hr",
        rating: "4.8",
        image: "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&q=80&w=600",
    },
];

export default function HomeScreen() {
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("1");

    return (
        <SafeAreaView className="flex-1 bg-slate-50">
            <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

            {/* Header Container */}
            <View className="px-6 pt-4 pb-2 flex-row justify-between items-center">
                <View>
                    <Text className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Current Location
                    </Text>
                    <View className="flex-row items-center mt-0.5">
                        <Text className="text-base font-bold text-slate-900">Downtown, Metropolis</Text>
                        <Text className="text-xs ml-1 text-blue-600">▼</Text>
                    </View>
                </View>

                {/* User Profile Avatar / Notification */}
                <TouchableOpacity className="h-11 w-11 rounded-full border border-slate-200 bg-white items-center justify-center shadow-sm overflow-hidden">
                    <Image
                        source={{ uri: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200" }}
                        className="h-full w-full"
                    />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-1 mt-2">

                {/* Search Bar Wrapper */}
                <View className="px-6 my-4">
                    <View className="bg-white border border-slate-200/60 rounded-2xl flex-row items-center px-4 py-3.5 shadow-sm">
                        <Text className="text-slate-400 mr-3 text-lg">🔍</Text>
                        <TextInput
                            placeholder="Search your perfect ride..."
                            placeholderTextColor="#94a3b8"
                            value={search}
                            onChangeText={setSearch}
                            className="flex-1 text-slate-900 font-medium text-base"
                        />
                        <TouchableOpacity className="bg-slate-100 p-2 rounded-xl">
                            <Text className="text-slate-600 text-xs">🎛️</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Promo Banner Card */}
                <View className="px-6 mb-6">
                    <View className="bg-slate-900 rounded-[28px] p-6 relative overflow-hidden shadow-lg shadow-slate-900/10">
                        <View className="max-w-[60%] z-10">
                            <Text className="text-white text-xl font-extrabold tracking-tight">
                                Get 20% Off Your First Ride
                            </Text>
                            <Text className="text-slate-400 text-xs mt-1 leading-relaxed">
                                Experience premium driving luxury with Sarthi curated fleets.
                            </Text>
                            <TouchableOpacity className="bg-blue-600 mt-4 px-4 py-2 rounded-xl self-start">
                                <Text className="text-white text-xs font-bold">Claim Now</Text>
                            </TouchableOpacity>
                        </View>
                        {/* Soft backdrop element styling mimicking complex premium geometry */}
                        <View className="absolute right-[-20] bottom-[-20] bg-blue-600/20 w-44 h-44 rounded-full" />
                    </View>
                </View>

                {/* Horizontal Category Pill Sliders */}
                <View className="mb-6">
                    <Text className="text-lg font-bold text-slate-900 px-6 mb-3">Categories</Text>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 24 }}
                        className="gap-3"
                    >
                        {CATEGORIES.map((cat) => {
                            const isSelected = selectedCategory === cat.id;
                            return (
                                <TouchableOpacity
                                    key={cat.id}
                                    onPress={() => setSelectedCategory(cat.id)}
                                    activeOpacity={0.8}
                                    className={`flex-row items-center px-5 py-3 rounded-2xl border ${isSelected
                                        ? "bg-blue-600 border-blue-600"
                                        : "bg-white border-slate-200/60"
                                        }`}
                                >
                                    <Text className="text-base mr-2">{cat.icon}</Text>
                                    <Text
                                        className={`text-sm font-semibold tracking-tight ${isSelected ? "text-white" : "text-slate-700"
                                            }`}
                                    >
                                        {cat.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* Nearby Vehicles Section */}
                <View className="px-6 pb-8">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-lg font-bold text-slate-900">Nearby Vehicles</Text>
                        <TouchableOpacity>
                            <Text className="text-sm font-bold text-blue-600">See All</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Dynamic Card Architecture */}
                    <View className="gap-4">
                        {NEARBY_VEHICLES.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                activeOpacity={0.9}
                                className="bg-white border border-slate-200/60 rounded-[28px] overflow-hidden p-3 shadow-sm"
                            >
                                {/* Image Section */}
                                <View className="w-full h-44 rounded-2xl overflow-hidden bg-slate-100">
                                    <Image
                                        source={{ uri: item.image }}
                                        className="w-full h-full"
                                        resizeMode="cover"
                                    />
                                    <View className="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-xl flex-row items-center">
                                        <Text className="text-amber-500 text-xs mr-1">★</Text>
                                        <Text className="text-slate-900 text-xs font-bold">{item.rating}</Text>
                                    </View>
                                </View>

                                {/* Details Section */}
                                <View className="p-3 flex-row justify-between items-end">
                                    <View>
                                        <Text className="text-xs font-bold text-blue-600 tracking-wider uppercase">
                                            {item.type}
                                        </Text>
                                        <Text className="text-lg font-bold text-slate-900 mt-0.5">
                                            {item.name}
                                        </Text>
                                    </View>
                                    <View className="items-end">
                                        <Text className="text-lg font-extrabold text-slate-900">
                                            {item.price}
                                        </Text>
                                        <Text className="text-[10px] font-medium text-slate-400">
                                            inc. local taxes
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}