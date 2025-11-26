import { createRouter, createWebHistory } from "vue-router";
import ConcertForm from "../components/ConcertForm.vue";
import ViewConcerts from "../components/ViewConcerts.vue";

const routes = [
  { path: "/", name: "Home", component: ConcertForm },
  { path: "/concerts", name: "ViewConcerts", component: ViewConcerts }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
