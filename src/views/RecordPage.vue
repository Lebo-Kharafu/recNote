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
				<h1>Live Text</h1>
				<div id="live-text">
				<!-- <div id="live-text" style="background-color: brown;"> -->
					<p>
						{{ liveText }}
					</p>
				</div>
				<div id="controls">
				<!-- <div id="controls" style="background-color: blue;"> -->
					<h6>{{currentDate }}</h6>
					<div style="background-color: aqua;">

					</div>

					<div class="control-btn-group">

						<v-btn stacked variant="plain">
                            <Pause :size="20" />
                            <h3>pause</h3>
                        </v-btn>


						<v-btn stacked rounded variant="plain">
                            <Mic :size="50" />
                        </v-btn>

						<!-- <ion-button fill="outline">
							<Mic :size="50" />
						</ion-button> -->

						<v-btn stacked variant="plain">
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

	import { Mic,Play ,Pause ,Square  } from "lucide-vue-next";
	import { ref } from "vue";
	import { useRouter } from "vue-router";
	const router = useRouter();
	import { VBtn } from 'vuetify/components/VBtn';

	let liveText = ref(`Lorem ipsum dolor, sit amet consectetur adipisicing elit. Odit repellat at, reprehenderit, soluta, mollitia aperiam alias facilis voluptates laborum placeat omnis hic. Facere quibusdam dolores, voluptate quas ipsa ut aperiam?`);
	let currentDate = ref(new Date());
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

	h1{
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
	}
	
	
	#container #live-text,
	#container #controls {
		padding: min(3dvh,2dvw);
	}

	#container #controls {
		display: grid;
		grid-template-rows: auto 1fr 1fr;
		row-gap: min(5px,1dvh);
	}

	.control-btn-group{
		display: flex;
		flex-direction: row;
		justify-content: space-evenly;
	} 

</style>
