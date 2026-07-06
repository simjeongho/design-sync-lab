<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Type here' }
})
defineEmits(['update:modelValue'])
</script>

<template>
  <input
    class="mds-input"
    :placeholder="placeholder"
    :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)"
  />
</template>

<style scoped>
.mds-input {
  font-family: system-ui, -apple-system, sans-serif;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
}
.mds-input:focus {
  border-color: #2563eb;
}
</style>
