<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-buttons slot="start">
					<ion-back-button defaultHref="/home"></ion-back-button>
				</ion-buttons>
				<ion-title>Library</ion-title>
				<ion-buttons slot="end">
					<!-- <ion-button ><TextSearch /></ion-button> -->
					<!-- <ion-searchbar search-icon="../../public/icons/text-search.svg" :animated="true" show-clear-button="never"></ion-searchbar> -->
					<ion-searchbar :animated="true" show-clear-button="never"></ion-searchbar>
				</ion-buttons>

			</ion-toolbar>
		</ion-header>

		<ion-content :fullscreen="true">
			<section id="container">
				<recordCard v-for="recording in recordings" :id="recording.id"
					:key="recording.id" :title="recording.title"
					:date="recording.date" :duration="recording.duration"
					:image-src="recording.cover ? getCoverUrl(recording.cover) : undefined"
					image-alt="Recording cover" />
			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
	import { Recording } from "@/interfaces/recording";
	import recordCard from "../components/recordCard.vue";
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
		IonButton,
		IonSearchbar,
		IonButtons,
	} from "@ionic/vue";
	import { TextSearch, FileSearchCorner } from "lucide-vue-next";
	import { useRouter } from "vue-router";
	import { onMounted, ref } from "vue";
	import { useDatabase } from "@/database/useDatabase";
	const router = useRouter();

	const { getAllRecords, isReady, initWorker } = useDatabase();
	const recordings = ref<Recording[]>([]);

	const navigate = (rout: string) => {
		router.push("/" + `${rout}`);
	};

	const getCoverUrl = (cover: string | Uint8Array | Buffer | Blob): string | undefined => {
		if (!cover) return undefined;

		if (cover instanceof Uint8Array && cover.length > 0) {
			const blob = new Blob([cover.buffer as ArrayBuffer], { type: 'image/jpeg' });
			return URL.createObjectURL(blob);
		}

		if (cover instanceof Blob) {
			return URL.createObjectURL(cover);
		}

		if (typeof cover === 'string' && cover.length > 0) {
			return cover;
		}

		return undefined;
	};

	onMounted(async () => {
		//@ts-ignore
		recordings.value = await getAllRecords();
	});
</script>

<style scoped>
	#container {
		text-align: center;
		display: flex;
		flex-direction: column;
		padding: min(1dvh, 1dvw);
	}

	ion-toolbar {
		text-align: center;
	}
</style>
