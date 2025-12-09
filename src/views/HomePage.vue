<template>
    <ion-page>
        <ion-content :fullscreen="true">
            <ion-header :translucent="true">
                <ion-toolbar>
                    <ion-card>
                        <img id="header-img" alt="RecNote Icon" src="../../public/favicon.svg" />
                    </ion-card>
                </ion-toolbar>
            </ion-header>

            <section id="container">
                <ion-card @click="navigate(`record`)">
                    <!-- <img alt="Recording Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" /> -->
                    <ion-card-header>
                        <Mic :size="100" />
                        <ion-card-title>Record</ion-card-title>
                    </ion-card-header>
                </ion-card>

                <ion-card @click="navigate(`library`)">
                    <!-- <img alt="Library Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" /> -->
                    <ion-card-header>
                        <LayoutList :size="100" />
                        <ion-card-title>Library</ion-card-title>
                    </ion-card-header>
                </ion-card>

                <!-- <ion-card @click="navigate(`schedule`)"> -->
                <ion-card id="click-trigger">
                    <!-- <img alt="Schedule Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" /> -->
                    <ion-card-header>
                        <!-- <ListPlus  :size="100" /> -->
                        <CalendarPlus :size="100" />
                        <ion-card-title>Schedule</ion-card-title>
                    </ion-card-header>
                </ion-card>

                <!-- Popover with trigger action -->
                <ion-popover trigger="click-trigger" trigger-action="click">
                    <ion-content class="ion-padding">Feature Coming Soon !!!</ion-content>
                </ion-popover>

                <ion-card @click="navigate(`upcoming`)">
                    <!-- <img alt="Upcoming Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" /> -->
                    <ion-card-header>
                        <CalendarClock :size="100" />
                        <ion-card-title>Upcoming</ion-card-title>
                    </ion-card-header>
                </ion-card>
            </section>
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
    import { IonContent, IonHeader, IonPage, IonToolbar } from "@ionic/vue";
    import { IonCard, IonCardHeader, IonCardTitle } from "@ionic/vue";
    import { Mic, LayoutList, CalendarPlus, CalendarClock } from "lucide-vue-next";
    import { useRouter } from 'vue-router';
    const router = useRouter();

    const navigate = (rout: string) => {
        //   console.log(`I was press by ${rout}`);
        router.push('/' + `${rout}`);
    }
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
</style>
