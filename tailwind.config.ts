import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
  		fontFamily: {
  			// Site UI is one family: SF Pro on Apple devices, Inter everywhere else.
  			// display / tech / body / mono / sans / serif all resolve to it on purpose.
  			// Only `code` stays a true monospace. See docs/TYPOGRAPHY.md.
  			display: [
  				'SF Pro Display',
  				'SF Pro Text',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Inter',
  				'Helvetica Neue',
  				'Helvetica',
  				'Arial',
  				'sans-serif'
  			],
  			tech: [
  				'SF Pro Display',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Inter',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			],
  			body: [
  				'SF Pro Text',
  				'SF Pro Display',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Inter',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			],
  			mono: [
  				'SF Pro Text',
  				'SF Pro Display',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Inter',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			],
  			code: [
  				'Space Mono',
  				'ui-monospace',
  				'SFMono-Regular',
  				'Menlo',
  				'Monaco',
  				'Consolas',
  				'Liberation Mono',
  				'Courier New',
  				'monospace'
  			],
  			sans: [
  				'SF Pro Text',
  				'SF Pro Display',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Inter',
  				'Helvetica Neue',
  				'Helvetica',
  				'Arial',
  				'sans-serif'
  			],
  			serif: [
  				'SF Pro Display',
  				'-apple-system',
  				'BlinkMacSystemFont',
  				'Inter',
  				'Helvetica Neue',
  				'Arial',
  				'sans-serif'
  			]
  		},
  		colors: {
  			// The Astrael brand tokens (defined in src/styles/astrael.css). Use these
  			// instead of hex values: text-al-accent, border-al-line, bg-al-card/60 ...
  			al: {
  				ink: 'color-mix(in srgb, var(--al-ink) calc(<alpha-value> * 100%), transparent)',
  				paper: 'color-mix(in srgb, var(--al-paper) calc(<alpha-value> * 100%), transparent)',
  				card: 'color-mix(in srgb, var(--al-card) calc(<alpha-value> * 100%), transparent)',
  				muted: 'color-mix(in srgb, var(--al-muted) calc(<alpha-value> * 100%), transparent)',
  				line: 'color-mix(in srgb, var(--al-line) calc(<alpha-value> * 100%), transparent)',
  				gold: 'color-mix(in srgb, var(--al-gold) calc(<alpha-value> * 100%), transparent)',
  				accent: 'color-mix(in srgb, var(--al-accent) calc(<alpha-value> * 100%), transparent)',
  				'accent-ink': 'color-mix(in srgb, var(--al-accent-ink) calc(<alpha-value> * 100%), transparent)',
  				star: 'color-mix(in srgb, var(--al-star) calc(<alpha-value> * 100%), transparent)',
  				night: 'color-mix(in srgb, var(--al-night) calc(<alpha-value> * 100%), transparent)'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			DEFAULT: 'var(--al-r, 4px)',
  			sm: 'var(--al-r, 4px)',
  			md: 'var(--al-r, 4px)',
  			lg: 'var(--al-r, 4px)',
  			xl: 'var(--al-r, 4px)',
  			'2xl': 'var(--al-r, 4px)',
  			'3xl': 'var(--al-r, 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'fade-in': {
  				'0%': {
  					opacity: '0',
  					transform: 'translateY(10px)'
  				},
  				'100%': {
  					opacity: '1',
  					transform: 'translateY(0)'
  				}
  			},
  			'scale-in': {
  				'0%': {
  					transform: 'scale(0.95)',
  					opacity: '0'
  				},
  				'100%': {
  					transform: 'scale(1)',
  					opacity: '1'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'fade-in': 'fade-in 0.5s ease-out forwards',
  			'scale-in': 'scale-in 0.3s ease-out'
  		},
  		boxShadow: {
  			'2xs': 'var(--shadow-2xs)',
  			xs: 'var(--shadow-xs)',
  			sm: 'var(--shadow-sm)',
  			md: 'var(--shadow-md)',
  			lg: 'var(--shadow-lg)',
  			xl: 'var(--shadow-xl)',
  			'2xl': 'var(--shadow-2xl)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
