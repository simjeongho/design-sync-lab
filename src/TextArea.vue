<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Type here' },
  rows: { type: Number, default: 4 }
})
defineEmits(['update:modelValue'])
</script>

<template>
  <textarea
    class="mds-textarea"
    :placeholder="placeholder"
    :rows="rows"
    :value="modelValue"
    @input="$emit('update:modelValue', $event.target.value)"
  ></textarea>
</template>

<style scoped>
.mds-textarea {
  font-family: system-ui, -apple-system, sans-serif;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  resize: vertical;
}
.mds-textarea:focus {
  border-color: #2563eb;
}
</style>
