import { createRouter, createWebHistory } from "vue-router";
import CashierLayout from "src/layouts/CashierLayout.vue";
import CustomerLayout from "src/layouts/CustomerLayout.vue";

const routes = [
  {
    path: "/",
    redirect: "/cashier/menu",
  },
  {
    path: "/cashier",
    component: CashierLayout,
    children: [
      { path: "", redirect: "/cashier/menu" },
      {
        path: "menu",
        name: "CashierMenu",
        component: () => import("src/pages/cashier/CashierMenu.vue"),
      },
      {
        path: "cart",
        name: "CashierCart",
        component: () => import("src/pages/cashier/CashierCart.vue"),
      },
      {
        path: "history",
        name: "CashierHistory",
        component: () => import("src/pages/cashier/CashierHistory.vue"),
      },
      {
        path: "settings",
        name: "CashierSettings",
        component: () => import("src/pages/cashier/CashierSettings.vue"),
      },
    ],
  },
  {
    path: "/customer",
    component: CustomerLayout,
    children: [
      { path: "", redirect: "/customer/menu" },
      {
        path: "menu",
        name: "CustomerMenu",
        component: () => import("src/pages/customer/CustomerMenu.vue"),
      },
      {
        path: "cart",
        name: "CustomerCart",
        component: () => import("src/pages/customer/CustomerCart.vue"),
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
