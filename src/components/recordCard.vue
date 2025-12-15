<template>
	<ion-card @click="handleClick" class="clickable-card">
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
				<ion-card-subtitle>{{ formattedDate }}</ion-card-subtitle>
			</ion-item>
			<ion-item>
				<ion-card-title>Duration:</ion-card-title>
				<ion-card-subtitle>{{ formattedDuration }}</ion-card-subtitle>
			</ion-item>
		</ion-card-content>
	</ion-card>
</template>

<script setup lang="ts">
	import { computed } from 'vue';
	import { IonCard, IonItem, IonCardTitle, IonCardSubtitle, IonImg, IonCardContent, IonCardHeader } from "@ionic/vue";
	import { useRouter } from 'vue-router';

	const router = useRouter();

	const props = defineProps({
		id: {
			type: Number,
			required: true,
		},
		title: {
			type: String,
			required: true,
		},
		date: {
			type: String,
			required: true,
		},
		duration: {
			type: Number,
			required: true,
		},
		imageSrc: {
			type: String,
			default: undefined,
		},
		imageAlt: {
			type: String,
			default: 'Image not available',
		}
	});

	const formattedDate = computed(() => {
		const d = new Date(props.date);
		return d.toLocaleDateString();
	});

	const formattedDuration = computed(() => {
		const totalSeconds = Math.floor(props.duration / 1000);
		const hours = Math.floor(totalSeconds / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;

		if (hours > 0) {
			return `${hours}h ${minutes}m ${seconds}s`;
		} else if (minutes > 0) {
			return `${minutes}m ${seconds}s`;
		} else {
			return `${seconds}s`;
		}
	});

	const handleClick = () => {
		router.push(`/player/${props.id}`);
	};
</script>

<style scoped>
	ion-card {
		display: flex;
		flex-direction: row;
	}

	.clickable-card {
		cursor: pointer;
		transition: transform 0.2s, box-shadow 0.2s;
	}

	.clickable-card:hover {
		transform: scale(1.02);
		box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
	}

	.clickable-card:active {
		transform: scale(0.98);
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