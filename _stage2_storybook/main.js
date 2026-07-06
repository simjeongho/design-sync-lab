// STAGE 2 ONLY — move this folder to .storybook/ at repo root (see README §Stage 2)
/** @type { import('@storybook/vue3-vite').StorybookConfig } */
const config = {
  stories: ['../src/**/*.stories.@(js|ts)'],
  framework: {
    name: '@storybook/vue3-vite',
    options: {}
  }
}
export default config
