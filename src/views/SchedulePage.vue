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
				<div id="form-section">
					<!-- <div id="form-section" style="background-color: blue;"> -->


					<v-form>
						<section id="section-one">
							<!-- TODO: ADD TEXT INPUT FOR TITLE-->

							<ion-card>
								<ion-input label="Recording Title" label-placement="floating"
									placeholder="Enter title"></ion-input>
							</ion-card>

							<!-- TODO: ADD Radio-group or dropdown for suffix-->
							<ion-card>
								<ion-select label="Suffix" interface="popover" aria-label="Suffix"
									labelPlacement="floating">
									<ion-select-option value="suf-1">1</ion-select-option>
									<ion-select-option value="suf-2">A</ion-select-option>
									<ion-select-option value="suf-3">I</ion-select-option>
								</ion-select>
							</ion-card>

						</section>

						<section id="section-two">
							<!--TODO: Add date picker for date-->
							<ion-card>
								<ion-datetime-button datetime="datetime"></ion-datetime-button>

								<ion-modal :keep-contents-mounted="true">
									<ion-datetime id="datetime" :show-default-buttons="true"></ion-datetime>
								</ion-modal>
							</ion-card>
							<!--TODO: Add radio for duration vs time-->
							<!--TODO: add input for above option-->


						</section>


						<section id="section-three">

							<!--TODO: add checkbox for rep -->
							<!--TODO: rep count range with max of 1-to-4 -->
							<!--TODO: add multi check for daily-->
							<!--TODO: add radio or select for week rep-->
							<!--TODO: add select for option-->

						</section>

						<section id="section-four">
							<!--TODO: add  preview and confrim and save-->

						</section>


					</v-form>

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
	import { IonContent, IonHeader, IonPage, IonToolbar, IonTitle } from "@ionic/vue";
	import {
		IonBackButton,
		IonButtons,
	} from "@ionic/vue";
	import { VBtn, VForm, VRadioGroup, VRadio } from 'vuetify/components';
	import { StepBack, ChevronLeft, StepForward, ChevronRight } from "lucide-vue-next";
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
	#container #controls {
		height: 100%;
		padding: min(4dvh, 4dvw);

	}

	#container #form-section {
		display: grid;
		grid-template-rows: repeat(2, 1fr);
		row-gap: min(2dvh, 2dvw);
	}

	#container #controls {
		display: flex;
		justify-content: space-evenly;
	}


	h3 {
		margin: 0;
		padding: 0;
		font-size: min(120%, 3rem);
	}

	ion-toolbar {
		text-align: center;
	}

	#section-one {
		display: grid;
		grid-template-columns: 2fr 1fr;
		column-gap: 1dvw;
	}

	#section-two {
		/*TODO: ADD STYLE */
	}

	#section-three {
		/*TODO: ADD STYLE */
	}

	#section-four {
		/*TODO: ADD STYLE */
	}

	@media screen and (max-width: 325px) {

		.control-icon {
			width: 50%;
			height: 50%;
		}

		.v-btn--stacked {
			min-width: auto !important;
			height: auto;
			width: min-content;
		}

		h3 {
			font-size: min(100%, 2rem);
		}
	}
</style>
