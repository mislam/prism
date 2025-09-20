/**
 * SVG Assets Registration for Seller Mobile App
 * This file registers all app-specific SVG assets with the UI library
 */

import { registerSvgAssets } from "@lalbag/ui/expo"

// Import SVG assets
import female from "../../assets/icons/female.svg"
import male from "../../assets/icons/male.svg"
import logo from "../../assets/images/logo.svg"

// Register SVG assets with the UI library
registerSvgAssets({
	logo,
	male,
	female,
})
