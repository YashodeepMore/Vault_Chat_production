const store = [];

export function save(item) {
  store.push(item);
}

export function loadAll() {
  return store;
}
