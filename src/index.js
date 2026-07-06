import Button from './Button.vue'
import Input from './Input.vue'
import TextArea from './TextArea.vue'

// Named exports (tree-shakeable)
export { Button, Input, TextArea }

// Vue plugin install (app.use(MiniVueDS))
export default {
  install(app) {
    app.component('MdsButton', Button)
    app.component('MdsInput', Input)
    app.component('MdsTextArea', TextArea)
  }
}
