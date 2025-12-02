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

						<v-btn stacked variant="plain" @click="pause()" :disabled="!recordingInProgress">
							<Pause :size="20" />
							<h3>pause</h3>
						</v-btn>


						<v-btn stacked rounded variant="plain" @click="record()" :disabled="recordingInProgress">
							<Mic :size="50" />
						</v-btn>

						<v-btn stacked variant="plain" @click="stop()" :disabled="!recordingInProgress">
							<Square :size="20" />
							<h3>stop</h3>
						</v-btn>

					</div>

				</div>
			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">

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

	import { VoiceRecorder, RecordingData } from 'capacitor-voice-recorder';

	import { Recording } from "@/interfaces/recording";
	import { useRouter } from "vue-router";
	import { onUnmounted, ref } from "vue";

	let recordingData = ref<RecordingData | null>(null);

	let recordingInProgress = ref<boolean>(false);
	let recordingComplete = ref<boolean>(false);
	let recordingPaused = ref<boolean>(false);

	// Replace: let currentDate = ref(new Date());
	// With these duration variables:
	let recordingDuration = ref<number>(0); // in milliseconds
	let durationDisplay = ref<string>("00:00:00"); let durationInterval = ref<ReturnType<typeof setInterval> | null>(null);
	let recordingStartTime = ref<number>(0);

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

	const pause = async () => {
		console.log("This is the pause Button.")

		if (!recordingInProgress.value) {
			console.log("Not recording, can't pause.");
			return;
		}

		// We'll implement the actual pause recording in Step 7
		// For now, just update the UI state
		recordingPaused.value = !recordingPaused.value;

		if (recordingPaused.value) {
			liveText.value = "Recording paused...";
		} else {
			liveText.value = "Recording resumed...";
		}
	};


	const stop = async () => {
		console.log("This is the stop Button.")

		// Only stop if we're actually recording
		if (!recordingInProgress.value) {
			console.log("Not recording, can't stop.");
			return;
		}

		try {
			console.log("Stopping recording...");

			// 1. Stop the recording and get the data
			const data: RecordingData = await VoiceRecorder.stopRecording();

			// 2. Save the recording data
			recordingData.value = data;

			// 3. Update state
			recordingComplete.value = true;
			recordingPaused.value = false;
			recordingInProgress.value = false;

			// 4. Stop the timer
			stopDurationTimer();

			// 5. Use the actual duration from recording data
			const finalDuration = data.value.msDuration;
			recordingDuration.value = finalDuration;
			durationDisplay.value = formatDuration(finalDuration);

			// 6. Show success message
			liveText.value = "Recording saved!";

			// 7. Log the data
			console.log("Recording stopped. Data received:");
			console.log("- MIME Type:", data.value.mimeType);
			console.log("- Duration:", finalDuration, "ms");

		} catch (error) {
			console.error("Error stopping recording:", error);
			liveText.value = "Error stopping recording.";

			// Reset state even if there's an error
			recordingInProgress.value = false;
			recordingComplete.value = true;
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
	const record = async () => {
		console.log("This is the record Button.")

		// Don't start if already recording
		if (recordingInProgress.value) {
			return;
		}

		// Reset states
		recordingComplete.value = false;
		recordingDuration.value = 0;
		durationDisplay.value = "00:00:00";
		try {
			// 1. Request permission
			console.log("Requesting microphone permission...");
			const permission = await VoiceRecorder.requestAudioRecordingPermission();
			console.log("Permission result:", permission);

			if (!permission.value) {
				liveText.value = "Permission denied. Can't record.";
				return;
			}

			// 2. Update state
			recordingPaused.value = false;
			recordingInProgress.value = true;
			recordingComplete.value = false;

			// 3. Start timer
			recordingStartTime.value = Date.now();
			startDurationTimer();

			// 4. Start actual recording
			console.log("Starting recording...");
			await VoiceRecorder.startRecording();
			liveText.value = "Recording started! Speak now...";

		} catch (error) {
			console.error("Error starting recording:", error);
			liveText.value = "Error starting recording.";
			recordingInProgress.value = false;
			stopDurationTimer(); // Clean up timer if error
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
				const elapsed = Date.now() - recordingStartTime.value;
				recordingDuration.value = elapsed;
				durationDisplay.value = formatDuration(elapsed);
			}
		}, 1000);
	};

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
