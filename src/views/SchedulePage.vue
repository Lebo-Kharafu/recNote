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

					<ion-card id="section-one">
						<!-- TODO: ADD TEXT INPUT FOR TITLE-->

						<ion-input label="Recording Title" label-placement="floating"
							placeholder="Enter title"></ion-input>

						<!-- TODO: ADD Radio-group or dropdown for suffix-->
						<ion-select label="Suffix" interface="popover" aria-label="Suffix" labelPlacement="floating">
							<ion-select-option value="suf-1">1</ion-select-option>
							<ion-select-option value="suf-2">A</ion-select-option>
							<ion-select-option value="suf-3">I</ion-select-option>
						</ion-select>

					</ion-card>

					<ion-card id="section-two">

						<ion-item>
							<div id="time-section">
								<ion-datetime-button datetime="datetime"></ion-datetime-button>
								<ion-modal :keep-contents-mounted="true">
									<ion-datetime id="datetime" :show-default-buttons="true"></ion-datetime>
								</ion-modal>

								<ion-toggle :enable-on-off-labels="true">Know Duration</ion-toggle>
							</div>
						</ion-item>

						<ion-item>
							<div v-if="useDuration">
								<ion-input label="Duration(Min)" type="number" inputmode="numeric"></ion-input>
							</div>
							<div v-else>
								<ion-datetime-button datetime="time" slot="time-target">
								</ion-datetime-button>

								<ion-modal :keep-contents-mounted="true">
									<ion-datetime id="time" presentation="time"
										:show-default-buttons="true"></ion-datetime>
								</ion-modal>
							</div>

						</ion-item>

					</ion-card>


					<ion-card id="section-three">

						<ion-item>
							<div id="rep-count">
								<ion-checkbox>Repeat</ion-checkbox>
								<ion-range label-placement="fixed" :pin="true" label="Count" :snaps="true" :min="1"
									:max="4"></ion-range>
							</div>
						</ion-item>

						<div>
							<ion-select value="Day" aria-label="Interval" placeholder="Interval"
								@ionChange="handleChange($event)" @ionCancel="handleCancel()"
								@ionDismiss="handleDismiss()" multiple="true">
								<ion-select-option value="Day">Day</ion-select-option>
								<ion-select-option value="Week">Week</ion-select-option>
								<ion-select-option value="Week">Week</ion-select-option>
							</ion-select>
						</div>
						<div>
							<div>
								<ion-picker>
									<ion-picker-column value="1st">
										<ion-picker-column-option value="1st">1st</ion-picker-column-option>
										<ion-picker-column-option value="2nd">2nd</ion-picker-column-option>
										<ion-picker-column-option value="3rd">3rd</ion-picker-column-option>
										<ion-picker-column-option value="4th">4th</ion-picker-column-option>
										<div slot="suffix">{{ Interval.DAY }}</div>
									</ion-picker-column>
								</ion-picker>
							</div>
						</div>
						<!--TODO: add select for option-->

					</ion-card>

					<section id="section-four">
						<!--TODO: add  preview and confrim and save-->

						<ion-button id="open-modal" expand="block">Open</ion-button>
						<ion-modal ref="modal" trigger="open-modal">
							<!-- <ion-card>
							<ion-card-header>
								<ion-card-title>Card Title</ion-card-title>
							</ion-card-header>

							<ion-card-content>
								Here's a small text description for the card content. Nothing more, nothing less.
							</ion-card-content>

							<ion-button fill="clear">Cancel</ion-button>
							<ion-button fill="clear">Save</ion-button>
						</ion-card> -->
							<ion-header>
								<ion-toolbar>
									<ion-buttons slot="start">
										<ion-button>Cancel</ion-button>
									</ion-buttons>
									<ion-title>Welcome</ion-title>
									<ion-buttons slot="end">
										<ion-button :strong="true">Confirm</ion-button>
									</ion-buttons>
								</ion-toolbar>
							</ion-header>
							<ion-content class="ion-padding">
								<ion-item>
									<ion-input label="Enter your name" label-placement="stacked" ref="input" type="text"
										placeholder="Your name"></ion-input>
								</ion-item>
							</ion-content>
						</ion-modal>

					</section>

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
	import { IonContent, IonHeader, IonPage, IonToolbar, IonTitle, ToggleCustomEvent } from "@ionic/vue";
	import {
		IonBackButton,
		IonButtons,
		createAnimation,
	} from "@ionic/vue";
	import { VBtn, VForm, VRadioGroup, VRadio } from 'vuetify/components';
	import { StepBack, ChevronLeft, StepForward, ChevronRight } from "lucide-vue-next";
	import { useBackButton } from '@ionic/vue';
	import { ref } from 'vue';

	enum Interval {
		DAY = "Day",
		WEEK = "Week",
		MONTH = "Month",
	};

	//@ts-ignore
	let useDuration = ref(false);
	// let useWeeks = ref(false); 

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

	const validateToggle = (event: ToggleCustomEvent<{ checked: boolean }>) => {
		useDuration.value = event.detail.checked;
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
	}

	#container #form-section {
		display: grid;
		grid-template-rows: repeat(4, auto);
	}

	#container #controls {
		padding: min(4dvh, 4dvw);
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
		padding: min(1dvw, 1dvh);
		grid-template-columns: 2fr 0.5fr;
		column-gap: min(5dvw, 5dvh);
	}

	#section-two {
		/*TODO: ADD STYLE */
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: min(2dvw, 3dvh);
		padding: min(2dvw, 2dvh);
		justify-content: center;

	}

	#time-section {
		/*TODO: ADD STYLE */
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: min(4dvw, 4dvh);
	}

	#section-three {
		/*TODO: ADD STYLE */
		/* padding: min(2dvw, 2dvh); */

	}

	#rep-count {
		/*TODO: ADD STYLE */
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		column-gap: min(2dvh, 2dvw);
		align-items: center;

	}

	#section-four {
		/*TODO: ADD STYLE */
		padding: min(2dvw, 2dvh);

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
