import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'novacoin_store.json');

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(STORE_FILE)) {
    const init = {
      clicks: [],
      transactions: [],
      balances: {}
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(init, null, 2));
  }
}

function readStore() {
  ensureStore();
  const raw = fs.readFileSync(STORE_FILE, 'utf-8');
  return JSON.parse(raw);
}

function writeStore(data: any) {
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2));
}

export function saveClick(click: any) {
  const store = readStore();
  store.clicks.push(click);
  writeStore(store);
}

export function getClickById(id: string) {
  const store = readStore();
  return store.clicks.find((c: any) => c.id === id);
}

export function markClickRewarded(id: string) {
  const store = readStore();
  const c = store.clicks.find((c: any) => c.id === id);
  if (c) c.rewarded = true;
  writeStore(store);
}

export function saveTransaction(tx: any) {
  const store = readStore();
  store.transactions.push(tx);
  // update balance
  if (!store.balances[tx.userId]) store.balances[tx.userId] = 0;
  if (tx.type === 'earn') store.balances[tx.userId] += tx.coins_earned;
  if (tx.type === 'redeem') store.balances[tx.userId] = Math.max(0, store.balances[tx.userId] - tx.coins_earned);
  writeStore(store);
}

export function getUserTransactions(userId: string) {
  const store = readStore();
  return store.transactions.filter((t: any) => t.userId === userId).sort((a: any,b:any)=> new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function getUserBalance(userId: string) {
  const store = readStore();
  return store.balances[userId] || 0;
}

export function redeemUserCoins(userId: string, coins: number) {
  const store = readStore();
  const current = store.balances[userId] || 0;
  if (coins <= 0 || coins > current) return false;
  store.balances[userId] = current - coins;
  writeStore(store);
  return true;
}
