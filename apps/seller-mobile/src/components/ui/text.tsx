import { forwardRef, memo, useMemo } from "react"

import { Text as RNText, type TextProps as RNTextProps } from "react-native"

import { textBase, textVariants, type TextVariant } from "@/styles/theme"
import { cn } from "@/utils/cn"

export interface TextProps extends Omit<RNTextProps, "style"> {
	/**
	 * Text variant determines the color and styling
	 * - `default`: Primary text color (slate-800/200)
	 * - `secondary`: Secondary text color (slate-600/400)
	 * - `link`: Link text color (indigo-600/500) - use with onPress for clickable links
	 */
	variant?: TextVariant
	className?: string
}

export const Text = memo(
	forwardRef<RNText, TextProps>(
		({ variant = "default", className = "", children, ...props }, ref) => {
			const allClasses = useMemo(
				() => cn(textBase, textVariants[variant], className),
				[variant, className],
			)

			return (
				<RNText ref={ref} className={allClasses} {...props}>
					{children}
				</RNText>
			)
		},
	),
)

Text.displayName = "Text"
