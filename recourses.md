Icon : https://ionic.io/ionicons

mic-icon: <ion-icon name="mic-sharp"></ion-icon> | <ion-icon name="mic"></ion-icon>
calender:<ion-icon name="calendar"></ion-icon> | <ion-icon name="calendar-sharp"></ion-icon>
play-icon: <ion-icon name="play"></ion-icon> | <ion-icon name="play-sharp"></ion-icon> | <ion-icon name="play-circle-sharp"></ion-icon> | <ion-icon name="play-circle"></ion-icon>
menu-icon: <ion-icon name="menu"></ion-icon> | <ion-icon name="menu-sharp"></ion-icon>
search: <ion-icon name="search"></ion-icon> | <ion-icon name="search-sharp"></ion-icon>
verttical-dots: <ion-icon name="ellipsis-vertical-sharp"></ion-icon> | <ion-icon name="ellipsis-vertical"></ion-icon>
paper: <ion-icon name="newspaper"></ion-icon> | <ion-icon name="newspaper-sharp"></ion-icon>
reader : <ion-icon name="reader-sharp"></ion-icon> | <ion-icon name="reader"></ion-icon>
file-tray : <ion-icon name="file-tray-full"></ion-icon> | <ion-icon name="file-tray-full-sharp"></ion-icon>
libarary: <ion-icon name="library-sharp"></ion-icon> | <ion-icon name="library"></ion-icon>
pause: <ion-icon name="pause"></ion-icon> | <ion-icon name="pause-sharp"></ion-icon>
radio-button: <ion-icon name="radio-button-on-sharp"></ion-icon> | <ion-icon name="radio-button-on"></ion-icon>
delete: <ion-icon name="trash"></ion-icon> | <ion-icon name="trash-sharp"></ion-icon>

COMPONETS:

https://ionicframework.com/docs/api/item-sliding
<ion-item-sliding>
<ion-item-options side="start">
<ion-item-option color="success">
<ion-icon slot="icon-only" :icon="archive"></ion-icon>
</ion-item-option>
</ion-item-options>

      <ion-item>
        <ion-label>Sliding Item with Icons Only</ion-label>
      </ion-item>

      <ion-item-options side="end">
        <ion-item-option>
          <ion-icon slot="icon-only" :icon="heart"></ion-icon>
        </ion-item-option>
        <ion-item-option color="danger">
          <ion-icon slot="icon-only" :icon="trash"></ion-icon>
        </ion-item-option>
      </ion-item-options>
    </ion-item-sliding>

https://ionicframework.com/docs/api/note
<ion-note color="medium">Medium Note</ion-note>

https://ionicframework.com/docs/api/skeleton-text
<ion-list v-if="loaded">
<ion-list-header>Albums</ion-list-header>
<ion-item>
<ion-thumbnail slot="start">
<ion-icon style="width: 100%; height: 100%" :icon="musicalNotes"></ion-icon>
</ion-thumbnail>
<ion-label>
<h3>Abbey Road</h3>
<p>The Beatles</p>
<p>1969</p>
</ion-label>
</ion-item>
</ion-list>

  <ion-list v-if="!loaded">
    <ion-list-header>
      <ion-skeleton-text :animated="true" style="width: 80px"></ion-skeleton-text>
    </ion-list-header>
    <ion-item>
      <ion-thumbnail slot="start">
        <ion-skeleton-text :animated="true"></ion-skeleton-text>
      </ion-thumbnail>
      <ion-label>
        <h3>
          <ion-skeleton-text :animated="true" style="width: 80%;"></ion-skeleton-text>
        </h3>
        <p>
          <ion-skeleton-text :animated="true" style="width: 60%;"></ion-skeleton-text>
        </p>
        <p>
          <ion-skeleton-text :animated="true" style="width: 30%;"></ion-skeleton-text>
        </p>
      </ion-label>
    </ion-item>
  </ion-list>

https://ionicframework.com/docs/api/searchbar
<ion-searchbar animated="true" placeholder="Animated"></ion-searchbar>

https://ionicframework.com/docs/api/segment
<ion-segment>
<ion-segment-button value="first" content-id="first">
<ion-label>First</ion-label>
</ion-segment-button>
<ion-segment-button value="second" content-id="second">
<ion-label>Second</ion-label>
</ion-segment-button>
<ion-segment-button value="third" content-id="third">
<ion-label>Third</ion-label>
</ion-segment-button>
</ion-segment>
<ion-segment-view>
<ion-segment-content id="first">First</ion-segment-content>
<ion-segment-content id="second">Second</ion-segment-content>
<ion-segment-content id="third">Third</ion-segment-content>
</ion-segment-view>

https://ionicframework.com/docs/api/tabs
<ion-page>
<ion-tabs>
<ion-router-outlet></ion-router-outlet>
<ion-tab-bar slot="bottom">
<ion-tab-button tab="home" href="/home">
<ion-icon :icon="playCircle" />
<ion-label>Listen now</ion-label>
</ion-tab-button>

        <ion-tab-button tab="radio" href="/radio">
          <ion-icon :icon="radio" />
          <ion-label>Radio</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="library" href="/library">
          <ion-icon :icon="library" />
          <ion-label>Library</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="search" href="/search">
          <ion-icon :icon="search" />
          <ion-label>Search</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>

  </ion-page>

https://ionicframework.com/docs/api/toast
<ion-toast
      trigger="footerAnchor"
      position="bottom"
      position-anchor="footer"
      message="Hello World!"
      :duration="2000"
    ></ion-toast>
</ion-content>

  <ion-footer id="footer">
    <ion-toolbar>
      <ion-title>Footer</ion-title>
    </ion-toolbar>
  </ion-footer>
  
  https://ionicframework.com/docs/api/back-button
   <ion-nav-link router-direction="forward" :component="component">
      <ion-button>Navigate</ion-button>
    </ion-nav-link>
	
	<ion-buttons slot="start">
        <ion-back-button></ion-back-button>
      </ion-buttons>
	  
https://platform.ionic.io/multi-experience/voice
https://docs.amplify.aws/gen1/javascript/build-a-backend/more-features/predictions/transcribe-audio/
https://docs.aws.amazon.com/transcribe/latest/dg/supported-languages.html
https://staskobzar.github.io/vue-audio-visual/?ref=madewithvuejs.com

  <ion-fab horizontal="center" vertical="bottom" slot="fixed">
    <ion-fab-button (pointerdown)="startVoiceCapture()" (pointerup)="endVoiceCapture()">
      <ion-icon name="mic"></ion-icon>
    </ion-fab-button>
  </ion-fab>
  
    async startVoiceCapture() {
    const constraints = { video: false, audio: true };

    try {
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      throw new Error(`
      MediaDevices.getUserMedia() threw an error.
      Stream did not open.
      ${error.name} -
      ${error.message}
    `);
    }

    this.recorder = new window.MediaRecorder(this.stream);

    this.recorder.addEventListener('dataavailable', async ({ data }) => {

      try {
        const fullText = await Predictions.convert({
          transcription: {
            source: {
              data
            },
            // language: "en-US", // other options are "en-GB", "fr-FR", "fr-CA", "es-US"
          },
        }).then(({ transcription: { fullText } }) => setResponse(fullText))

        // Process the text
      } catch (e) {
        console.error('Unable to convert speec', e);
        throw e;
      }
    });

    this.recorder.start();
    return this.recorder;

}

async endVoiceCapture() {
this.recorder?.stop();
this.stream.getTracks().forEach((track) => track.stop());
}

const fullText = await Predictions.convert({
transcription: {
source: {
bytes
},
// language: "en-US", // other options are "en-GB", "fr-FR", "fr-CA", "es-US"
},
});
https://observablehq.com/@d3/streamgraph-transitions
