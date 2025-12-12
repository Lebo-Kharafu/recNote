import { createApp } from 'vue'
import App from './App.vue'
import router from './router';
import { initializeDatabase } from '@/database/init'

import { IonicVue } from '@ionic/vue';
import { createVuetify } from 'vuetify';

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* @import '@ionic/vue/css/palettes/dark.always.css'; */
/* @import '@ionic/vue/css/palettes/dark.class.css'; */
import '@ionic/vue/css/palettes/dark.system.css';
// import 'vuetify/styles';


/* Theme variables */
import './theme/variables.css';

const vuetify = createVuetify({
  theme: {
    defaultTheme: 'system',
    // layers: true,
  },
});

const app = createApp(App)
  .use(vuetify)
  .use(IonicVue)
  .use(router);

initializeDatabase().then(() => {
  router.isReady().then(() => {
    app.mount('#app');
  });
}).catch(err => {
  console.error('Database failed to start:', err);
  alert('Critical error: Database failed');
})
