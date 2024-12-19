<template>
  <div 
    class="protocol-block"
    :class="type"
    @click="isEditing = true"
  >
    <div v-if="!isEditing" class="block-content">
      <h3>{{ data.label }}</h3>
      <div v-for="field in data.fields" :key="field.name" class="field">
        {{ field.name }}: {{ field.type }}
      </div>
    </div>
    <div v-else class="block-editor">
      <input 
        v-model="editedData.label" 
        class="block-name"
        @blur="saveChanges"
      >
      <div class="fields-editor">
        <div v-for="(field, index) in editedData.fields" :key="index" class="field-editor">
          <input v-model="field.name" placeholder="Field name">
          <select v-model="field.type">
            <option value="uint8">uint8</option>
            <option value="uint16">uint16</option>
            <option value="uint32">uint32</option>
            <option value="string">string</option>
            <option value="buffer">buffer</option>
          </select>
          <button @click="removeField(index)">×</button>
        </div>
        <button @click="addField" class="add-field">+ Add Field</button>
      </div>
      <button @click="saveChanges" class="save">Save</button>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  type: String,
  data: Object
})

const emit = defineEmits(['update:data'])

const isEditing = ref(false)
const editedData = ref({ ...props.data })

const addField = () => {
  editedData.value.fields.push({ name: '', type: 'uint8' })
}

const removeField = (index) => {
  editedData.value.fields.splice(index, 1)
}

const saveChanges = () => {
  emit('update:data', { ...editedData.value })
  isEditing.value = false
}
</script>

<style scoped>
.protocol-block {
  padding: 15px;
  border-radius: 8px;
  min-width: 150px;
  background: white;
  border: 2px solid;
}

.protocol-block.header { border-color: #42b883; }
.protocol-block.payload { border-color: #35495e; }
.protocol-block.field { border-color: #ff7e67; }
.protocol-block.container { border-color: #4ec5d4; }

.block-content {
  min-height: 50px;
}

.field {
  padding: 5px;
  margin: 2px 0;
  background: #f5f5f5;
  border-radius: 4px;
}

.block-editor input,
.block-editor select {
  margin: 5px 0;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.add-field {
  width: 100%;
  padding: 5px;
  margin-top: 10px;
  background: #42b883;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.save {
  margin-top: 10px;
  padding: 5px 15px;
  background: #35495e;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>