// ajax-helpers.js — lightweight fetch wrappers using App.ajax
window.App = window.App || {};
App.ajax = {
    async get(url, options = {}) {
        const res = await fetch(url, { method: 'GET', credentials: 'same-origin', ...options });
        if (!res.ok) throw new Error('Request failed');
        return res.json();
    },
    async post(url, data, options = {}) {
        const res = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data), ...options });
        if (!res.ok) throw new Error('Request failed');
        return res.json();
    }
};
