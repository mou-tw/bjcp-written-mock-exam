import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

// Aura's default colours for these buttons are below 4.5:1 on their background.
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
  },
})
