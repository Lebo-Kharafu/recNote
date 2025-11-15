import { createRouter, createWebHistory } from "@ionic/vue-router";
import { RouteRecordRaw } from "vue-router";
import HomePage from "../views/HomePage.vue";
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
    component: HomePage,
  },
  {
    path: "/library",
    name: "Library",
    component: HomePage,
  },
  {
    path: "/schedule",
    name: "Schedule",
    component: HomePage,
  },
  {
    path: "/upcoming",
    name: "Upcoming",
    component: HomePage,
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
