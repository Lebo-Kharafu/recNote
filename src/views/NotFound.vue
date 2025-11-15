<template>
    <ion-page>
        <ion-content :fullscreen="true">
            <ion-header :translucent="true">
                <ion-toolbar>
                    <ion-card>
                        <img
                            id="header-img"
                            alt="RecNote Icon"
                            src="../../public/favicon.svg"
                        />
                    </ion-card>
                </ion-toolbar>
            </ion-header>

            <section id="container">
                <ion-card @click="navigate(`home`)">
                    <!-- <img alt="Recording Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" /> -->
                    <ion-card-header>
                        <Frown  color="FireBrick" :size="150" />
                        <!-- <ion-card-title>Not Found</ion-card-title> -->
                    </ion-card-header>
                    <ion-card-content>
                          <h1> The Page does not exist, let's Go Back Home.</h1>
                          <HouseHeart color="teal"   :size="50" />
                    </ion-card-content>
                </ion-card>

            </section>
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonToolbar } from "@ionic/vue";
import { IonCard, IonCardHeader,IonCardContent } from "@ionic/vue";
import { Frown, HouseHeart    } from "lucide-vue-next";
import { useRouter } from 'vue-router';
const router = useRouter();

const navigate = (rout:string) => {
  console.log(`I was press by ${rout}`);
  router.push('/'+`${rout}`);
}
</script>

<style scoped>
#container {

    text-align: center;
    place-items: center;
    place-content: center;
    
    padding: min(6dvh,5dvw);
    
    width: 100%;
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
