<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-buttons slot="start">
					<ion-back-button defaultHref="/library"></ion-back-button>
				</ion-buttons>
				<ion-title>{{ recording?.title || 'Loading...' }}</ion-title>
			</ion-toolbar>
		</ion-header>

		<ion-content :fullscreen="true">
			<section id="container" v-if="recording">
				<div id="controls">
					<h6>{{ formattedDate }}</h6>
					<div style="background-color: black;">

					</div>

					<div class="control-btn-group">
						<v-btn stacked variant="plain" @click="pauseAudio" :disabled="!isPlaying">
							<Pause :size="20" />
							<h3>pause</h3>
						</v-btn>

						<v-btn stacked variant="plain" @click="playAudio" :disabled="isPlaying && !isPaused">
							<Play :size="50" />
						</v-btn>

						<v-btn stacked variant="plain" @click="stopAudio" :disabled="!isPlaying && !isPaused">
							<Square :size="20" />
							<h3>stop</h3>
						</v-btn>
					</div>

				</div>
				<div id="live-text">
					<ion-segment>
						<ion-segment-button value="first" content-id="first">
							<ion-label>Live</ion-label>
						</ion-segment-button>
						<ion-segment-button value="second" content-id="second">
							<ion-label>Post</ion-label>
						</ion-segment-button>
						<ion-segment-button value="third" content-id="third">
							<ion-label>Notes</ion-label>
						</ion-segment-button>
					</ion-segment>
					<ion-segment-view>
						<ion-segment-content id="first">
							<p>
								{{ recording.liveTranscription || 'No live transcription' }}
							</p>
						</ion-segment-content>
						<ion-segment-content id="second">
							<p>
								{{ recording.postTranscription || 'No post transcription' }}
							</p>
						</ion-segment-content>
						<ion-segment-content id="third">
							<p>
								{{ recording.notes || 'No notes' }}
							</p>
						</ion-segment-content>
					</ion-segment-view>
				</div>

			</section>
			<div v-else>
				<p>Loading recording...</p>
			</div>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">

	import { IonLabel, IonSegment, IonSegmentButton, IonSegmentContent, IonSegmentView } from '@ionic/vue';
	import { loadAudioForPlayback } from '@/utils/audioPlayer';
	import {
		IonContent,
		IonHeader,
		IonPage,
		IonToolbar,
		IonTitle,
	} from "@ionic/vue";
	import {
		IonCard,
		IonCardHeader,
		IonCardTitle,
		IonBackButton,
		IonButtons,
		IonMenu,
		IonMenuButton,
	} from "@ionic/vue";

	import { Mic, Play, Pause, Square } from "lucide-vue-next";
	import { computed, onMounted, ref } from "vue";
	import { useRouter, useRoute } from "vue-router";
	import { VBtn } from 'vuetify/components/VBtn';
	import { useDatabase } from '@/database/useDatabase';
	import { Recording } from '@/interfaces/recording';

	const router = useRouter();
	const route = useRoute();
	const { getRecord } = useDatabase();

	const recording = ref<Recording | null>(null);

	const audioUrl = ref<string>('');
	const audio = ref<HTMLAudioElement | null>(null);
	const isPlaying = ref<boolean>(false);
	const isPaused = ref<boolean>(false);

	const formattedDate = computed(() => {
		if (!recording.value) return '';
		const d = new Date(recording.value.date);
		return d.toLocaleDateString();
	});

	const playAudio = () => {
		if (!audio.value) return;

		audio.value.play();
		isPlaying.value = true;
		isPaused.value = false;
		console.log('Playing audio');
	};

	const pauseAudio = () => {
		if (!audio.value) return;

		audio.value.pause();
		isPlaying.value = false;
		isPaused.value = true;
		console.log('Paused audio');
	};

	const stopAudio = () => {
		if (!audio.value) return;

		audio.value.pause();
		audio.value.currentTime = 0;
		isPlaying.value = false;
		isPaused.value = false;
		console.log('Stopped audio');
	};

	onMounted(async () => {
		const id = Number(route.params.id);
		if (!id) {
			console.error('No recording ID provided');
			router.push('/library');
			return;
		}

		try {
			recording.value = await getRecord(id);
			if (!recording.value) {
				console.error('Recording not found');
				router.push('/library');
				return;
			}

			// Ensure audio is Uint8Array
			let audioData: Uint8Array;
			if (recording.value.audio instanceof Uint8Array) {
				audioData = recording.value.audio;
			} else {
				console.error('Audio data is not Uint8Array');
				router.push('/library');
				return;
			}

			// Load audio for playback 
			audioUrl.value = await loadAudioForPlayback(
				recording.value.path,
				audioData
			);

			// Create audio element
			audio.value = new Audio(audioUrl.value);

		} catch (error) {
			console.error('Failed to load recording:', error);
			router.push('/library');
		}
	});

	const navigate = (rout: string) => {
		router.push("/" + `${rout}`);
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
		grid-template-rows: 1fr 1.5fr;

		height: 100%;
		width: auto;
	}


	#container #live-text {
		max-width: 100dvw;
		display: grid;
		grid-template-rows: auto 1fr;
	}

	#container #controls {
		display: grid;
		grid-template-rows: auto 1fr 1fr;
		row-gap: min(5px, 1dvh);

		padding: min(3dvh, 2dvw);
		max-width: 100dvw;
	}

	.control-btn-group {
		display: flex;
		flex-direction: row;
		justify-content: space-evenly;
	}

	ion-segment-content {
		display: flex;
		align-items: center;
		justify-content: center;
		text-wrap: balance;

	}

	ion-segment-view {
		max-height: 100%;
	}

	ion-segment-content:nth-of-type(1) {
		background: lightpink;

	}

	ion-segment-content:nth-of-type(2) {
		background: lightblue;
		;
	}

	ion-segment-content:nth-of-type(3) {
		background: lightgreen;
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