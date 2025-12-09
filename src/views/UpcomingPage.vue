<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-buttons slot="start">
					<ion-back-button defaultHref="/home"></ion-back-button>
				</ion-buttons>
				<ion-title>Upcoming</ion-title>
			</ion-toolbar>
		</ion-header>

		<ion-content :fullscreen="true">
			<section id="container">
				<scheduleCard
					title="Event Title"
					date="2025-01-01"
					duration="2hrs-120min"
				/>
				<scheduleCard
					title="Event Title"
					date="2025-01-01"
					duration="2hrs-120min"
				/>
				<scheduleCard
					title="Event Title"
					date="2025-01-01"
					duration="2hrs-120min"
				/>
			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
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
	} from "@ionic/vue";
	import scheduleCard from "../components/scheduleCard.vue";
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
