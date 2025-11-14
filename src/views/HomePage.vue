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
                <ion-card>
                    <img alt="Recording Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" />
                    <ion-card-header>
                      <ion-card-title>Record</ion-card-title>
                    </ion-card-header>
                  </ion-card>
                  
                  <ion-card>
                      <img alt="Library Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" />
                      <ion-card-header>
                        <ion-card-title>Library</ion-card-title>
                      </ion-card-header>
                    </ion-card>
                    
                    <ion-card>
                        <img alt="Schedule Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" />
                        <ion-card-header>
                          <ion-card-title>Schedule</ion-card-title>
                        </ion-card-header>

                      </ion-card>
                      
                      <ion-card>
                          <img alt="Upcoming Icon" src="https://ionicframework.com/docs/img/demos/card-media.png" />
                          <ion-card-header>
                            <ion-card-title>Upcoming</ion-card-title>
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
} from "@ionic/vue";
import {
    IonCard,
    IonCardHeader,
    IonCardTitle,
} from "@ionic/vue";
</script>

<style scoped>
#container {
    text-align: center;
    
    display: grid;
    grid-template-columns: repeat(2, 1fr);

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

ion-card{
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

#header-img{
    max-height: 150px;
}

</style>
