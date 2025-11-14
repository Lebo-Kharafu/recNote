import { createRouter, createWebHistory } from "@ionic/vue-router";
import { RouteRecordRaw } from "vue-router";
import HomePage from "../views/HomePage.vue";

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
    path: "/recordlib",
    name: "RecordLib",
    component: HomePage,
  },
  {
    path: "/schedule",
    name: "Schedule",
    component: HomePage,
  },
  {
    path: "/schedulelist",
    name: "Schedule List",
    component: HomePage,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
