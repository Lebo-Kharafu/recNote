import { createRouter, createWebHistory } from "@ionic/vue-router";
import { RouteRecordRaw } from "vue-router";
import HomePage from "../views/HomePage.vue";
import RecordPage from "../views/RecordPage.vue";
import RecordPlayer from "../views/RecordPlayer.vue";

import LibraryPage from "../views/LibraryPage.vue";
import SchedulePage from "../views/SchedulePage.vue";
import UpcomingPage from "../views/UpcomingPage.vue";
import NotFound from "../views/NotFound.vue";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    redirect: "/home",
  },
  {
    path: "/home",
    name: "Home",
    component: HomePage,
  },
  {
    path: "/record",
    name: "Record",
    component: RecordPage,
  },
  {
    path: "/player/:id",
    name: "RecordPlayer",
    component: RecordPlayer,
  },
  {
    path: "/library",
    name: "Library",
    component: LibraryPage,
  },
  {
    path: "/schedule",
    name: "Schedule",
    component: SchedulePage,
  },
  {
    path: "/upcoming",
    name: "Upcoming",
    component: UpcomingPage,
  },
  {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: NotFound
    }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
