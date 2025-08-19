import { useColorScheme } from "nativewind"

import { Text, View } from "react-native"

import { StatusBar } from "expo-status-bar"

import "@/styles/app.css"

const RootLayout = () => {
	const { colorScheme } = useColorScheme()

	return (
		<>
			<StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
			<View className="flex-1 items-center justify-center bg-white dark:bg-gray-900">
				<Text className="text-gray-900 dark:text-white">
					This text is {colorScheme === "light" ? "dark" : "light"} in {colorScheme} mode
				</Text>
			</View>
		</>
	)
}

export default RootLayout
