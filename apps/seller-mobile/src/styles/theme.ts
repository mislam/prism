/**
 * Centralized theme configuration for all UI components
 */

import colors from "tailwindcss/colors"

const theme = {
	text: {
		base: "text-base",
		variants: {
			default: "text-slate-800 dark:text-slate-200",
		},
	},
	button: {
		base: {
			container: "flex-row items-center justify-center px-4 py-3.5 rounded-lg border",
			text: "text-center text-lg font-semibold",
		},
		variants: {
			default: {
				container:
					"bg-indigo-600 dark:bg-indigo-500 border-indigo-600 dark:border-indigo-500 disabled:bg-slate-200 disabled:border-slate-200 dark:disabled:bg-slate-700 dark:disabled:border-slate-700",
				text: "text-white disabled:text-slate-400 dark:disabled:text-slate-500",
			},
			outline: {
				container:
					"bg-transparent border-slate-400 dark:border-slate-500 disabled:border-slate-200 dark:disabled:border-slate-700",
				text: "text-slate-800 dark:text-slate-200 disabled:text-slate-200 dark:disabled:text-slate-700",
			},
			danger: {
				container:
					"bg-red-600 dark:bg-red-500 border-red-600 dark:border-red-500 disabled:bg-slate-200 disabled:border-slate-200 dark:disabled:bg-slate-700 dark:disabled:border-slate-700",
				text: "text-white disabled:text-slate-400 dark:disabled:text-slate-500",
			},
		},
	},
	textInput: {
		base: "h-12 px-4 py-3 text-lg leading-tight rounded-lg border bg-white dark:bg-slate-900",
		variants: {
			default: "border-slate-400 dark:border-slate-500 text-slate-800 dark:text-slate-200",
			error: "border-red-600 dark:border-red-500 text-red-600 dark:text-red-500",
			success: "border-green-600 dark:border-green-500 text-green-600 dark:text-green-500",
			warning: "border-yellow-600 dark:border-yellow-500 text-yellow-600 dark:text-yellow-500",
		},
	},
	otpInput: {
		base: "w-12 h-16 py-4 text-3xl leading-none text-center font-semibold rounded-lg border-2 text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900",
		variants: {
			default: "border-slate-400 dark:border-slate-500",
			error: "border-red-600 dark:border-red-500",
			success: "border-green-600 dark:border-green-500",
		},
	},
	icon: {
		variants: {
			default: {
				light: colors.slate[800],
				dark: colors.slate[200],
			},
		},
	},
	svg: {
		variants: {
			default: {
				light: colors.slate[800],
				dark: colors.slate[200],
			},
		},
	},
}

export const textBase = theme.text.base
export const textVariants = theme.text.variants
export type TextVariant = keyof typeof textVariants

export const buttonBase = theme.button.base
export const buttonVariants = theme.button.variants
export type ButtonVariant = keyof typeof buttonVariants

export const textInputBase = theme.textInput.base
export const textInputVariants = theme.textInput.variants
export type TextInputVariant = keyof typeof textInputVariants

export const otpInputBase = theme.otpInput.base
export const otpInputVariants = theme.otpInput.variants
export type OtpInputVariant = keyof typeof otpInputVariants

export const iconVariants = theme.icon.variants
export type IconVariant = keyof typeof iconVariants

export const svgVariants = theme.svg.variants
export type SvgVariant = keyof typeof svgVariants
