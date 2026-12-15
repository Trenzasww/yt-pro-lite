const D = { dark: true, ads: true, shorts: true, clean: true, nocomments: false, fast: true, subs: 'foreign', topics: ['motion graphics', 'after effects', 'tutorial'] };
chrome.storage.sync.get(D, (v) => {
  document.querySelectorAll('[data-k]').forEach((el) => {
    const k = el.dataset.k;
    if (el.type === 'checkbox') el.checked = !!v[k];
    else if (k === 'topics') el.value = v[k].join(', ');
    else el.value = v[k];
    el.onchange = () => {
      const val = el.type === 'checkbox' ? el.checked
        : k === 'topics' ? el.value.split(',').map((s) => s.trim()).filter(Boolean)
        : el.value;
      chrome.storage.sync.set({ [k]: val });
    };
  });
});
