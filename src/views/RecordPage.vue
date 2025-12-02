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
					<h6>{{ currentDate }}</h6>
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

	import { Mic, Play, Pause, Square } from "lucide-vue-next";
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
	import { ref } from "vue";

	let recordingData = ref<RecordingData | null>(null);

	let recordingInProgress = ref<boolean>(false);
	let recordingComplete = ref<boolean>(false);
	let recordingPaused = ref<boolean>(false);
	let currentDate = ref(new Date());
	const router = useRouter();
	let liveText = ref(``);

	let recordData: Recording;

	const pause = () => {
		if (recordingInProgress.value) {
			return;
		}
		console.log("This is the pause Button.")
		recordingInProgress.value = false;
		recordingPaused.value = true;

	};

	// NEW: Auto-play function (temporary for testing)
const autoPlayRecording = (data: RecordingData) => {
	try {
		console.log("Auto-playing recording for testing...");
		
		// Create a data URL from the base64 audio data
		const base64Data = data.value.recordDataBase64;
		const mimeType = data.value.mimeType;
		const dataUrl = `data:${mimeType};base64,${base64Data}`;
		
		// Create audio element
		const audio = new Audio(dataUrl);
		
		// Play the audio
		audio.play();
		
		// Update UI to show playing
		liveText.value = "Playing back your recording...";

		let isPlaying = ref<boolean>(false);
		
		// When audio finishes, update text
		isPlaying.value = true;
		audio.onended = () => {
			isPlaying.value = false;
			liveText.value = "Recording test complete! You can record again.";
			console.log("Auto-playback finished.");
		};
		
		// Handle errors
		audio.onerror = (error) => {
			console.error("Error playing audio:", error);
			liveText.value = "Error playing back recording. Check console.";
		};
		
	} catch (error) {
		console.error("Error in auto-play:", error);
		liveText.value = "Auto-play failed. Recording saved though.";
	}
};


	// UPDATED: Replace the stop() function with this one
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

			// 4. Show success message
			liveText.value = "Recording saved successfully!";

			// 5. AUTO-PLAY FOR TESTING
		// Wait a moment, then auto-play
		setTimeout(() => {
			autoPlayRecording(data);
		}, 500); // Small delay to show the message first

			// 5. Log the data for now (we'll use it later)
			console.log("Recording stopped. Data received:");
			console.log("- MIME Type:", data.value.mimeType);
			console.log("- Duration:", data.value.msDuration, "ms");
			console.log("- Data length:", data.value.recordDataBase64?.length, "characters");

		} catch (error) {
			console.error("Error stopping recording:", error);
			liveText.value = "Error stopping recording.";

			// Reset state even if there's an error
			recordingInProgress.value = false;
			recordingComplete.value = true;
		}
	};

	// UPDATED: record() function with actual recording
	const record = async () => {
		console.log("This is the record Button.")

		// Don't start if already recording
		if (recordingInProgress.value) {
			return;
		}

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

			// 3. Start actual recording
			console.log("Starting recording...");
			await VoiceRecorder.startRecording();
			liveText.value = "Recording started! Speak now...";

		} catch (error) {
			console.error("Error starting recording:", error);
			liveText.value = "Error starting recording.";
			recordingInProgress.value = false;
		}
	};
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

	
/* Add this to your existing styles */
#live-text p.playing {
	color: #9c27b0; /* Purple */
	font-weight: 500;
	animation: pulse 1s infinite;
}

@keyframes pulse {
	0% { opacity: 1; }
	50% { opacity: 0.7; }
	100% { opacity: 1; }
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
