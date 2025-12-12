<template>
  <ion-modal :is-open="isOpen" @didDismiss="handleClose">
    <ion-header>
      <ion-toolbar>
        <ion-title>Save Recording</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="handleClose">Cancel</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding">
      <!-- Title Input -->
      <ion-item>
        <ion-label position="stacked">Title *</ion-label>
        <ion-input
          v-model="title"
          placeholder="Enter recording title"
          @keyup.enter="handleSave"
        ></ion-input>
      </ion-item>
      
      <!-- Duration Display -->
      <ion-item>
        <ion-label>Duration</ion-label>
        <ion-note slot="end">{{ formattedDuration }}</ion-note>
      </ion-item>
      
      <!-- Cover Image Upload -->
      <ion-item>
        <ion-label position="stacked">Cover Image (Optional)</ion-label>
        <input
          type="file"
          accept="image/*"
          @change="handleImageSelect"
          ref="fileInput"
          style="display: none"
        />
        <ion-button @click="triggerFileInput" size="small">
          Choose Image
        </ion-button>
      </ion-item>
      
      <!-- Image Preview -->
      <div v-if="coverPreview" class="image-preview">
        <ion-img :src="coverPreview" alt="Cover preview"></ion-img>
        <ion-button
          fill="clear"
          color="danger"
          size="small"
          @click="removeCover"
        >
          Remove
        </ion-button>
      </div>
      
      <!-- Notes (Optional) -->
      <ion-item>
        <ion-label position="stacked">Notes (Optional)</ion-label>
        <ion-textarea
          v-model="notes"
          placeholder="Add notes about this recording..."
          :rows="3"
        ></ion-textarea>
      </ion-item>
      
      <!-- Save Button -->
      <ion-button
        expand="block"
        @click="handleSave"
        :disabled="!title.trim() || isSaving"
      >
        <ion-spinner v-if="isSaving" name="crescent"></ion-spinner>
        <span v-else>Save Recording</span>
      </ion-button>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonNote,
  IonImg,
  IonSpinner
} from '@ionic/vue';

interface Props {
  isOpen: boolean;
  audioBlob: Blob | null;
  duration: number; // in seconds
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  save: [data: {
    title: string;
    audioBlob: Blob;
    coverImage: Blob | null;
    duration: number;
    notes: string;
  }];
}>();

// Form data
const title = ref('');
const notes = ref('');
const coverImage = ref<Blob | null>(null);
const coverPreview = ref<string | null>(null);
const isSaving = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

// Format duration (seconds to MM:SS)
const formattedDuration = computed(() => {
  const minutes = Math.floor(props.duration / 60);
  const seconds = props.duration % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Trigger file input click
const triggerFileInput = () => {
  fileInput.value?.click();
};

// Handle image selection
const handleImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (file) {
    coverImage.value = file;
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      coverPreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }
};

// Remove cover image
const removeCover = () => {
  coverImage.value = null;
  coverPreview.value = null;
  if (fileInput.value) {
    fileInput.value.value = '';
  }
};

// Handle save
const handleSave = async () => {
  if (!title.value.trim() || !props.audioBlob) return;
  
  isSaving.value = true;
  
  try {
    emit('save', {
      title: title.value.trim(),
      audioBlob: props.audioBlob,
      coverImage: coverImage.value,
      duration: props.duration,
      notes: notes.value.trim()
    });
    
    // Reset form
    title.value = '';
    notes.value = '';
    removeCover();
    
  } catch (error) {
    console.error('Failed to save:', error);
    alert('Failed to save recording');
  } finally {
    isSaving.value = false;
  }
};

// Handle close
const handleClose = () => {
  emit('close');
};
</script>

<style scoped>
.image-preview {
  margin: 1rem 0;
  text-align: center;
}

.image-preview ion-img {
  max-width: 200px;
  max-height: 200px;
  margin: 0 auto;
  border-radius: 8px;
  border: 2px solid var(--ion-color-medium);
}

ion-button[disabled] {
  opacity: 0.5;
}
</style>