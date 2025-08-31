/**
 * Standalone SVG component for custom SVG icons
 * @param name - The name of the SVG icon
 * @param width - The width of the icon (default: 24)
 * @param height - The height of the icon (default: width value for square icons)
 * @param variant - The icon variant to use for theming (fallback when no custom colors)
 * @param color - The color of the icon (overrides theme and custom colors)
 * @param lightColor - Custom light mode color (optional)
 * @param darkColor - Custom dark mode color (optional)
 * @param props - Additional props to pass to the SVG component
 */

import { forwardRef, memo, useMemo, type ComponentRef } from "react"

import { useColorScheme } from "react-native"

// SVG imports
import Female from "@assets/icons/female.svg"
import Male from "@assets/icons/male.svg"
import Logo from "@assets/images/logo.svg"

import { svgVariants, type SvgVariant } from "@/styles/theme"

// SVG registry for easy lookup
const svgIcons = {
	male: Male,
	female: Female,
	logo: Logo,
} as const

export type SvgName = keyof typeof svgIcons

export interface SvgProps {
	name: SvgName
	width?: number
	height?: number
	variant?: SvgVariant
	color?: string
	lightColor?: string
	darkColor?: string
}

export const Svg = memo(
	forwardRef<ComponentRef<typeof Male>, SvgProps>(
		(
			{
				name,
				width = 24,
				height = 24,
				variant = "default",
				color,
				lightColor,
				darkColor,
				...props
			},
			ref,
		) => {
			const colorScheme = useColorScheme()

			// Memoized color resolution for optimal performance
			const resolvedColor = useMemo(() => {
				// Priority 1: Explicit color (highest priority)
				if (color) {
					return color
				}

				// Priority 2: Custom light/dark colors
				if (lightColor && darkColor) {
					return colorScheme === "dark" ? darkColor : lightColor
				}

				// Priority 3: Theme variant (fallback when no custom colors)
				const themeColors = svgVariants[variant]
				return colorScheme === "dark" ? themeColors.dark : themeColors.light
			}, [color, lightColor, darkColor, variant, colorScheme])

			const SvgComponent = svgIcons[name]

			// Safety check - if component doesn't exist or is invalid, return null
			if (!SvgComponent || typeof SvgComponent !== "function") {
				console.warn(`SVG icon "${name}" not found or invalid`)
				return null
			}

			try {
				return <SvgComponent width={width} height={height} color={resolvedColor} {...props} />
			} catch (error) {
				console.error(`Error rendering SVG icon "${name}":`, error)
				return null
			}
		},
	),
)

Svg.displayName = "Svg"
