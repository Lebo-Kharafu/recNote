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
				<recordCard
					title="Event Title"
					date="2025-01-01"
					duration="2hrs-120min"
					imageSrc="https://docs-demo.ionic.io/assets/madison.jpg"
					imageAlt="A descriptive text for the image"
				/>
				<recordCard
					title="Event Title"
					date="2025-01-01"
					duration="2hrs-120min"
					imageSrc="https://example.com/path-to-image.jpg"
					imageAlt="A descriptive text for the image"
				/>
				<recordCard
					title="Event Title"
					date="2025-01-01"
					duration="2hrs-120min"
				/>
			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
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
		IonSearchbar ,
		IonButtons,
	} from "@ionic/vue";
	import { TextSearch,FileSearchCorner  } from "lucide-vue-next";
	import { useRouter } from "vue-router";
	const router = useRouter();

	const navigate = (rout: string) => {
		router.push("/" + `${rout}`);
	};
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
