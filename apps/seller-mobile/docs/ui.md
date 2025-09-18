# UI Component Library

A high-performance UI component library built with React Native and NativeWind v4, featuring theme-aware components with advanced memoization and optimization strategies.

## **Performance Architecture**

### **memo + Named Imports Strategy**

All components use optimized imports and memoization:

- **memo**: Prevents unnecessary re-renders when props haven't changed
- **Named imports**: Only import what's needed for optimal bundle size
- **Tree shaking**: Unused code is eliminated from production builds

### **Dependency Array Optimization**

Components use stable primitive values in dependency arrays:

```tsx
// ✅ Optimal - stable dependencies
const allClasses = useMemo(
	() => cn(buttonBase.container, buttonVariants[variant].container, className),
	[variant, className], // Primitive values, stable references
)
```

### **Performance Characteristics**

- **Static components**: Render only once, never re-render unnecessarily
- **Dynamic components**: Re-render only when relevant props change
- **Class computation**: Memoized for optimal string processing
- **Theme switching**: Efficient color resolution without re-renders

## **Theme System**

### **Base + Variants Pattern**

Each component follows a consistent theme structure:

```tsx
// src/styles/theme.ts

button: {
  base: {
    container: "flex-row items-center justify-center px-4 py-3.5 rounded-lg border",
    text: "text-center text-lg font-semibold",
  },
  variants: {
    default: { container: "bg-indigo-600...", text: "text-white..." },
    outline: { container: "bg-transparent...", text: "text-slate-800..." },
    danger: { container: "bg-red-600...", text: "text-white..." },
  },
}
```

### **3-Layer Theming Architecture**

Each component is composed of three layers: Base + Variant + Custom

```
┌─────────────────────────────────────────────────────────┐
│                  LAYER 1: BASE STYLES                   │
│  ┌───────────────────────────────────────────────────┐  │
│  │ button.base.container: "flex-row items-center..." │  │
│  │ button.base.text:      "text-center text-lg..."   │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│                 LAYER 2: VARIANT STYLES                 │
│  ┌───────────────────────────────────────────────────┐  │
│  │ button.variants[variant].container                │  │
│  │ ├─ default: "bg-indigo-600 dark:bg-indigo-500..." │  │
│  │ ├─ outline: "bg-transparent border-slate-400..."  │  │
│  │ └─ danger:  "bg-red-600 dark:bg-red-500..."       │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────┐
│                 LAYER 3: CUSTOM STYLES                  │
│  ┌───────────────────────────────────────────────────┐  │
│  │ className: "w-full mb-4" (developer override)     │  │
│  │                                                   │  │
│  │ Final Result: Base + Variant + Custom             │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### **Dark Mode Support**

- **Automatic adaptation**: Uses React Native's `useColorScheme`
- **Consistent theming**: All components support light/dark variants
- **No manual switching**: Components automatically adapt to system theme

## **Components**

### **Button**

A high-performance button component with multiple variants and optimal memoization.

#### **Props**

```tsx
interface ButtonProps {
	variant?: "default" | "outline" | "danger"
	disabled?: boolean
	children: React.ReactNode
	className?: string
	// ... all TouchableOpacity props (except style)
}
```

#### **Variants**

- **default**: Primary action button with indigo background
- **outline**: Secondary action with transparent background and border
- **danger**: Destructive action with red background

#### **Performance Features**

- **React.memo**: Prevents re-renders when props are stable
- **useMemo**: Optimizes class string computation
- **Stable dependencies**: Uses primitive values for optimal memoization

#### **Usage**

```tsx
import { Button } from '@/components/ui';

// Basic usage
<Button onPress={handlePress}>Click me</Button>

// With variants
<Button variant="outline" onPress={handleCancel}>
  Cancel
</Button>

// With custom styling
<Button variant="danger" className="w-full" onPress={handleDelete}>
  Delete Account
</Button>
```

### **Text**

A lightweight text component with theme support and optimal performance.

#### **Props**

```tsx
interface TextProps {
	variant?: "default" | "secondary" | "link"
	className?: string
	children: React.ReactNode
	// ... all Text props (except style)
}
```

#### **Performance Features**

- **React.memo**: Prevents unnecessary re-renders
- **useMemo**: Optimizes class string computation
- **Minimal overhead**: Lightweight for text-heavy applications

#### **Usage**

```tsx
import { Text } from '@/components/ui';

// Basic usage
<Text>Enter your phone number</Text>

// With variants
<Text variant="secondary">Helper text</Text>
<Text variant="link" onPress={() => openURL('https://example.com')}>
  Clickable link
</Text>

// With custom styling
<Text className="text-2xl font-bold mb-4">Page Title</Text>

// Headings
<Text className="text-4xl font-bold">Main Heading</Text>
<Text className="text-2xl font-semibold">Section Title</Text>
```

### **TextInput**

A flexible text input component with multiple variants and theme support.

#### **Props**

```tsx
interface TextInputProps {
	variant?: "default" | "error" | "success" | "warning"
	className?: string
	// ... all TextInput props (except style)
}
```

#### **Variants**

- **default**: Standard input with neutral styling
- **error**: Red border for error states
- **success**: Green border for success states
- **warning**: Yellow border for warning states

#### **Performance Features**

- **React.memo**: Prevents re-renders when props are stable
- **useMemo**: Optimizes class string computation
- **Efficient variants**: Multiple states without performance penalty

#### **Usage**

```tsx
import { TextInput } from '@/components/ui';

// Basic usage
<TextInput placeholder="Enter your email" className="mb-4" />

// With variants
<TextInput
  placeholder="Invalid input"
  variant="error"
  className="mb-4"
/>

// With custom styling
<TextInput
  placeholder="Success state"
  variant="success"
  className="w-full p-3"
/>
```

### **OtpInput**

A high-performance, self-contained OTP input component with automatic focus management, theme support, and internal state management.

#### **Props**

```tsx
interface OtpInputProps {
	length?: number // Number of OTP digits (default: 6)
	className?: string // Custom container classes
	disabled?: boolean // Whether input is disabled
	autoFocus?: boolean // Auto-focus first input on mount
	onComplete?: (otp: string) => Promise<boolean> | boolean // Callback when OTP is complete
}
```

#### **Ref Interface**

```tsx
interface OtpInputRef {
	reset: () => void // Reset OTP input and clear state
}
```

#### **Variants (Internal)**

- **default**: Standard input with neutral styling
- **error**: Red border for error states (auto-clears input)
- **success**: Green border for success states

#### **Performance Features**

- **memo**: Prevents re-renders when props are stable
- **Internal state management**: No external state needed
- **Efficient focus management**: Minimal re-renders during focus changes
- **Named imports**: Optimized bundle size with tree shaking

#### **Key Features**

- **Self-contained**: Manages its own OTP value and variant state
- **Automatic error handling**: Clears input and refocuses on error
- **Smart completion callback**: Returns boolean for success/error styling
- **Programmatic reset**: Reset function exposed via ref
- **Theme integration**: Automatic light/dark mode support
- **Accessibility**: Proper keyboard navigation and focus management

#### **Usage**

```tsx
import { OtpInput, type OtpInputRef } from "@/components/ui"
import { useRef } from "react"

function OtpScreen() {
	const [isLoading, setIsLoading] = useState(false)
	const otpInputRef = useRef<OtpInputRef>(null)

	const handleOtpComplete = async (otp: string) => {
		setIsLoading(true)
		try {
			// Verify OTP with your API
			const result = await verifyOtp(otp)
			return result // Return true for success, false for error
		} catch (error) {
			return false // Return false for error
		} finally {
			setIsLoading(false)
		}
	}

	const handleClear = () => {
		otpInputRef.current?.reset()
	}

	return (
		<View className="p-6">
			<Text className="mb-4 text-2xl font-bold">Enter OTP</Text>
			<Text className="mb-6 text-slate-600">We've sent a 6-digit code to your phone</Text>

			<OtpInput
				ref={otpInputRef}
				onComplete={handleOtpComplete}
				disabled={isLoading}
				autoFocus
				className="mb-6"
			/>

			<Button onPress={handleClear} variant="outline" disabled={isLoading}>
				Clear OTP
			</Button>

			{isLoading && <Text className="text-center text-slate-600">Verifying...</Text>}
		</View>
	)
}
```

#### **Advanced Usage**

```tsx
// Custom length (4 digits)
<OtpInput
  length={4}
  onComplete={handleOtpComplete}
  className="mb-4"
/>

// Disabled state
<OtpInput
  onComplete={handleOtpComplete}
  disabled={true}
  className="mb-4"
/>

// Custom styling
<OtpInput
  onComplete={handleOtpComplete}
  className="w-full max-w-xs mx-auto"
/>

// With reset functionality
const otpInputRef = useRef<OtpInputRef>(null)

<OtpInput
  ref={otpInputRef}
  onComplete={handleOtpComplete}
  className="mb-4"
/>

<Button onPress={() => otpInputRef.current?.reset()}>
  Reset OTP
</Button>
```

### **Icon**

A high-performance Ionicons component with advanced color resolution and theme integration.

#### **Props**

```tsx
interface IconProps {
	name: IconName
	size?: number
	variant?: "default"
	color?: string
	lightColor?: string
	darkColor?: string
}
```

#### **Color Resolution Priority**

1. **Explicit color**: Highest priority, overrides all others
2. **Custom light/dark**: Automatic theme switching
3. **Theme variant**: Fallback to design system colors

#### **Performance Features**

- **React.memo**: Prevents unnecessary re-renders
- **useMemo**: Optimizes color resolution computation
- **Efficient theming**: Smart color scheme detection

#### **Usage**

```tsx
import { Icon } from '@/components/ui';

// Basic usage (automatic theming)
<Icon name="person" />

// With custom size
<Icon name="checkmark" size={32} />

// With explicit color
<Icon name="home" color="#10b981" />

// With custom light/dark colors
<Icon
  name="settings"
  lightColor="#1e293b"
  darkColor="#e2e8f0"
/>
```

### **Alert**

A flexible alert component with both inline and toast modes, featuring smooth animations and theme support.

#### **Props**

```tsx
interface AlertProps {
	variant?: "success" | "error" | "warning" | "info"
	mode?: "inline" | "toast"
	title?: string
	message: string
	showIcon?: boolean
	dismiss?: "manual" | "auto" | string | number
	className?: string
	// ... all View props (except style)
}
```

#### **Variants**

- **success**: Green styling for success messages
- **error**: Red styling for error messages
- **warning**: Yellow styling for warning messages
- **info**: Blue styling for informational messages

#### **Modes**

- **inline**: Static alerts that remain visible (not closable)
- **toast**: Animated alerts with close button and optional auto-dismiss

#### **Performance Features**

- **React.memo**: Prevents re-renders when props are stable
- **useMemo**: Optimizes class string computation
- **Smooth animations**: Uses react-native-reanimated for toast mode
- **Single toast system**: Simple global state management

#### **Usage**

```tsx
import { Alert, Toast } from "@/components/ui"

// Inline Alert (static, persistent)
<Alert
	variant="success"
	mode="inline"
	title="Success!"
	message="Your data has been saved successfully."
	showIcon={true}
	className="mb-4"
/>

// Toast Alert (animated, closable) - Recommended API
Alert.toast({
	variant: "error",
	title: "Connection Failed",
	message: "Unable to connect to the server. Please check your internet connection.",
	showIcon: true,
	dismiss: "5s", // Auto-dismiss after 5 seconds
})

// Persistent Toast (manual dismiss)
Alert.toast({
	variant: "warning",
	title: "Low Storage",
	message: "You're running low on storage space. Consider freeing up some space.",
	showIcon: true,
	dismiss: "manual", // Stays forever until manually closed
})

// Smart Auto-dismiss Toast (based on message length)
Alert.toast({
	message: "Simple toast with just a message and no icon.",
	dismiss: "auto", // Auto-dismiss based on character count
})

// Hide current toast
Alert.hide()

// Toast Container (add to root layout)
<Toast />
```

#### **Key Features**

- **Four variants**: success, error, warning, info
- **Two modes**: inline (persistent) and toast (with close button)
- **Smooth animations**: Slide-in/fade-in with react-native-reanimated
- **Optional icons**: showIcon={true} for default, showIcon={false} for none
- **Smart dismiss**: "auto" (message-based), "manual" (forever), "3s" (custom)
- **Dark mode support**: Automatic theme adaptation
- **Accessible close button**: 44px minimum touch target
- **Single toast system**: No stacking complexity
- **Route-aware cleanup**: Auto-dismiss on navigation (except manual)
- **Unicode-safe timing**: Proper character counting for Bangla/emoji
- **Simple API**: Minimal configuration required

### **Picker**

A high-performance, cross-platform picker component with custom animations, adaptive height, and theme support. Provides a consistent iOS-style appearance on both iOS and Android.

#### **Props**

```tsx
interface PickerProps extends Omit<TouchableOpacityProps, "style" | "onPress"> {
	/** Array of items to display in the picker */
	items: PickerItem[]
	/** Currently selected value */
	selectedValue?: string | number
	/** Callback when selection changes */
	onValueChange?: (value: string | number, index: number) => void
	/** Placeholder text when no item is selected */
	placeholder?: string
	/** Visual variant of the picker */
	variant?: PickerVariant
	/** Whether the picker is disabled */
	disabled?: boolean
	/** Custom className for styling */
	className?: string
	/** Title for the modal header */
	modalTitle?: string
	/** Horizontal alignment of list items */
	itemAlignment?: "left" | "center"
}

interface PickerItem {
	label: string
	value: string | number
	disabled?: boolean
}
```

#### **Ref Interface**

```tsx
interface PickerRef {
	/** Open the picker modal */
	open: () => void
	/** Close the picker modal */
	close: () => void
}
```

#### **Variants**

- **default**: Standard picker with neutral styling
- **error**: Red border for error states
- **success**: Green border for success states
- **warning**: Yellow border for warning states

#### **Performance Features**

- **React.memo**: Prevents re-renders when props are stable
- **useMemo**: Optimizes class string computation and selected item lookup
- **Custom animations**: Smooth slide-up with fade overlay using native Animated API
- **Adaptive height**: Dynamically calculates modal height based on item count
- **Imperative API**: Programmatic open/close via ref methods

#### **Key Features**

- **Cross-platform consistency**: Identical appearance on iOS and Android
- **Custom animations**: Smooth slide-up with natural easing (no bounce)
- **Adaptive sizing**: Modal height adjusts to content (max 50% screen height)
- **Safe area support**: Proper handling of device notches and home indicators
- **Accessibility**: Proper touch targets and disabled state handling
- **Theme integration**: Automatic light/dark mode support
- **Flexible alignment**: Left or center alignment for list items
- **Disabled items**: Support for individual disabled items in the list

#### **Usage**

```tsx
import { Picker, type PickerRef, type PickerItem } from "@/components/ui"
import { useRef, useState } from "react"

function PickerExample() {
	const [selectedValue, setSelectedValue] = useState<string | number>()
	const pickerRef = useRef<PickerRef>(null)

	const items: PickerItem[] = [
		{ label: "Apple", value: "apple" },
		{ label: "Banana", value: "banana" },
		{ label: "Cherry", value: "cherry" },
		{ label: "Date", value: "date" },
		{ label: "Elderberry", value: "elderberry" },
	]

	const handleValueChange = (value: string | number, index: number) => {
		setSelectedValue(value)
		console.log("Selected:", value, "at index:", index)
	}

	const openPicker = () => {
		pickerRef.current?.open()
	}

	return (
		<View className="p-4">
			<Picker
				ref={pickerRef}
				items={items}
				selectedValue={selectedValue}
				onValueChange={handleValueChange}
				placeholder="Choose a fruit"
				modalTitle="Select Your Fruit"
				itemAlignment="left"
				className="mb-4"
			/>

			<Button onPress={openPicker} variant="outline">
				Open Picker Programmatically
			</Button>
		</View>
	)
}
```

#### **Advanced Usage**

```tsx
// With different variants
<Picker
  items={items}
  selectedValue={selectedValue}
  onValueChange={handleValueChange}
  variant="error"
  placeholder="Select an option"
/>

// With center alignment
<Picker
  items={items}
  selectedValue={selectedValue}
  onValueChange={handleValueChange}
  itemAlignment="center"
  modalTitle="Choose Option"
/>

// With disabled items
const itemsWithDisabled = [
  { label: "Option 1", value: "1" },
  { label: "Option 2 (Disabled)", value: "2", disabled: true },
  { label: "Option 3", value: "3" },
]

<Picker
  items={itemsWithDisabled}
  selectedValue={selectedValue}
  onValueChange={handleValueChange}
/>

// Programmatic control
const pickerRef = useRef<PickerRef>(null)

// Open picker
pickerRef.current?.open()

// Close picker
pickerRef.current?.close()
```

### **Svg**

A custom SVG component for brand-specific icons with advanced error handling and theme support.

#### **Props**

```tsx
interface SvgProps {
	name: SvgName
	width?: number
	height?: number
	variant?: "default"
	color?: string
	lightColor?: string
	darkColor?: string
}
```

#### **Available Icons**

- **male**: Male gender icon
- **female**: Female gender icon
- **logo**: Brand logo

#### **Performance Features**

- **React.memo**: Prevents unnecessary re-renders
- **useMemo**: Optimizes color resolution
- **Registry lookup**: O(1) icon resolution
- **Error handling**: Graceful degradation on failures

#### **Usage**

```tsx
import { Svg } from '@/components/ui';

// Basic usage
<Svg name="male" />

// With custom dimensions
<Svg name="female" width={32} height={32} />

// With custom color
<Svg name="logo" color="#ec4899" />

// With custom light/dark colors
<Svg
  name="logo"
  lightColor="#1e293b"
  darkColor="#e2e8f0"
/>
```

## **Performance Best Practices**

### **Stable Props**

Use stable references to prevent unnecessary re-renders:

```tsx
// ✅ Good - stable function reference
const handlePress = useCallback(() => {
  // handle press logic
}, [])

<Button onPress={handlePress}>Click me</Button>

// ❌ Avoid - inline function creates new reference each render
<Button onPress={() => handlePress()}>Click me</Button>
```

### **Stable Children**

Use stable text references for optimal performance:

```tsx
// ✅ Good - stable text reference
const buttonTexts = {
  submit: "Submit",
  cancel: "Cancel",
}

<Button>{buttonTexts.submit}</Button>

// ❌ Avoid - string literal recreated each render
<Button>Submit</Button>
```

### **Efficient Styling**

Leverage the theme system for consistent styling:

```tsx
// ✅ Good - use theme variants
<Button variant="outline">Secondary Action</Button>

// ✅ Good - extend with custom classes
<Button variant="default" className="w-full mb-4">
  Full Width Button
</Button>
```

## **Testing Performance**

### **Component Re-render Detection**

Use React DevTools Profiler to monitor component performance:

1. **Open React DevTools**
2. **Go to Profiler tab**
3. **Record interactions**
4. **Analyze render counts**

### **Expected Behavior**

- **Static components**: Should render only once
- **Dynamic components**: Should re-render only when relevant props change
- **Theme switching**: Should not cause unnecessary re-renders

## **Technical Implementation**

### **Class Name Resolution**

Components use the `cn()` utility for optimal class handling:

```tsx
import { cn } from "@/utils/cn"

// Combines clsx and tailwind-merge
const allClasses = cn(baseClasses, variantClasses, customClasses)
```

### **Memoization Strategy**

```tsx
// Component-level memoization with named imports
export const Button = memo(forwardRef(...))

// Direct class resolution (no memoization needed for simple operations)
const allClasses = cn(baseClasses, variantClasses, customClasses)
```

### **Theme Integration**

```tsx
// Direct theme access for optimal performance
const allClasses = useMemo(
	() => cn(buttonBase.container, buttonVariants[variant].container, className),
	[variant, className],
)
```

## **Demo and Testing**

### **Consolidated Demo Page**

All UI components are demonstrated in a single, comprehensive demo page:

- **Location**: `src/app/(auth)/demo.tsx`
- **Components**: Text, Icon, Svg, Button, TextInput, OtpInput, Alert, Picker
- **Interactive**: Live examples with state management
- **Testing**: Real-world usage patterns and edge cases

### **OTP Input Demo**

The OTP input component includes a complete interactive demo:

- **Success simulation**: Enter "123456" for success state
- **Error simulation**: Any other code triggers error state
- **Reset functionality**: Clear button demonstrates ref usage
- **Loading states**: Shows disabled state during verification

### **Alert Component Demo**

The Alert component includes comprehensive examples:

- **Inline Alerts**: All 4 variants with/without icons and titles
- **Toast Alerts**: Interactive buttons to trigger different toast types
- **Auto-dismiss**: Examples with duration (5s) and persistent toasts
- **Simple Toast**: Minimal example with just a message
- **Close functionality**: Working close button for toast mode

### **Picker Component Demo**

The Picker component includes comprehensive examples:

- **Variant Controls**: Interactive buttons to test all picker variants (default, error, success, warning)
- **Item Alignment**: Demonstrates both left and center alignment options
- **Programmatic Control**: Button to open picker programmatically via ref
- **Real-time Updates**: Shows selected value and current variant state
- **Key Features**: Comprehensive list of picker capabilities and performance features

## **Additional Resources**

- **NativeWind v4**: [Documentation](https://www.nativewind.dev/)
- **memo**: [React Documentation](https://react.dev/reference/react/memo)
- **Performance Optimization**: [React Native Performance](https://reactnative.dev/docs/performance)

---

_This UI library is designed for high-performance applications with a focus on developer experience, optimal rendering performance, and clean, maintainable code. All components use modern React patterns with named imports for optimal bundle size._

```

```
