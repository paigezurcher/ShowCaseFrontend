import { createRouter, createWebHistory } from "vue-router";
import ConcertForm from "./components/ConcertForm.vue";
import ViewConcerts from "./components/ViewConcerts.vue";

const routes = [
  { path: "/", component: ConcertForm },       // Home page
  { path: "/concerts", component: ViewConcerts } // View concerts page
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
