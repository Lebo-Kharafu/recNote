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
					<p>
						{{ liveText }}
					</p>
				</div>
				<div id="controls">
					<h6>{{ currentDate }}</h6>
					<div style="background-color: black;">

					</div>

					<div class="control-btn-group">

						<v-btn stacked variant="plain" @click="pause()">
							<Pause :size="20" />
							<h3>pause</h3>
						</v-btn>


						<v-btn stacked rounded variant="plain" @click="record()">
							<Mic :size="50" />
						</v-btn>

						<v-btn stacked variant="plain" @click="stop()">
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

	import { VoiceRecorder } from 'capacitor-voice-recorder';

	import { Recording } from "@/interfaces/recording";
	import { useRouter } from "vue-router";
	import { ref } from "vue";

	let recordingInProgress = ref<boolean>(false);
	let recordingComplete = ref<boolean>(false);
	let recordingPaused = ref<boolean>(false);
	let currentDate = ref(new Date());
	const router = useRouter();
	let liveText = ref(``);

	let recordData: Recording;

	const pause = () => {
		console.log("This is the pause Button.")
		recordingInProgress.value = false;
		recordingPaused.value = true;

	};
	const stop = () => {
		console.log("This is the stop Button.")
		recordingComplete.value = true;
		recordingPaused.value = true;
		recordingInProgress.value = false;
	};
	const record = async () => {
		console.log("This is the record Button.")
		if (!recordingInProgress.value) {
			recordingPaused.value = false;
			recordingInProgress.value = true;

			// NEW: Request permission
			try {
				console.log("Requesting microphone permission.");
				const permission = await VoiceRecorder.requestAudioRecordingPermission();
				console.log("Permission result:", permission);

				if (permission.value) {
					liveText.value = "Permission granted! Ready to record.";
				} else {
					liveText.value = "Permission denied. Can't record.";
					recordingInProgress.value = false;
				}
			} catch (error) {
				console.error("Error getting permission:", error);
				liveText.value = "Error getting permission.";
				recordingInProgress.value = false;
			}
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
