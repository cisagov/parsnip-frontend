<template>
  <div class="protocol-builder">
    <div class="toolbar">
      <div class="block-types">
        <div 
          v-for="type in blockTypes" 
          :key="type.id"
          class="block-type"
          draggable="true"
          @dragstart="onDragStart($event, type)"
        >
          {{ type.name }}
        </div>
      </div>
    </div>
    <VueFlow
      v-model="elements"
      class="flow-canvas"
      :default-viewport="{ x: 0, y: 0, zoom: 1 }"
      @connect="onConnect"
      @drop="onDrop"
      @dragover.prevent
    >
      <template #node="nodeProps">
        <ProtocolBlock
          :type="nodeProps.type"
          :data="nodeProps.data"
          @update:data="updateNodeData(nodeProps.id, $event)"
        />
      </template>
    </VueFlow>
  </div>
</template>´

<script setup>
import { ref } from 'vue'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import ProtocolBlock from './ProtocolBlock.vue'

const blockTypes = [
  { id: 'header', name: 'Header Block', color: '#42b883' },
  { id: 'payload', name: 'Payload Block', color: '#35495e' },
  { id: 'field', name: 'Field Block', color: '#ff7e67' },
  { id: 'container', name: 'Container Block', color: '#4ec5d4' }
]

const elements = ref([])
const { addNodes, addEdges } = useVueFlow()

const onDragStart = (event, type) => {
  event.dataTransfer.setData('application/protocolblock', JSON.stringify(type))
}

const onDrop = (event) => {
  const type = JSON.parse(event.dataTransfer.getData('application/protocolblock'))
  const position = { x: event.clientX, y: event.clientY }
  
  addNodes({
    id: `${type.id}-${Date.now()}`,
    type: type.id,
    position,
    data: { label: type.name, fields: [] }
  })
}

const onConnect = (params) => {
  addEdges([{
    id: `e${params.source}-${params.target}`,
    source: params.source,
    target: params.target
  }])
}

const updateNodeData = (nodeId, newData) => {
  const node = elements.value.find(el => el.id === nodeId)
  if (node) {
    node.data = { ...node.data, ...newData }
  }
}
</script>

<style>
.protocol-builder {
  display: flex;
  height: 100vh;
}

.toolbar {
  width: 200px;
  padding: 20px;
  background: #f5f5f5;
}

.flow-canvas {
  flex: 1;
  background: #fff;
}

.block-type {
  padding: 10px;
  margin: 5px 0;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: move;
}
</style>