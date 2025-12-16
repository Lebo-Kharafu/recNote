<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonFooter,
  IonButtons, IonBackButton, IonButton,
  IonCard, IonCardContent,
  IonItem, IonLabel, IonInput, IonSelect, IonSelectOption,
  IonDatetime, IonModal,
  IonToggle, IonCheckbox, IonRange,
  IonRadioGroup, IonRadio, IonList,
  IonIcon
} from '@ionic/vue';
import { VBtn } from 'vuetify/components'; // Assuming Vuetify is set up
import { StepBack, StepForward } from 'lucide-vue-next';

// --- Types & Interfaces ---

interface FormState {
  title: string;
  suffix: 'numeric' | 'alpha' | 'roman';
  startDateTime: string; // ISO format
  knowDuration: boolean;
  duration: number; // minutes
  endTime: string; // ISO string for time calculation
  repeatEnabled: boolean;
  repeatCount: number; // 1-4
  intervalType: 'daily' | 'weekly';
  selectedDay: string; // 'monday', 'tuesday', etc.
  weeklyFrequency: 'uni' | 'bi' | 'tri' | 'quad';
}

interface Schedule {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  duration: number; // minutes
}

// --- State ---

const currentStep = ref(1);
const totalSteps = 4;

const formState = reactive<FormState>({
  title: '',
  suffix: 'numeric',
  startDateTime: new Date().toISOString(),
  knowDuration: true,
  duration: 45,
  endTime: '', // Will init empty
  repeatEnabled: false,
  repeatCount: 1,
  intervalType: 'daily',
  selectedDay: 'tuesday',
  weeklyFrequency: 'uni'
});

// Helper for modal control
const isStartDateModalOpen = ref(false);
const isEndTimeModalOpen = ref(false);

// --- Validation Logic ---

const isStep1Valid = computed(() => {
  return formState.title.trim().length > 0 && !!formState.suffix;
});

const calculatedDuration = computed(() => {
  if (formState.knowDuration) return formState.duration;
  
  if (!formState.startDateTime || !formState.endTime) return 0;

  const start = new Date(formState.startDateTime);
  // Construct end date based on start date + end time string
  const end = new Date(formState.startDateTime); 
  const timeDate = new Date(formState.endTime);
  end.setHours(timeDate.getHours(), timeDate.getMinutes());

  // If end is before start, assume next day
  if (end.getTime() < start.getTime()) {
    end.setDate(end.getDate() + 1);
  }

  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / 60000);
});

const isStep2Valid = computed(() => {
  const hasStart = !!formState.startDateTime;
  const validDuration = formState.knowDuration 
    ? formState.duration > 0 
    : calculatedDuration.value > 0;
  return hasStart && validDuration;
});

const isStep3Valid = computed(() => {
  if (!formState.repeatEnabled) return true;
  // If repeat is on, basic fields are initialized with defaults, so technically always valid
  // unless we added validation for "must select a day", but radios always have a value here.
  return true;
});

const isCurrentStepValid = computed(() => {
  switch (currentStep.value) {
    case 1: return isStep1Valid.value;
    case 2: return isStep2Valid.value;
    case 3: return isStep3Valid.value;
    case 4: return true;
    default: return false;
  }
});

// --- Business Logic: Generators ---

const getRoman = (num: number): string => {
  const lookup: Record<string, number> = {M:1000,CM:900,D:500,CD:400,C:100,XC:90,L:50,XL:40,X:10,IX:9,V:5,IV:4,I:1};
  let roman = '';
  for (const i in lookup ) {
    while ( num >= lookup[i] ) {
      roman += i;
      num -= lookup[i];
    }
  }
  return roman;
};

const getSuffix = (index: number): string => {
  if (formState.suffix === 'numeric') return `${index + 1}`;
  if (formState.suffix === 'alpha') return String.fromCharCode(65 + index); // A, B, C...
  if (formState.suffix === 'roman') return getRoman(index + 1);
  return '';
};

const generatedSchedules = computed<Schedule[]>(() => {
  const schedules: Schedule[] = [];
  const baseDate = new Date(formState.startDateTime);
  const dur = formState.knowDuration ? formState.duration : calculatedDuration.value;
  
  // 1. Determine number of iterations
  const iterations = formState.repeatEnabled ? formState.repeatCount : 1;

  for (let i = 0; i < iterations; i++) {
    let targetDate = new Date(baseDate);

    if (formState.repeatEnabled) {
      if (formState.intervalType === 'daily') {
        // Logic: Find next occurrence of selected weekday based on iteration
        // NOTE: If i=0 and start date IS the day, we keep it? 
        // Prompt implies: "Start Monday, repeat 3x on Wednesday -> generates schedules for next 3 Wednesdays"
        // This implies the schedule list purely follows the repeat logic.
        
        const daysMap: Record<string, number> = { 
          sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 
        };
        const targetDay = daysMap[formState.selectedDay.toLowerCase()];
        
        // Find the first occurrence of this day on or after start date
        let dayDiff = targetDay - baseDate.getDay();
        if (dayDiff < 0) dayDiff += 7; // Go to next week if day passed
        
        // Add calculated days + (weeks * 7)
        // If i=0, it's the first occurrence. If i=1, it's the next week's occurrence.
        targetDate.setDate(baseDate.getDate() + dayDiff + (i * 7));

      } else if (formState.intervalType === 'weekly') {
        // Multiplier logic
        let weekMultiplier = 1;
        if (formState.weeklyFrequency === 'bi') weekMultiplier = 2;
        if (formState.weeklyFrequency === 'tri') weekMultiplier = 3;
        if (formState.weeklyFrequency === 'quad') weekMultiplier = 4;
        
        targetDate.setDate(baseDate.getDate() + (i * 7 * weekMultiplier));
      }
    }

    // Format Data
    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const hours = String(targetDate.getHours()).padStart(2, '0');
    const minutes = String(targetDate.getMinutes()).padStart(2, '0');

    schedules.push({
      id: i,
      title: `${formState.title} ${getSuffix(i)}`,
      date: `${year}-${month}-${day}`,
      startTime: `${hours}:${minutes}`,
      duration: dur
    });
  }
  
  return schedules;
});

// --- Navigation ---

const nextStep = () => {
  if (currentStep.value < totalSteps && isCurrentStepValid.value) {
    currentStep.value++;
  } else if (currentStep.value === totalSteps) {
    confirmSchedule();
  }
};

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
};

const confirmSchedule = () => {
  console.log('--- Schedule Confirmed ---');
  console.log('Raw State:', formState);
  console.log('Generated Schedules:', generatedSchedules.value);
  // Navigate away or show toast here
};

// --- Formatters ---
const formatDatePretty = (iso: string) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { 
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' 
  });
};
</script>

<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Schedule - Step {{ currentStep }}/4</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding content-area">
      
      <div v-if="currentStep === 1" class="step-container">
        <ion-card>
          <ion-card-content>
            <h2>Basic Information</h2>
            
            <ion-item class="input-item">
              <ion-label position="stacked">Recording Title</ion-label>
              <ion-input 
                v-model="formState.title" 
                placeholder="Enter title"
              ></ion-input>
            </ion-item>

            <ion-item class="input-item">
              <ion-label position="stacked">Suffix Style</ion-label>
              <ion-select v-model="formState.suffix" interface="popover">
                <ion-select-option value="numeric">1, 2, 3... (Numeric)</ion-select-option>
                <ion-select-option value="alpha">A, B, C... (Alpha)</ion-select-option>
                <ion-select-option value="roman">I, II, III... (Roman)</ion-select-option>
              </ion-select>
            </ion-item>
          </ion-card-content>
        </ion-card>
      </div>

      <div v-if="currentStep === 2" class="step-container">
        <ion-card>
          <ion-card-content>
            <h2>Date & Time</h2>

            <ion-item button @click="isStartDateModalOpen = true">
              <ion-label>Start Date & Time</ion-label>
              <ion-note slot="end">{{ formatDatePretty(formState.startDateTime) }}</ion-note>
            </ion-item>
            
            <ion-modal :is-open="isStartDateModalOpen" @didDismiss="isStartDateModalOpen = false">
              <ion-content :force-overscroll="false">
                <ion-datetime 
                  v-model="formState.startDateTime"
                  presentation="date-time"
                  show-default-buttons
                  @ionChange="isStartDateModalOpen = false"
                ></ion-datetime>
              </ion-content>
            </ion-modal>

            <ion-item class="ion-margin-top">
              <ion-label>Know Duration</ion-label>
              <ion-toggle v-model="formState.knowDuration"></ion-toggle>
            </ion-item>

            <div v-if="formState.knowDuration" class="sub-section">
              <ion-item>
                <ion-label position="stacked">Duration (minutes)</ion-label>
                <ion-input type="number" v-model.number="formState.duration"></ion-input>
              </ion-item>
            </div>

            <div v-else class="sub-section">
              <ion-item button @click="isEndTimeModalOpen = true">
                <ion-label>End Time</ion-label>
                <ion-note slot="end">
                  {{ formState.endTime ? new Date(formState.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Select Time' }}
                </ion-note>
              </ion-item>
              
              <ion-modal :is-open="isEndTimeModalOpen" @didDismiss="isEndTimeModalOpen = false">
                <ion-content :force-overscroll="false">
                  <ion-datetime 
                    v-model="formState.endTime"
                    presentation="time"
                    show-default-buttons
                    @ionChange="isEndTimeModalOpen = false"
                  ></ion-datetime>
                </ion-content>
              </ion-modal>

              <ion-item lines="none">
                <ion-label color="medium">
                  Calculated Duration: {{ calculatedDuration }} minutes
                </ion-label>
              </ion-item>
            </div>

          </ion-card-content>
        </ion-card>
      </div>

      <div v-if="currentStep === 3" class="step-container">
        <ion-card>
          <ion-card-content>
            <h2>Repeat Settings (Optional)</h2>

            <ion-item lines="none">
              <ion-checkbox v-model="formState.repeatEnabled">Repeat this recording</ion-checkbox>
            </ion-item>

            <div v-if="formState.repeatEnabled" class="sub-section animate-fade">
              
              <ion-item lines="none">
                <ion-label>Repeat Count: {{ formState.repeatCount }}</ion-label>
              </ion-item>
              <ion-range 
                v-model="formState.repeatCount" 
                :min="1" :max="4" :step="1" :snaps="true" :ticks="true"
              ></ion-range>

              <ion-item-divider>Repeat Interval</ion-item-divider>
              <ion-radio-group v-model="formState.intervalType">
                <ion-item>
                  <ion-label>Daily (Specific Day)</ion-label>
                  <ion-radio slot="start" value="daily"></ion-radio>
                </ion-item>
                <ion-item>
                  <ion-label>Weekly (Frequency)</ion-label>
                  <ion-radio slot="start" value="weekly"></ion-radio>
                </ion-item>
              </ion-radio-group>

              <div v-if="formState.intervalType === 'daily'" class="nested-options">
                <ion-label class="sub-label">Which day of the week?</ion-label>
                <ion-radio-group v-model="formState.selectedDay">
                  <ion-item v-for="day in ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']" :key="day">
                    <ion-label>{{ day }}</ion-label>
                    <ion-radio slot="start" :value="day.toLowerCase()"></ion-radio>
                  </ion-item>
                </ion-radio-group>
              </div>

              <div v-if="formState.intervalType === 'weekly'" class="nested-options">
                <ion-label class="sub-label">Frequency</ion-label>
                <ion-radio-group v-model="formState.weeklyFrequency">
                  <ion-item>
                    <ion-label>Uni-weekly (Every week)</ion-label>
                    <ion-radio slot="start" value="uni"></ion-radio>
                  </ion-item>
                  <ion-item>
                    <ion-label>Bi-weekly (Every 2 wks)</ion-label>
                    <ion-radio slot="start" value="bi"></ion-radio>
                  </ion-item>
                  <ion-item>
                    <ion-label>Tri-weekly (Every 3 wks)</ion-label>
                    <ion-radio slot="start" value="tri"></ion-radio>
                  </ion-item>
                  <ion-item>
                    <ion-label>Quad-weekly (Every 4 wks)</ion-label>
                    <ion-radio slot="start" value="quad"></ion-radio>
                  </ion-item>
                </ion-radio-group>
              </div>

            </div>
          </ion-card-content>
        </ion-card>
      </div>

      <div v-if="currentStep === 4" class="step-container">
        <ion-card>
          <ion-card-content>
            <h2>Confirm Schedule</h2>
            
            <div class="summary-box">
              <p><strong>Title:</strong> {{ formState.title }}</p>
              <p><strong>Start:</strong> {{ formatDatePretty(formState.startDateTime) }}</p>
              <p><strong>Duration:</strong> {{ formState.knowDuration ? formState.duration : calculatedDuration }} minutes</p>
              <p><strong>Repeat:</strong> 
                <span v-if="formState.repeatEnabled">
                  {{ formState.repeatCount }}x, 
                  {{ formState.intervalType === 'daily' ? formState.selectedDay : formState.weeklyFrequency + '-weekly' }}
                </span>
                <span v-else>None</span>
              </p>
            </div>

            <h3>Scheduled Recordings ({{ generatedSchedules.length }})</h3>
            <ion-list>
              <ion-item v-for="item in generatedSchedules" :key="item.id">
                <ion-label>
                  <h2>{{ item.title }}</h2>
                  <p>{{ item.date }} @ {{ item.startTime }}</p>
                  <p><small>Duration: {{ item.duration }} min</small></p>
                </ion-label>
              </ion-item>
            </ion-list>

          </ion-card-content>
        </ion-card>
      </div>

    </ion-content>

    <ion-footer class="wizard-footer">
      <ion-toolbar>
        <div class="footer-buttons">
          <v-btn 
            :disabled="currentStep === 1"
            @click="prevStep"
            color="grey-lighten-2"
            class="nav-btn"
            variant="flat"
          >
            <StepBack :size="20" class="mr-2"/>
            Prev
          </v-btn>

          <v-btn 
            :disabled="!isCurrentStepValid"
            @click="nextStep"
            color="primary"
            class="nav-btn"
            variant="flat"
          >
            {{ currentStep === 4 ? 'Confirm' : 'Next' }}
            <component :is="currentStep === 4 ? 'span' : StepForward" :size="20" class="ml-2">
               {{ currentStep === 4 ? '✓' : '' }}
            </component>
          </v-btn>
        </div>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<style scoped>
/* Responsive Padding */
.content-area {
  --padding-top: min(2dvh, 20px);
  --padding-bottom: min(2dvh, 20px);
  --padding-start: min(2dvw, 20px);
  --padding-end: min(2dvw, 20px);
}

.step-container {
  max-width: 600px;
  margin: 0 auto;
}

h2 {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--ion-color-medium-tint);
  padding-bottom: 0.5rem;
}

.input-item {
  margin-bottom: 1rem;
}

.sub-section {
  background-color: var(--ion-color-light);
  padding: 10px;
  border-radius: 8px;
  margin-top: 10px;
  border: 1px solid var(--ion-color-medium-tint);
}

.nested-options {
  margin-left: 10px;
  border-left: 2px solid var(--ion-color-primary);
  padding-left: 10px;
  margin-top: 10px;
}

.sub-label {
  font-weight: 600;
  margin-bottom: 5px;
  display: block;
}

.summary-box {
  background: var(--ion-color-light);
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
}

.summary-box p {
  margin: 0.5rem 0;
  font-size: 0.95rem;
}

/* Footer Styling */
.wizard-footer {
  border-top: 1px solid var(--ion-color-medium-tint);
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  padding: 10px 16px;
  max-width: 600px;
  margin: 0 auto;
}

.nav-btn {
  width: 45%;
  text-transform: none; 
  font-weight: bold;
}

/* Small Screen Media Query */
@media (max-width: 325px) {
  h2 { font-size: 1rem; }
  p, ion-label, ion-input { font-size: 0.85rem; }
  .nav-btn { font-size: 0.8rem; }
  :deep(svg) { width: 16px; height: 16px; }
}

/* Animation helpers */
.animate-fade {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

.mr-2 { margin-right: 8px; }
.ml-2 { margin-left: 8px; }
</style>