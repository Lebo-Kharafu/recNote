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

			<SaveRecordingModal 
				:is-open="showSaveModal" 
				:audio-blob="recordedAudioBlob"
				:duration="recordedDurationSeconds" 
				@close="showSaveModal = false" 
				@save="saveToDatabase" 
			/>

		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
	import lamejs from 'lamejs';
	import { Filesystem, Directory } from '@capacitor/filesystem';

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
	import SaveRecordingModal  from "@/components/SaveRecordingModal.vue";

	import { VoiceRecorder, RecordingData } from 'capacitor-voice-recorder';

	import { Recording } from "@/interfaces/recording";
	import { useRouter } from "vue-router";
	import { onMounted,onUnmounted, ref } from "vue";

	import { useDatabase } from '@/database/useDatabase';
	const { addRecord } = useDatabase();

	let recordingData = ref<RecordingData | null>(null);

	const showSaveModal = ref(false);
	const recordedAudioBlob = ref<Blob | null>(null);
	const recordedDurationSeconds = ref(0);

	let recordingInProgress = ref<boolean>(false);
	let recordingComplete = ref<boolean>(false);
	let recordingPaused = ref<boolean>(false);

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

	const blobToUint8Array = (blob: Blob): Promise<Uint8Array> => {
  return blob.arrayBuffer().then(buffer => new Uint8Array(buffer));
};

const ensureRecordingsFolder = async () => {
  try {
    await Filesystem.mkdir({
      path: 'Recordings',
      directory: Directory.Documents,   // safe place on iOS & Android
      recursive: true,
    });
  } catch (e) {
    // folder probably already exists → ignore error
  }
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
		console.log("Stop button clicked.");

		if (!recordingInProgress.value) {
			console.log("Not recording, can't stop.");
			return;
		}

		try {
			console.log("Stopping recording...");

			if (recordingPaused.value) {
				// If paused, resume first then stop
				console.log("Resuming from paused state before stopping...");
				await VoiceRecorder.resumeRecording();

				// Add the final pause time
				const finalPauseDuration = Date.now() - pauseStartTime.value;
				totalPausedTime.value += finalPauseDuration;

				// Small delay to ensure resume is processed
				await new Promise(resolve => setTimeout(resolve, 100));
			}

			// Stop recording
			const data: RecordingData = await VoiceRecorder.stopRecording();

			const base64String = data.value.recordDataBase64!;
			const binaryString = atob(base64String);

			const bytes = new Uint8Array(binaryString.length);
			for (let i = 0; i < binaryString.length; i++) {
				bytes[i] = binaryString.charCodeAt(i);
			}

			const audioFile = new Blob([bytes], { type: data.value.mimeType });

			console.log("We now have a real audio file!", "audioFile = ", { audioFile });

			// Update state
			recordingData.value = data;
			console.log(recordingData.value);
			recordingComplete.value = true;
			recordingPaused.value = false;
			recordingInProgress.value = false;

			// Stop timer
			stopDurationTimer();

			// Update duration
			const finalDuration = data.value.msDuration;
			recordingDuration.value = finalDuration;
			durationDisplay.value = formatDuration(finalDuration);

			recordedAudioBlob.value = audioFile;
			recordedDurationSeconds.value = Math.round(data.value.msDuration / 1000);

			showSaveModal.value = true;

			// Show success
			liveText.value = "Recording saved!";

			console.log("Recording stopped. Duration:", finalDuration, "ms");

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
				liveText.value = "Error resuming recording.";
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
			liveText.value = "Error starting recording.";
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

	const saveToDatabase = async (saveInfo: {
  title: string;
  audioBlob: Blob;
  coverImage: Blob | null;
  duration: number;
  notes: string;
}) => {
		console.log("User wants to save:", saveInfo.title);

		const audioBytes = await blobToUint8Array(saveInfo.audioBlob);
		const coverBytes = saveInfo.coverImage ? await blobToUint8Array(saveInfo.coverImage) : null;

		await addRecord({
			title: saveInfo.title,
			path: saveInfo.title + ".mp3",
			duration: saveInfo.duration,
			cover: coverBytes,
			audio: audioBytes,
			notes: saveInfo.notes || "",
			liveTranscription: "",
			postTranscription: "",
			date: new Date().toISOString(),
		});

		alert("Saved to database!");
		showSaveModal.value = false;
	};

	onMounted(async () => {
  await ensureRecordingsFolder();
});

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