import { Tabs } from "expo-router"

export default function TabsLayout() {
	return (
		<Tabs screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }}>
			<Tabs.Screen name="index" />
		</Tabs>
	)
}
