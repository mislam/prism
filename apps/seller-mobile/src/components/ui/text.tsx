import { forwardRef, memo, useMemo } from "react"

import { Text as RNText, type TextProps as RNTextProps } from "react-native"

import { textBase, textVariants, type TextVariant } from "@/styles/theme"
import { cn } from "@/utils/cn"

export interface TextProps extends Omit<RNTextProps, "style"> {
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
