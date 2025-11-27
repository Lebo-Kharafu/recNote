<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
                <ion-title>Schedule</ion-title>
				<ion-buttons slot="start">
                    <!-- NOTE: Back button only shows when there is routing history. Hance two solutions -->
					<ion-back-button :default-href="defaultBackPath"></ion-back-button>
				</ion-buttons>
			</ion-toolbar>
		</ion-header>

		<ion-content :fullscreen="true">
			<section id="container">
				<!-- <div id="form-section"> -->
				<div id="form-section" style="background-color: blue;">

				</div>
				<!-- <div id="controls"> -->
				<div id="controls" style="background-color: red;">

					<v-btn stacked variant="plain">
						<StepBack :size="50" class="control-icon" />
						<h3>Prev</h3>
					</v-btn>

					<v-btn stacked variant="plain">
						<StepForward :size="50" class="control-icon" />
						<h3>Next</h3>
					</v-btn>
				</div>
			</section>
		</ion-content>
	</ion-page>
</template>

<script setup lang="ts">
	import { IonContent, IonHeader, IonPage, IonToolbar,IonTitle } from "@ionic/vue";
	import {
		IonBackButton,
		IonButtons,
	} from "@ionic/vue";
	import { VBtn } from 'vuetify/components/VBtn';
	import { StepBack,ChevronLeft ,StepForward,ChevronRight  } from "lucide-vue-next";
    import { useBackButton } from '@ionic/vue';
    import { ref } from 'vue';
    
    const defaultBackPath = ref('/home');
    useBackButton(10, () => {
        // Custom logic for hardware back button press
    });

</script>

<style scoped>
	#container {
		text-align: center;

		display: grid;
		grid-template-rows: 2fr 0.5fr;

		padding: min(5dvh, 4dvw);
		height: 100%;
	}
	
	#container #form-section,
	#container #controls{
		height: 100%;
	}

	#container #controls{
		display: flex;
		justify-content: space-evenly;
		padding: min(4dvh, 4dvw);
	}

	h3 {
		margin: 0;
		padding: 0;
		font-size: min(120%, 3rem);
	}

    ion-toolbar{
        text-align: center;
    }

	@media screen and (max-width: 325px) {

		.control-icon{
			width: 50%;
			height: 50%;
		}

		.v-btn--stacked{
				min-width: auto !important;
				height: auto;
				width: min-content;
		}

		h3 {
			font-size: min(100%, 2rem);
		}
	}


</style>
