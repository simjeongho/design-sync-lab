// STAGE 2 ONLY — move to src/Button.stories.js (see README §Stage 2)
import Button from './Button.vue'

export default {
  title: 'Components/Button',
  component: Button
}

// The wrapper text below exists ONLY in this story, never in Button.vue.
// If "[STORY-ONLY-WRAPPER]" shows up on the Claude Design canvas, that proves
// preview composition is driven by the story source, not just the component.
export const Default = {
  render: () => ({
    components: { Button },
    template:
      '<div><span class="story-only">[STORY-ONLY-WRAPPER]</span> <Button label="Click me" /></div>'
  })
}

export const Secondary = {
  render: () => ({
    components: { Button },
    template: '<Button label="Secondary action" />'
  })
}
