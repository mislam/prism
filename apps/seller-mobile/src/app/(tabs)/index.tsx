import React, { useEffect, useState } from "react"

import { View, Text, TouchableOpacity } from "react-native"

import { logOut } from "@/modules/auth"
import { api } from "@/utils/api"

import "@/styles/app.css"

export default function HomeScreen() {
	const [healthStatus, setHealthStatus] = useState<string>("Loading...")

	useEffect(() => {
		checkHealth()
	}, [])

	const checkHealth = async () => {
		try {
			const response = await api.get("/health")
			setHealthStatus(`✅ ${response.data.status}`)
		} catch (error: any) {
			setHealthStatus(`❌ ${error.response?.error}`)
		}
	}

	const handleLogout = async () => {
		await logOut()
	}

	return (
		<View className="flex-1 items-center justify-center bg-white px-6">
			<Text className="mb-4 text-2xl font-bold text-gray-900">Welcome to Lalbag</Text>
			<Text className="mb-8 text-center text-gray-600">You are successfully authenticated!</Text>

			<View className="mb-6 items-center">
				<Text className="mb-2 text-sm font-medium text-gray-700">API Health Status:</Text>
				<Text className="text-sm text-gray-600">{healthStatus}</Text>
			</View>

			<TouchableOpacity className="rounded-lg bg-red-600 px-6 py-3" onPress={handleLogout}>
				<Text className="font-semibold text-white">Logout</Text>
			</TouchableOpacity>
		</View>
	)
}
