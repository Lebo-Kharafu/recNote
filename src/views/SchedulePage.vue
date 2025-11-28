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
							<ion-toggle :enable-on-off-labels="true">Know Duration</ion-toggle>
							<!--TODO: add input for above option-->
							<div>
								<ion-datetime-button datetime="time" slot="time-target">
								</ion-datetime-button>

								<ion-modal :keep-contents-mounted="true">
									<ion-datetime id="time" presentation="time"
										:show-default-buttons="true"></ion-datetime>
								</ion-modal>

							</div>
							<div>
								<ion-input label="Duration(Min)" type="number" inputmode="numeric"></ion-input>
							</div>


						</section>


						<section id="section-three">

							<!--TODO: add checkbox for rep -->
							<ion-checkbox>Reprtitions?</ion-checkbox>
							<!--TODO: rep count range max of 1-to-4 -->
							<ion-range label-placement="fixed" :pin="true" label="Fixed Width Label" :snaps="true"
								:min="1" :max="4"></ion-range>
							<!--TODO: add multi check for daily-->
							<div>
								<ion-select aria-label="Fruit" placeholder="Select fruit"
									@ionChange="handleChange($event)" @ionCancel="handleCancel()"
									@ionDismiss="handleDismiss()" multiple="true">
									<ion-select-option value="apples">Apples</ion-select-option>
									<ion-select-option value="oranges">Oranges</ion-select-option>
									<ion-select-option value="bananas">Bananas</ion-select-option>
								</ion-select>
							</div>
							<!--TODO: add radio or select for week rep-->
							<div>
								<!--
								<div>
									<ion-select aria-label="Fruit" placeholder="Select fruit"
										@ionChange="handleChange($event)" @ionCancel="handleCancel()"
										@ionDismiss="handleDismiss()"
										multiple="true">
										<ion-select-option value="apples">Apples</ion-select-option>
										<ion-select-option value="oranges">Oranges</ion-select-option>
										<ion-select-option value="bananas">Bananas</ion-select-option>
									</ion-select>
								</div>
								-->
								<ion-radio-group value="strawberries">
									<ion-radio value="grapes" justify="space-between">Grapes</ion-radio><br />
									<ion-radio value="strawberries"
										justify="space-between">Strawberries</ion-radio><br />
									<ion-radio value="pineapple" justify="space-between">Pineapple</ion-radio><br />
									<ion-radio value="cherries" justify="space-between">Cherries</ion-radio>
								</ion-radio-group>
							</div>
							<!--TODO: add select for option-->

						</section>

						<section id="section-four">
							<!--TODO: add  preview and confrim and save-->
							<ion-card>
								<ion-card-header>
									<ion-card-title>Card Title</ion-card-title>
									<ion-card-subtitle>Card Subtitle</ion-card-subtitle>
								</ion-card-header>

								<ion-card-content>
									Here's a small text description for the card content. Nothing more, nothing less.
								</ion-card-content>

								<ion-button fill="clear">Cancel</ion-button>
								<ion-button fill="clear">Save</ion-button>
							</ion-card>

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


	//@ts-ignore
	const handleChange = (event) => {
		console.log('ionChange fired with value: ' + event.detail.value);
	};

	const handleCancel = () => {
		console.log('ionCancel fired');
	};

	const handleDismiss = () => {
		console.log('ionDismiss fired');
	};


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
