<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-buttons slot="start">
					<ion-back-button defaultHref="/home"></ion-back-button>
				</ion-buttons>
				<ion-title>Record</ion-title>
			</ion-toolbar>
		</ion-header>

		<ion-content :fullscreen="true">
			<section id="container">
				<div>
					<h1>Live Text</h1>
				</div>
				<div id="live-text">
					<p :class="{
						'recording': recordingInProgress,
						'success': recordingComplete && !recordingInProgress
					}">
						{{ liveText }}
					</p>
				</div>
				<div id="controls">
					<h6 v-if="recordingInProgress">{{ durationDisplay }}</h6>
					<h6 v-else-if="recordingComplete">Duration: {{ durationDisplay }}</h6>
					<h6 v-else>Ready to record</h6>
					<div style="background-color: black;">

					</div>

					<div class="control-btn-group">

						<v-btn stacked variant="plain" @click="pause()"
							:disabled="!recordingInProgress || recordingPaused">
							<Pause :size="20" />
							<h3>pause</h3>
						</v-btn>


						<v-btn stacked rounded variant="plain" @click="record()"
							:disabled="recordingInProgress && !recordingPaused">
							<Mic :size="50" />
						</v-btn>

						<v-btn stacked variant="plain" @click="stop()" :disabled="!recordingInProgress">
							<Square :size="20" />
							<h3>stop</h3>
						</v-btn>

					</div>

				</div>
			</section>

			<ion-modal :is-open="showSaveModal" @didDismiss="showSaveModal = false">
				<ion-header>
					<ion-toolbar>
						<ion-title>Save Recording</ion-title>
						<ion-buttons slot="end">
							<ion-button @click="showSaveModal = false">Close</ion-button>
						</ion-buttons>
					</ion-toolbar>
				</ion-header>
				<ion-content class="ion-padding">
					<ion-item>
						<ion-label position="stacked">Title <span style="color: red;">*</span></ion-label>
						<ion-input v-model="saveTitle" placeholder="Enter a title for this recording"
							@ionInput="sanitizeTitle" clear-input>
						</ion-input>
					</ion-item>

					<!-- Optional: show duration for context -->
					<div class="ion-padding-top ion-text-center">
						<p>Duration: {{ durationDisplay }}</p>
					</div>

					<div class="ion-padding-top" style="display: flex; gap: 10px; justify-content: center;">
						<ion-button fill="outline" @click="cancelSave()">Cancel</ion-button>
						<ion-button :disabled="!saveTitle.trim()" @click="confirmSave()">Confirm</ion-button>
					</div>
				</ion-content>
			</ion-modal>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
	import { useDatabase } from '@/database/useDatabase';
	import { saveMp3ToAndroid } from '@/utils/nativeFileStorage';
	import { convertToMp3 } from '@/utils/audioConverter';
	import { saveMp3ToOPFS } from '@/utils/fileStorage';
	import { usePlatform } from '@/database/usePlatform';

	import { Mic, Pause, Square } from "lucide-vue-next";
	import { VBtn } from 'vuetify/components/VBtn';
	import {
		IonContent,
		IonHeader,
		IonPage,
		IonToolbar,
		IonTitle,
		IonBackButton,
		IonButtons,
	} from "@ionic/vue";

	import {
		IonModal,
		IonButton,
		IonItem,
		IonLabel,
		IonInput,
	} from '@ionic/vue';

	import { VoiceRecorder, RecordingData } from 'capacitor-voice-recorder';

	import { Recording } from "@/interfaces/recording";
	import { useRouter } from "vue-router";
	import { onUnmounted, ref } from "vue";
	const { isWeb, isAndroid } = usePlatform();
	const { addRecord } = useDatabase();

	let recordingData = ref<RecordingData | null>(null);

	let recordingInProgress = ref<boolean>(false);
	let recordingComplete = ref<boolean>(false);
	let recordingPaused = ref<boolean>(false);

	const showSaveModal = ref(false);          // Controls modal visibility
	const pendingMp3Bytes = ref<Uint8Array | null>(null);  // Holds MP3 until confirmed
	const pendingDuration = ref<number>(0);    // Holds duration until confirmed
	const saveTitle = ref<string>('');         // User-entered title

	// Replace: let currentDate = ref(new Date());
	// With these duration variables:
	let recordingDuration = ref<number>(0); // in milliseconds
	let durationDisplay = ref<string>("00:00:00"); let durationInterval = ref<ReturnType<typeof setInterval> | null>(null);
	let recordingStartTime = ref<number>(0);
	let totalPausedTime = ref<number>(0);
	let pauseStartTime = ref<number>(0);


	const router = useRouter();
	let liveText = ref(``);

	let recordData: Recording;

	// Format milliseconds to HH:MM:SS
	const formatDuration = (ms: number): string => {
		const totalSeconds = Math.floor(ms / 1000);
		const hours = Math.floor(totalSeconds / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;

		return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
	};

	const sanitizeTitle = (event: any) => {
		const input = event.target.value;
		// Remove all non-alphanumeric characters (keep letters, numbers, spaces)
		const sanitized = input.replace(/[^a-zA-Z0-9\s]/g, '');
		saveTitle.value = sanitized;
		event.target.value = sanitized;
	};

	// Pause function - ONLY pauses (doesn't resume)
	const pause = async () => {
		console.log("Pause button clicked.");

		if (!recordingInProgress.value || recordingPaused.value) {
			console.log("Not recording or already paused.");
			return;
		}

		try {
			console.log("Pausing recording...");

			// Pause the recording
			await VoiceRecorder.pauseRecording();

			// Record when we paused
			pauseStartTime.value = Date.now();

			// Update state
			recordingPaused.value = true;

			// Update UI
			liveText.value = "Recording paused. Click mic to resume.";

			console.log("Recording paused successfully.");

		} catch (error) {
			console.error("Error pausing recording:", error);
			liveText.value = "Error pausing recording.";
		}
	};

	// Stop recording
	const stop = async () => {

		if (!recordingInProgress.value) {
			console.warn("Not recording, can't stop.");
			return;
		}

		try {
			if (recordingPaused.value) {
				await VoiceRecorder.resumeRecording();

				const finalPauseDuration = Date.now() - pauseStartTime.value;
				totalPausedTime.value += finalPauseDuration;

				await new Promise(resolve => setTimeout(resolve, 100));
			}

			// Stop recording
			const data: RecordingData = await VoiceRecorder.stopRecording();

			recordingData.value = data;


			// Convert to MP3
			console.log('Converting to MP3...');
			//TODO FIX THE "TRUST ME BRO"
			const mp3Bytes = await convertToMp3(
				data.value.recordDataBase64!,
				data.value.mimeType
			);

			recordingComplete.value = true;
			recordingPaused.value = false;
			recordingInProgress.value = false;

			stopDurationTimer();

			const finalDuration = data.value.msDuration;
			recordingDuration.value = finalDuration;
			durationDisplay.value = formatDuration(finalDuration);

			pendingMp3Bytes.value = mp3Bytes;
			pendingDuration.value = finalDuration;
			showSaveModal.value = true;

			liveText.value = "Recording saved!";

		} catch (error) {
			console.error("Error stopping recording:", error);
			liveText.value = "Error stopping recording.";
			recordingInProgress.value = false;
			recordingComplete.value = true;
			recordingPaused.value = false;
			stopDurationTimer();
		}
	};

	// Helper function to stop the duration timer
	const stopDurationTimer = () => {
		if (durationInterval.value) {
			clearInterval(durationInterval.value);
			durationInterval.value = null;
		}
	};

	// Mic function - Starts new recording OR Resumes from pause
	const record = async () => {
		console.log("Mic button clicked.");

		// If recording is paused, RESUME it
		if (recordingInProgress.value && recordingPaused.value) {
			console.log("Resuming from pause...");

			try {
				// Calculate how long we were paused
				const pausedDuration = Date.now() - pauseStartTime.value;
				totalPausedTime.value += pausedDuration;

				// Resume recording
				await VoiceRecorder.resumeRecording();

				// Update state
				recordingPaused.value = false;

				// Update UI
				liveText.value = "Recording resumed...";

				console.log("Recording resumed successfully. Paused for:", pausedDuration, "ms");

			} catch (error) {
				console.error("Error resuming recording:", error);
				liveText.value = "Error resuming recording." +error;
			}

			return;
		}

		// Don't start if already recording (and not paused)
		if (recordingInProgress.value && !recordingPaused.value) {
			return;
		}

		// Otherwise, start a NEW recording
		try {
			// Reset states
			recordingComplete.value = false;
			recordingDuration.value = 0;
			durationDisplay.value = "00:00:00";
			totalPausedTime.value = 0;
			pauseStartTime.value = 0;
			recordingPaused.value = false;

			// Request permission
			console.log("Requesting microphone permission...");
			const permission = await VoiceRecorder.requestAudioRecordingPermission();

			if (!permission.value) {
				liveText.value = "Permission denied. Can't record.";
				return;
			}

			// Update state
			recordingInProgress.value = true;

			// Start timer
			recordingStartTime.value = Date.now();
			startDurationTimer();

			// Start recording
			console.log("Starting new recording...");
			await VoiceRecorder.startRecording();
			liveText.value = "Recording started! Speak now...";

		} catch (error) {
			console.error("Error starting recording:", error);
			liveText.value = "Error starting recording. " + error;
			recordingInProgress.value = false;
			stopDurationTimer();
		}
	};

	// Start the duration timer
	const startDurationTimer = () => {
		// Clear any existing interval
		if (durationInterval.value) {
			clearInterval(durationInterval.value);
		}

		// Update every second
		durationInterval.value = setInterval(() => {
			if (recordingInProgress.value && !recordingPaused.value) {
				const elapsed = Date.now() - recordingStartTime.value - totalPausedTime.value;
				recordingDuration.value = elapsed;
				durationDisplay.value = formatDuration(elapsed);
			}
		}, 1000);
	};

	const cancelSave = () => {
		// Discard the recording
		pendingMp3Bytes.value = null;
		pendingDuration.value = 0;
		saveTitle.value = '';
		showSaveModal.value = false;
	};

	const confirmSave = async () => {
		if (!saveTitle.value.trim()) {
			// Should not reach here because button is disabled, but safety
			return;
		}

		if (!pendingMp3Bytes.value) {
			console.error('No audio data to save');
			liveText.value = 'No audio data to save';
			return;
		}

		const filename = saveTitle.value.trim().replace(/\s+/g, '_');
		const timestamp = new Date().toISOString();
		let filePath = '';

		// Save to file system based on platform
		if (isWeb()) {
			filePath = await saveMp3ToOPFS(pendingMp3Bytes.value, filename);
			console.log('Saved to OPFS:', filePath);
		} else if (isAndroid()) {
			filePath = await saveMp3ToAndroid(pendingMp3Bytes.value, filename);
			console.log('Saved to Android:', filePath);
		} else {
			console.log('iOS file storage: To be added');
		}

		const recordToSave: Omit<Recording, 'id'> = {
			title: saveTitle.value.trim(),
			path: filePath,
			cover: new Uint8Array(),
			audio: pendingMp3Bytes.value,
			date: timestamp,
			duration: pendingDuration.value,
			liveTranscription: '',
			postTranscription: '',
			notes: ''
		};

		try {
			//TODO FIX TYPE
			const savedRecord: any = await addRecord(recordToSave);
			console.log('Saved to database with ID:', savedRecord.id);
			// Optional: show toast or navigate
		} catch (err) {
			console.error('Failed to save recording:', err);
			liveText.value = 'Failed to save recording:' +err;
			// Optional: show error toast
		}

		// Reset everything
		pendingMp3Bytes.value = null;
		pendingDuration.value = 0;
		saveTitle.value = '';
		showSaveModal.value = false;
	};

	// Clean up
	onUnmounted(() => {
		if (durationInterval.value) {
			clearInterval(durationInterval.value);
		}
	});
</script>

<style scoped>

	ion-toolbar {
		text-align: center;
	}

	#container p {
		text-wrap: balance;
		font-size: min(150%, 1.2rem);
	}

	h1 {
		margin: 0;
		padding: 0;
	}

	h3 {
		margin: 0;
		padding: 0;
		font-size: min(70%, 1rem);
	}

	/* Optional: Add a pulsing effect when recording */
	#controls h6:has(+ .recording-active) {
		color: #3880ff;
		animation: pulse 1s infinite;
	}

	/*
#controls h6 {
	font-size: 1.1rem;
	font-weight: 600;
	min-height: 1.5rem; // Prevent layout shift 
	margin: 10px 0;
}*/

	#container {
		text-align: center;

		display: grid;
		grid-template-rows: auto 1fr 1fr;

		height: 100%;
		width: auto;
	}


	#container #live-text,
	#container #controls {
		padding: min(3dvh, 2dvw);
		max-width: 100dvw;
	}

	#container #controls {
		display: grid;
		grid-template-rows: auto 1fr 1fr;
		row-gap: min(5px, 1dvh);
	}

	.control-btn-group {
		display: flex;
		flex-direction: row;
		justify-content: space-evenly;
	}

	#live-text p.recording {
		color: #3880ff;
		/* Ionic primary color */
		font-weight: 500;
	}

	/* Recording state - blue text */
	#live-text p.recording {
		color: #3880ff;
		/* Ionic primary blue */
		font-weight: 500;
	}


	/* Success state - green text */
	#live-text p.success {
		color: #2dd36f;
		/* Ionic success green */
		font-weight: 500;
	}

	/* Disabled button styling */
	.v-btn[disabled] {
		opacity: 0.5;
		cursor: not-allowed;
	}

	@media screen and (max-width: 325px) {
		#container {
			text-align: center;

			display: grid;
			grid-template-rows: auto 1fr 1fr;

			height: 100%;
			max-width: 100dvw;

			overflow: hidden;
		}

		#container p {
			font-size: min(100%, 1rem);
		}

		#container h6 {
			text-wrap: balance;
			font-size: min(65%, 1rem);
		}

		#container #live-text,
		#container #controls {
			padding: 1px;
			max-width: 100dvw;

		}

		#container #controls {
			display: grid;
			grid-template-rows: auto 1fr 1fr;
			width: 100dvw;
			row-gap: 1px;
		}

		.v-btn--stacked {
			min-width: auto !important;
		}

	}

</style>
