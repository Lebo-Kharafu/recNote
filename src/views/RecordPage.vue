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
				<ion-card @click="navigate(`record`)">
					<ion-card-header>
						<Mic :size="100" />
						<ion-card-title>Record</ion-card-title>
					</ion-card-header>
				</ion-card>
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
	import { Mic } from "lucide-vue-next";
	import { useRouter } from "vue-router";
	const router = useRouter();

	const navigate = (rout: string) => {
		router.push("/" + `${rout}`);
	};
</script>

<style scoped>
	#container {
		text-align: center;

		display: grid;
		grid-template-columns: repeat(2, 1fr);

		padding: min(5dvh, 4dvw);
	}

	#container strong {
		font-size: 20px;
		line-height: 26px;
	}

	#container p {
		font-size: 16px;
		line-height: 22px;

		color: #8c8c8c;

		margin: 0;
	}

	#container a {
		text-decoration: none;
	}

	ion-card {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}
    
    #header-img {
        max-height: 150px;
    }

	ion-toolbar {
		text-align: center;
	}

</style>
