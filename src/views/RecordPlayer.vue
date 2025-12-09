<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-buttons slot="start">
					<ion-back-button defaultHref="/library"></ion-back-button>
				</ion-buttons>
				<ion-title>{{title}}</ion-title>

				<!-- <ion-buttons slot="end">
					<ion-menu-button></ion-menu-button>
				</ion-buttons> -->
			</ion-toolbar>
		</ion-header>

		 
		

		<ion-content :fullscreen="true">
			<section id="container">
				<div id="controls">
					<h6>{{currentDate }}</h6>
					<div style="background-color: black;">

					</div>

					<div class="control-btn-group">

						<v-btn stacked variant="plain">
                            <Pause :size="20" />
                            <h3>pause</h3>
                        </v-btn>

						<v-btn stacked variant="plain">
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
							{{ liveText }}
							</p>
						</ion-segment-content>
						<ion-segment-content id="second">
							<p>
							{{ liveText }}
							</p>
						</ion-segment-content>
						<ion-segment-content id="third">
							<p>
							{{ liveText }}
							</p>
						</ion-segment-content>
					</ion-segment-view>
				</div>

			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">

  import { IonLabel, IonSegment, IonSegmentButton, IonSegmentContent, IonSegmentView } from '@ionic/vue';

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
	
	import { Mic,Play ,Pause ,Square  } from "lucide-vue-next";
	import { ref } from "vue";
	import { useRouter } from "vue-router";
	const router = useRouter();
	import { VBtn } from 'vuetify/components/VBtn';

	let title = ref("Title")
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
		row-gap: min(5px,1dvh);

		padding: min(3dvh,2dvw);
		max-width: 100dvw;
	}

	.control-btn-group{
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

		.v-btn--stacked{
			min-width: auto !important;
		}

	}

</style>
