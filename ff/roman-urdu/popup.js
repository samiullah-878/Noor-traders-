'use strict';
const B = typeof browser !== 'undefined' ? browser : chrome;
const st = document.getElementById('st');

async function send(a) {
  try {
    const [tab] = await B.tabs.query({ active: true, currentWindow: true });
    if (!tab || !/^https?:/.test(tab.url || '')) { st.textContent = 'Is safhe par nahi chalta (sirf websites).'; return; }
    await B.tabs.sendMessage(tab.id, { a });
    window.close();
  } catch (e) {
    st.textContent = 'Page abhi tayyar nahi — page dobara kholein (reload), phir dabayein.';
  }
}
document.getElementById('ru').addEventListener('click', () => send('ru'));
document.getElementById('asal').addEventListener('click', () => send('asal'));
document.getElementById('show').addEventListener('click', () => send('show'));
document.getElementById('opt').addEventListener('click', () => { B.runtime.openOptionsPage(); window.close(); });

B.storage.local.get(['key']).then((s) => { if (!s.key) st.textContent = '⚠️ Pehle ⚙️ Settings mein AI key lagayein.'; });
