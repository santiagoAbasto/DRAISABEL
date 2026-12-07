import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  // Solo el panel admin pone la clase dark en <html> (AdminLayout).
  darkMode: 'class',
  content: [
    './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
    './storage/framework/views/*.php',
    './resources/views/**/*.blade.php',
    './resources/js/**/*.js',
    './resources/js/**/*.jsx',
    './resources/js/**/*.vue',
  ],
  theme: {
    extend: {
      fontFamily: {
        // Interfaz: humanista moderna
        sans: ['"Instrument Sans"', ...defaultTheme.fontFamily.sans],
        // Titulares editoriales en serif
        display: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
      },
      // Colores como canales RGB en variables CSS (app.css): el panel cambia de tema
      // redefiniéndolas en html.dark, sin tocar cada pantalla.
      colors: Object.fromEntries(
        ['ivory', 'porcelain', 'champagne', 'nude', 'blush', 'cocoa', 'espresso', 'sage', 'gold', 'mist', 'ink', 'ink-soft', 'ink-muted', 'danger']
          .map((c) => [c, `rgb(var(--c-${c}) / <alpha-value>)`]),
      ),
      borderRadius: {
        sm: '12px',
        md: '18px',
        lg: '28px',
        xl: '36px',
        full: '999px',
      },
      // Porcelana: contacto + ambiente + brillo superior (valores por tema en app.css).
      boxShadow: {
        soft: 'var(--sh-soft)',
        card: 'var(--sh-card)',
        lift: 'var(--sh-lift)',
        well: 'var(--sh-well)',
        glow: 'var(--sh-glow)',
      },
      maxWidth: {
        prose: '68ch',
      },
      transitionTimingFunction: {
        'out-quart': 'cubic-bezier(0.22, 1, 0.36, 1)',
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      letterSpacing: {
        label: '0.18em',
      },
    },
  },
  plugins: [forms],
};
