"use strict";
const prices = {"Roxito Tradicional": {"250": 13, "400": 18, "500": 22}, "Roxito Maracujá": {"250": 15, "400": 20, "500": 24}, "Roxito Nutella": {"250": 17, "400": 23, "500": 28}, "Roxito Morango": {"250": 15, "400": 20, "500": 24}, "Roxito Banana": {"250": 14, "400": 19, "500": 23}, "Roxito Paçoca": {"250": 15, "400": 20, "500": 24}, "Roxito Ninho": {"250": 16, "400": 22, "500": 26}, "Roxito Cookies": {"250": 16, "400": 22, "500": 26}, "Roxito Especial": {"250": 19, "400": 25, "500": 30}, "Roxito Pistache": {"250": 19, "400": 26, "500": 31}};
const images = {"Roxito Tradicional": "assets/tradicional.jpg", "Roxito Maracujá": "assets/maracuja.jpg", "Roxito Nutella": "assets/chocolate.jpg", "Roxito Morango": "assets/morango.jpg", "Roxito Banana": "assets/banana.jpg", "Roxito Paçoca": "assets/pacoca.jpg", "Roxito Ninho": "assets/ninho.jpg", "Roxito Cookies": "assets/cookies.jpg", "Roxito Especial": "assets/especial.jpg", "Roxito Pistache": "assets/pistache.jpg"};
const money = value => value.toLocaleString("pt-BR", {style:"currency", currency:"BRL"});
const MAX_QTY = 30;
function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem("roxito-cart") || "null");
    const map = new Map();
    for (const item of Array.isArray(raw?.items) ? raw.items : []) {
      if (!item || !Object.hasOwn(prices,item.flavor) || !Object.hasOwn(prices[item.flavor],item.size) || !Number.isInteger(item.qty) || item.qty < 1) continue;
      const key = `${item.flavor}|${item.size}`;
      map.set(key,{flavor:item.flavor,size:String(item.size),qty:Math.min(MAX_QTY,(map.get(key)?.qty || 0)+item.qty)});
    }
    return {items:[...map.values()],notes:typeof raw?.notes === "string" ? raw.notes.slice(0,500) : ""};
  } catch { return {items:[],notes:""}; }
}
function saveCart(items,notes) { try { localStorage.setItem("roxito-cart",JSON.stringify({items,notes})); return true; } catch { return false; } }
