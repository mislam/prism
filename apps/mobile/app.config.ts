import appJson from "./app.json"

const googleIosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME

if (!googleIosUrlScheme) {
	console.warn(
		"EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME is missing — Google Sign-In on iOS will not work properly.",
	)
}

export default {
	...appJson.expo,
	plugins: [
		...(appJson.expo.plugins ?? []), // keep all your other static plugins
		["@react-native-google-signin/google-signin", { iosUrlScheme: googleIosUrlScheme }],
	],
}
