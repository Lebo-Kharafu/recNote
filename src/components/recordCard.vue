<template>
	<ion-card>
		<!-- Conditional rendering for the image if imageSrc is provided -->
		<ion-card-header v-if="imageSrc" class="card-header">
			<ion-img :src="imageSrc" :alt="imageAlt"></ion-img>
		</ion-card-header>

		<ion-card-content class="card-content">
			<ion-item>
				<ion-card-title>Title:</ion-card-title>
				<ion-card-subtitle>{{ title }}</ion-card-subtitle>
			</ion-item>
			<ion-item>
				<ion-card-title>Date:</ion-card-title>
				<ion-card-subtitle>{{ date }}</ion-card-subtitle>
			</ion-item>
			<ion-item>
				<ion-card-title>Duration:</ion-card-title>
				<ion-card-subtitle>{{ duration }}</ion-card-subtitle>
			</ion-item>
		</ion-card-content>
	</ion-card>
</template>

<script setup lang="ts">
	import { useRouter } from "vue-router";
	import { IonCard, IonItem, IonCardTitle, IonCardSubtitle, IonImg } from "@ionic/vue";
	
	// Define props including imageSrc and imageAlt
	const props = defineProps({
		title: {
			type: String,
			required: true,
		},
		description: {
			type: String,
			default: '',
		},
		date: {
			type: String,
			default: '2025-00-00',
		},
		duration: {
			type: String,
			default: '1hr-60min',
		},
		imageSrc: {
			type: String,
			default: '',
		},
		imageAlt: {
			type: String,
			default: 'Image not available',
		}
	});

	const router = useRouter();
	const navigate = (rout: string) => {
		router.push("/" + `${rout}`);
	};
</script>

<style scoped>
	ion-card {
		display: flex;
		flex-direction: row;
	}

	.card-header {
		flex: 1;
        text-align: center;
	}

	.card-header ion-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.card-content {
		flex: 2;
		display: flex;
		flex-direction: column;
		justify-content: space-evenly;
	}

	ion-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	ion-card-title {
		flex: 1;
		text-align: start;
	}

	ion-card-subtitle {
		flex: 1;
		text-align: end;
	}
</style>
