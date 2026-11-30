const { contextBridge } = require('electron');

// dpsDesktop: lets live/ know it is running inside the It's Time To Get Catty! wrap (it then plays the Opus twins).
contextBridge.exposeInMainWorld('dpsDesktop', {
  host: 'electron',
  product: "It's Time To Get Catty!",
});
