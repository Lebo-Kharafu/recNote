<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
                <ion-title>Schedule</ion-title>
				<ion-buttons slot="start">
                    <!-- NOTE: Back button only shows when there is routing history. Hance two solutions -->
					<!-- <ion-back-button :default-href="defaultBackPath"></ion-back-button> -->
					<ion-back-button defaultHref="/home"></ion-back-button>
				</ion-buttons>
			</ion-toolbar>
		</ion-header>

		<ion-content :fullscreen="true">
			<section id="container">
				<ion-card @click="navigate(`schedule`)">
					<ion-card-header>
						<!-- <ListPlus  :size="100" /> -->
						<CalendarPlus :size="100" />
						<ion-card-title>Schedule</ion-card-title>
					</ion-card-header>
				</ion-card>
			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
	import { IonContent, IonHeader, IonPage, IonToolbar,IonTitle } from "@ionic/vue";
	import {
		IonCard,
		IonCardHeader,
		IonCardTitle,
		IonBackButton,
		IonButtons,
	} from "@ionic/vue";
	import { CalendarPlus } from "lucide-vue-next";
	import { useRouter } from "vue-router";
    // import { useBackButton } from '@ionic/vue';
    // import { ref } from 'vue';
    
	const router = useRouter();

    /*const defaultBackPath = ref('/home');
    useBackButton(10, () => {
        // Custom logic for hardware back button press
        console.log('Hardware back button pressed!');
    });*/

	const navigate = (rout: string) => {
		console.log(`I was press by ${rout}`);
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

	#header-img {
		max-height: 150px;
	}

    ion-toolbar{
        text-align: center;
    }

	ion-card {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

</style>
