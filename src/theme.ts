import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

// Aura's default colours for these are below 4.5:1 on their background.
export const theme = definePreset(Aura, {
  components: {
    button: {
      colorScheme: {
        light: {
          root: {
            primary: {
              background: '{primary.700}',
              borderColor: '{primary.700}',
              hoverBackground: '{primary.800}',
              hoverBorderColor: '{primary.800}',
              activeBackground: '{primary.900}',
              activeBorderColor: '{primary.900}',
            },
          },
          outlined: {
            secondary: { color: '{surface.700}', borderColor: '{surface.500}' },
          },
        },
      },
    },
    message: {
      colorScheme: {
        light: {
          info: { color: '{blue.800}' },
          success: { color: '{green.800}' },
        },
      },
    },
    tabs: {
      tab: {
        color: '{surface.600}',
        activeColor: '{primary.700}',
      },
      activeBar: { background: '{primary.700}' },
    },
  },
})
