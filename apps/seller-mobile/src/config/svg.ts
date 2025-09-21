/**
 * SVG Assets Registration for Seller Mobile App
 * This file registers all app-specific SVG assets with the UI library
 */

import { registerSvgAssets } from "@lalbag/ui/expo"

// Import SVG assets
import female from "../../assets/svg/female.svg"
import logo from "../../assets/svg/logo.svg"
import male from "../../assets/svg/male.svg"

// Register SVG assets with the UI library
registerSvgAssets({
	logo,
	male,
	female,
})
