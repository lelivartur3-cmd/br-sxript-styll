// ==UserScript==
// @name         Black Russia | Куратор форума by K.Mansory
// @namespace    https://forum.blackrussia.online
// @version      2.2.6
// @description  1000+ ответов КФ/ЗКА+/ЗГА, руководство, оформление форума, баннеры и рамки, наказания, префиксы, анализ RP-био. by K.Mansory
// @author       K.Mansory
// @match        https://forum.blackrussia.online/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_setClipboard
// @grant        GM.setClipboard
// @grant        unsafeWindow
// @connect      api.telegram.org
// @connect      api.imgbb.com
// @connect      get-skript-hom-mansory-default-rtdb.europe-west1.firebasedatabase.app
// @connect      speller.yandex.net
// @connect      text.pollinations.ai
// @connect      get-skript-mod-mansory2-default-rtdb.europe-west1.firebasedatabase.app
// @connect      mansory1352-man-3-default-rtdb.europe-west1.firebasedatabase.app
// @connect      get-skript-tpl-mansory3-default-rtdb.europe-west1.firebasedatabase.app
// @icon         https://i.postimg.cc/NMRnHJ7b/IMG-9347.jpg
// @icon         https://i.postimg.cc/NMRnHJ7b/IMG-9347.jpg
// @run-at       document-start
// @license      MIT
// @downloadURL https://update.greasyfork.org/scripts/601600/Black%20Russia%20%7C%20%D0%9A%D1%83%D1%80%D0%B0%D1%82%D0%BE%D1%80%20%D1%84%D0%BE%D1%80%D1%83%D0%BC%D0%B0%20by%20KMansory.user.js
// @updateURL https://update.greasyfork.org/scripts/601600/Black%20Russia%20%7C%20%D0%9A%D1%83%D1%80%D0%B0%D1%82%D0%BE%D1%80%20%D1%84%D0%BE%D1%80%D1%83%D0%BC%D0%B0%20by%20KMansory.meta.js
// ==/UserScript==

// FOUC fix - hide page until style applied
(function() {
  var s = document.createElement("style");
  s.id = "x-fouc";
  s.textContent = "html { visibility: hidden !important; }";
  document.documentElement.appendChild(s);
  setTimeout(function() { var el = document.getElementById("x-fouc"); if (el) el.remove(); }, 500);
})();



(function () {
    'use strict';
    // Основной код только для форума. На логах работает отдельный prefill ниже.
    if (!/forum\.blackrussia\.online/.test(location.host)) return;
    const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    if (typeof GM_getValue === 'undefined') {
        window.GM_getValue = function(k, def) {
            try { const v = window.localStorage.getItem('km_ios_' + k); return v !== null ? JSON.parse(v) : def; } catch(e) { return def; }
        };
    }
    if (typeof GM_setValue === 'undefined') {
        window.GM_setValue = function(k, v) {
            try { window.localStorage.setItem('km_ios_' + k, JSON.stringify(v)); } catch(e) {}
        };
    }
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
        try {
            originalSetItem.call(this, key, value);
        } catch (e) {
            if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
                ['km_b_c', 'km_tpl_backup_CF', 'km_app_config', 'km_recent_binds', 'km_tab_order'].forEach(k => this.removeItem(k));
                try {
                    originalSetItem.call(this, key, value);
                } catch(err) {
                    if (!String(key).startsWith('br')) throw err;
                }
            } else {
                throw e;
            }
        }
    };
    if(document.documentElement.hasAttribute('data-km-active')) {
        const mountConflict = () => {
            if (document.getElementById('x-conflict-modal')) return;
            const m = document.createElement('div');
            m.id = 'x-conflict-modal';
            m.style.cssText = 'position:fixed;inset:0;background:rgba(5,5,8,0.85);backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px);z-index:999999;display:flex;align-items:center;justify-content:center;padding:20px;font-family:sans-serif;';
            m.innerHTML = `
                <style>
                    @keyframes brCfIn { 0% { opacity: 0; transform: scale(0.9) translateY(30px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
                    .x-cf-box { background: rgba(15,15,20,0.9); border: 1px solid rgba(255,255,255,0.08); border-top: 2px solid #ff3333; border-radius: 24px; width: 100%; max-width: 400px; padding: 30px 25px; text-align: center; box-shadow: 0 30px 60px rgba(0,0,0,0.8); animation: brCfIn 0.5s forwards; }
                    .x-cf-title { margin: 0 0 10px; font-size: 22px; font-weight: 900; color: #fff; text-transform: uppercase; }
                    .x-cf-desc { color: #aaa; font-size: 13px; line-height: 1.5; margin-bottom: 20px; }
                    .x-cf-steps { background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 15px 20px; color: #ddd; font-size: 13px; text-align: left; }
                    .x-cf-btn { display: inline-block; margin-top: 20px; padding: 14px 0; width: 100%; background: #ff3333; color: #fff; font-weight: 800; border-radius: 14px; cursor: pointer; border: none; font-size: 13px; text-transform: uppercase; }
                </style>
                <div class="x-cf-box">
                    <h2 class="x-cf-title">Двойная установка</h2>
                    <p class="x-cf-desc">У вас работает несколько версий скрипта одновременно. Это вызывает конфликты.</p>
                    <div class="x-cf-steps">1. Откройте Tampermonkey<br>2. Удалите старые копии<br>3. Оставьте одну версию</div>
                    <button class="x-cf-btn" onclick="location.reload()">ОБНОВИТЬ СТРАНИЦУ</button>
                </div>
            `;
            const st = document.createElement('style');
            st.innerHTML = 'body { pointer-events: none !important; overflow: hidden !important; } #x-conflict-modal, #x-conflict-modal * { pointer-events: auto !important; } .x-dock, .x-ui:not(#x-conflict-modal) { display: none !important; }';
            (document.head || document.documentElement).appendChild(st);
            (document.body || document.documentElement).appendChild(m);
        };
        if (document.body) mountConflict();
        else document.addEventListener('DOMContentLoaded', mountConflict, { once: true });
        return;
    }
    document.documentElement.setAttribute('data-km-active', '1');

    try {
        const k = document.createElement('style');
        k.id = 'y-unlock';
        k.textContent = '#x-sec-block{display:none!important;visibility:hidden!important;pointer-events:none!important;} body{pointer-events:auto!important;overflow:auto!important;}';
        (document.documentElement||document.head).appendChild(k);
        document.getElementById('x-sec-block')?.remove();
    } catch(e) {}


    const APP_CONFIG = {
        tg_token: '',
        tg_chat: '',
        vk_link: 'https://vk.com/id860948722',
        author: 'K.Mansory'
    };

    const $ = id => document.getElementById(id);

      const API_ENDPOINTS = {
        mainDB: 'https://get-skript-hom-mansory-default-rtdb.europe-west1.firebasedatabase.app',
        modDB: 'https://get-skript-mod-mansory2-default-rtdb.europe-west1.firebasedatabase.app',
        shablonDB: 'https://get-skript-tpl-mansory3-default-rtdb.europe-west1.firebasedatabase.app',
        techDB: 'https://mansory1352-man-3-default-rtdb.europe-west1.firebasedatabase.app'
    };

    let WALLPAPER_GALLERY = {
    'Природа (Тел)': ['https://i.postimg.cc/SQw09BQL/IMG-0017.jpg', 'https://i.postimg.cc/FF2tSMFV/IMG-0018.jpg', 'https://i.postimg.cc/9Xv396XB/IMG-0019.jpg', 'https://i.postimg.cc/bYKXn7YT/IMG-0020.jpg', 'https://i.postimg.cc/GhYWxX9y/IMG-0021.jpg', 'https://i.postimg.cc/TYmzJthV/IMG-0022.jpg', 'https://i.postimg.cc/CLD3scdD/IMG-0023.jpg', 'https://i.postimg.cc/m2MvymhQ/IMG-0024.jpg', 'https://i.postimg.cc/xTHw36qG/IMG-0025.jpg', 'https://i.postimg.cc/GhYWxX9J/IMG-0026.jpg', 'https://i.postimg.cc/SN8BfgjG/IMG-0027.jpg', 'https://i.postimg.cc/jdNp4MC4/IMG-0028.jpg', 'https://i.postimg.cc/02mT0Vrn/IMG-0029.jpg', 'https://i.postimg.cc/02mT0Vrf/IMG-0030.jpg', 'https://i.postimg.cc/L6fc3xhv/IMG-0031.jpg', 'https://i.postimg.cc/qMnPx1gj/IMG-0032.jpg', 'https://i.postimg.cc/xTHw36qs/IMG-0033.jpg', 'https://i.postimg.cc/rFWBNfzf/IMG-0034.jpg', 'https://i.postimg.cc/3JpsFtWS/IMG-0035.jpg', 'https://i.postimg.cc/NfT3kdLP/IMG-0036.jpg', 'https://i.postimg.cc/Yqg5zdjs/IMG-0037.jpg', 'https://i.postimg.cc/8PW2mZsY/IMG-0038.jpg', 'https://i.postimg.cc/NfT3kdLV/IMG-0039.jpg', 'https://i.postimg.cc/xTHw36qh/IMG-0040.jpg', 'https://i.postimg.cc/L6fc3xhr/IMG-0041.jpg', 'https://i.postimg.cc/dtdbj5Db/IMG-0042.jpg', 'https://i.postimg.cc/CLD3sczy/IMG-0043.jpg', 'https://i.postimg.cc/gkRCHgnF/IMG-0044.jpg', 'https://i.postimg.cc/PrZgQSPn/IMG-0045.jpg', 'https://i.postimg.cc/9FT6YLrh/IMG-0047.jpg'],
    'Аниме (Тел)': ['https://i.ibb.co/ZppLGMb1/IMG-0049.jpg', 'https://i.ibb.co/FpzBtqp/IMG-0051.jpg', 'https://i.ibb.co/JSBpn9z/IMG-0052.jpg', 'https://i.ibb.co/mVcV6CnF/IMG-0053.jpg', 'https://i.ibb.co/fYMbkPH2/IMG-0054.jpg', 'https://i.ibb.co/93dp3m5Y/IMG-0057.jpg', 'https://i.ibb.co/S4fy52HR/IMG-0056.jpg', 'https://i.ibb.co/WWKfZ67Q/IMG-0055.jpg', 'https://i.ibb.co/KxMKTRwR/IMG-0060.jpg', 'https://i.ibb.co/ns3XxN5X/IMG-0059.jpg', 'https://i.ibb.co/YgCFtKq/IMG-0063.jpg', 'https://i.ibb.co/ymrKBTZT/IMG-0062.jpg', 'https://i.ibb.co/q3KQsb3q/IMG-0061.jpg', 'https://i.ibb.co/rG5CqghB/IMG-0066.jpg', 'https://i.ibb.co/GvXWjGCr/IMG-0065.jpg', 'https://i.ibb.co/hJx1nzzx/IMG-0064.jpg', 'https://i.ibb.co/xqSBcfNr/IMG-0069.jpg', 'https://i.ibb.co/fz9RZYZW/IMG-0068.jpg', 'https://i.ibb.co/dwNSQV86/IMG-0067.jpg', 'https://i.ibb.co/DJSNS6f/IMG-0072.jpg', 'https://i.ibb.co/BV0r6KR2/IMG-0071.jpg', 'https://i.ibb.co/C3QJ6zj9/IMG-0070.jpg', 'https://i.ibb.co/HDYtDDS6/IMG-0075.jpg', 'https://i.ibb.co/FLCbhct5/IMG-0074.png', 'https://i.ibb.co/5WRzPVH2/IMG-0073.jpg', 'https://i.ibb.co/v4qLWWgC/IMG-0078.jpg', 'https://i.ibb.co/ch8hwSzW/IMG-0077.jpg', 'https://i.ibb.co/DPY4ywsG/IMG-0081.jpg', 'https://i.ibb.co/qM4q5gHm/IMG-0080.jpg', 'https://i.ibb.co/psPMZXw/IMG-0079.jpg', 'https://i.ibb.co/rGCgntCG/IMG-0084.jpg', 'https://i.ibb.co/kswkjrKq/IMG-0083.jpg', 'https://i.ibb.co/dJ2BjwDp/IMG-0082.jpg'],
    
    
    
    
    'Обои (ПК)': ['https://i.ibb.co/VpS6CmdD/IMG-0153.jpg', 'https://i.ibb.co/fz3QT4F8/IMG-0154.jpg', 'https://i.ibb.co/fzb7J9hd/IMG-0155.jpg', 'https://i.ibb.co/20Jp3scJ/IMG-0156.jpg', 'https://i.ibb.co/ccY6QGT3/IMG-0157.jpg', 'https://i.ibb.co/bhHL7L7/IMG-0158.jpg', 'https://i.ibb.co/wr2DWbjw/IMG-0159.jpg', 'https://i.ibb.co/fdyd06C7/IMG-0160.jpg', 'https://i.ibb.co/Df3kNb5q/IMG-0161.jpg', 'https://i.ibb.co/1gjQ6kT/IMG-0162.jpg', 'https://i.ibb.co/sSsqdgs/IMG-0163.jpg', 'https://i.ibb.co/R4kN34r3/IMG-0164.jpg', 'https://i.ibb.co/s95vhbrs/IMG-0165.jpg', 'https://i.ibb.co/7JPmY88z/IMG-0166.jpg', 'https://i.ibb.co/KcN80p1B/IMG-0167.jpg', 'https://i.ibb.co/rGmNgdp4/IMG-0168.jpg', 'https://i.ibb.co/XxXzhpBN/IMG-0169.jpg', 'https://i.ibb.co/GvKs4p2Y/IMG-0170.jpg', 'https://i.ibb.co/99v7smrL/IMG-0171.jpg', 'https://i.ibb.co/W4DNnfvm/IMG-0172.jpg', 'https://i.ibb.co/93ZQ1VyS/IMG-0173.jpg', 'https://i.ibb.co/d0sCwgVp/IMG-0174.jpg', 'https://i.ibb.co/0VcGyGpK/IMG-0175.jpg', 'https://i.ibb.co/dJsB6XN7/IMG-0176.jpg', 'https://i.ibb.co/LXQZyQ4n/IMG-0177.jpg', 'https://i.ibb.co/B2RpGdL9/IMG-0178.jpg'],
    'Обычные (Тел)': ['https://i.ibb.co/pBNkXsLS/IMG-0119.jpg', 'https://i.ibb.co/gbPB815K/IMG-0120.jpg', 'https://i.ibb.co/j9gZ7ZVJ/IMG-0121.jpg', 'https://i.ibb.co/Nd6gNnSH/IMG-0122.jpg', 'https://i.ibb.co/ZpHd3dBH/IMG-0123.jpg', 'https://i.ibb.co/hFQ3g55Q/IMG-0124.jpg', 'https://i.ibb.co/pv6gNf2c/IMG-0125.jpg', 'https://i.ibb.co/xtLLPR2B/IMG-0126.jpg', 'https://i.ibb.co/sJDW1C5Y/IMG-0127.jpg', 'https://i.ibb.co/wbsWJDy/IMG-0128.jpg', 'https://i.ibb.co/RG9TgYWZ/IMG-0129.jpg', 'https://i.ibb.co/xq2xs43K/IMG-0130.jpg', 'https://i.ibb.co/tTKdXbwJ/IMG-0131.jpg', 'https://i.ibb.co/0Rwdns9G/IMG-9992.jpg', 'https://i.ibb.co/TxSkqZSH/IMG-0133.jpg', 'https://i.ibb.co/LD6r7LXh/IMG-0134.jpg', 'https://i.ibb.co/35tmpqjh/IMG-0135.jpg', 'https://i.ibb.co/B5zpZddW/IMG-0136.jpg', 'https://i.ibb.co/SXNG6pGt/IMG-0137.jpg', 'https://i.ibb.co/My5VJ77L/IMG-0138.jpg', 'https://i.ibb.co/1JQwmNH0/IMG-0139.jpg', 'https://i.ibb.co/C3cdLnvN/IMG-0140.jpg', 'https://i.ibb.co/SXQpgQFH/IMG-0141.jpg', 'https://i.ibb.co/DHRCNBm7/IMG-0142.jpg', 'https://i.ibb.co/TB6mx1W4/IMG-0143.jpg', 'https://i.ibb.co/dwzYnnWG/IMG-0144.jpg', 'https://i.ibb.co/mFPdLjYW/IMG-0145.jpg', 'https://i.ibb.co/cKdDWkgY/IMG-0146.jpg', 'https://i.ibb.co/VWPk3F1x/IMG-0147.jpg', 'https://i.ibb.co/7NJczZYs/IMG-0148.jpg', 'https://i.ibb.co/hjS3xR5/IMG-0149.jpg', 'https://i.ibb.co/kVhLkH9N/IMG-0150.jpg', 'https://i.ibb.co/WWt5GhJB/IMG-0151.jpg', 'https://i.ibb.co/jPy3TwYh/IMG-0152.jpg', 'https://i.ibb.co/W4cW17r7/IMG-0153.jpg', 'https://i.ibb.co/DgbDv6R5/IMG-0154.jpg'],
    'Аниме (ПК)': ['https://i.postimg.cc/760k4jRn/IMG-9896.jpg', 'https://i.postimg.cc/j5PbTB1v/IMG-9897.jpg', 'https://i.postimg.cc/3RmThzqB/IMG-9898.jpg', 'https://i.postimg.cc/26hDYgtG/IMG-9898.jpg', 'https://i.postimg.cc/qRyTrWFj/IMG-9899.jpg', 'https://i.postimg.cc/Kjby8JXB/IMG-9901.jpg', 'https://i.postimg.cc/x8QS1trK/IMG-9902.jpg', 'https://i.postimg.cc/3NhHxnMp/IMG-9903.jpg', 'https://i.postimg.cc/1XSZ3JxD/IMG-9904.jpg', 'https://i.postimg.cc/1XSZ3Jxc/IMG-9905.jpg', 'https://i.postimg.cc/XqW0YQMK/IMG-9906.jpg', 'https://i.postimg.cc/x8QS1tr3/IMG-9907.jpg', 'https://i.postimg.cc/FzvQHDtx/IMG-9908.jpg', 'https://i.postimg.cc/3NhHxnMb/IMG-9909.jpg', 'https://i.postimg.cc/VvwckDyh/IMG-9910.jpg', 'https://i.postimg.cc/gjpP2N9f/IMG-9911.jpg', 'https://i.postimg.cc/1XSZ3JxB/IMG-9912.jpg', 'https://i.postimg.cc/RhmzZXrR/IMG-9913.jpg', 'https://i.postimg.cc/zvN1G0m2/IMG-9914.jpg', 'https://i.postimg.cc/Y07wCbcZ/IMG-9915.jpg', 'https://i.postimg.cc/cCWNLXqT/IMG-9916.jpg', 'https://i.postimg.cc/kGCdgfrT/IMG-9917.jpg', 'https://i.postimg.cc/QCDrd0LP/IMG-9918.jpg', 'https://i.postimg.cc/RhmzZXr2/IMG-9919.jpg', 'https://i.postimg.cc/VvwckDQQ/IMG-9920.jpg', 'https://i.postimg.cc/wMzdj08d/IMG-9921.jpg', 'https://i.postimg.cc/3NhHxn5Q/IMG-9922.jpg', 'https://i.postimg.cc/L5SM8NKp/IMG-9923.jpg', 'https://i.postimg.cc/d3FKV4Pw/IMG-9924.jpg', 'https://i.postimg.cc/8cGVztQD/IMG-9925.jpg', 'https://i.postimg.cc/5yJM2ndJ/IMG-9926.jpg', 'https://i.postimg.cc/kGyP6K9z/IMG-9927.jpg', 'https://i.postimg.cc/ZnLzBpZg/IMG-9928.jpg', 'https://i.postimg.cc/zvkYbK5Q/IMG-9929.jpg', 'https://i.postimg.cc/Hnt1cXdD/IMG-9930.jpg', 'https://i.postimg.cc/x8PVJMYw/IMG-9931.jpg', 'https://i.postimg.cc/3NZQ4m7z/IMG-9932.jpg', 'https://i.postimg.cc/J0QCDZMW/IMG-9933.jpg', 'https://i.postimg.cc/Gtjn8Gdn/IMG-9934.jpg', 'https://i.postimg.cc/6qhx2nts/IMG-9935.jpg', 'https://i.postimg.cc/BbCfLH4s/IMG-9936.jpg', 'https://i.postimg.cc/QCqZ91hD/IMG-9937.jpg', 'https://i.postimg.cc/6qhx2ntX/IMG-9938.jpg', 'https://i.postimg.cc/J0QCDZM1/IMG-9939.jpg', 'https://i.postimg.cc/brRfDkpv/IMG-9940.jpg', 'https://i.postimg.cc/brRfDkpp/IMG-9941.jpg', 'https://i.postimg.cc/Xqg6Gd4Y/IMG-9942.jpg', 'https://i.postimg.cc/VvFPrnms/IMG-9943.jpg', 'https://i.postimg.cc/D0c3JLnv/IMG-9944.jpg', 'https://i.postimg.cc/zvkYbK83/IMG-9945.jpg', 'https://i.postimg.cc/D0c3JLn0/IMG-9946.jpg', 'https://i.postimg.cc/MHYJMVqT/IMG-9947.jpg', 'https://i.postimg.cc/Kj5hkBxk/IMG-9948.jpg', 'https://i.postimg.cc/qqGHhy46/IMG-9949.jpg', 'https://i.postimg.cc/Y0xBGYM4/IMG-9950.jpg'],
    '_old': [
        'https://i.postimg.cc/760k4jRn/IMG-9896.jpg',
        'https://i.postimg.cc/j5PbTB1v/IMG-9897.jpg',
        'https://i.postimg.cc/3RmThzqB/IMG-9898.jpg',
        'https://i.postimg.cc/qRyTrWFj/IMG-9899.jpg',
        'https://i.postimg.cc/Kjby8JXB/IMG-9901.jpg',
        'https://i.postimg.cc/x8QS1trK/IMG-9902.jpg',
        'https://i.postimg.cc/3NhHxnMp/IMG-9903.jpg',
        'https://i.postimg.cc/1XSZ3JxD/IMG-9904.jpg',
        'https://i.postimg.cc/XqW0YQMK/IMG-9906.jpg',
        'https://i.postimg.cc/FzvQHDtx/IMG-9908.jpg'
    ]
};
    let BINDER_TEMPLATES = [];

    class _cfg {
        static async init() {
            const keep = { author: APP_CONFIG.author, vk_link: APP_CONFIG.vk_link };
            const cached = _u.safeParse(localStorage.getItem('km_app_config'), null);
            const cTime = Number(localStorage.getItem('km_app_config_time') || 0), now = Date.now();
            if (cached && now - cTime < 86400000) {
                Object.assign(APP_CONFIG, cached, keep);
                return APP_CONFIG;
            }
            try {
                const data = await _http.request(API_ENDPOINTS.techDB, '/config');
                if (data) {
                    Object.assign(APP_CONFIG, data, keep);
                    localStorage.setItem('km_app_config', JSON.stringify({ ...data, ...keep }));
                    localStorage.setItem('km_app_config_time', String(now));
                }
            } catch { if (cached) Object.assign(APP_CONFIG, cached, keep); }
        }
    }

    class _cch {
        static async _db() {
            if (this.db) return this.db;
            return new Promise(res => {
                const req = indexed_rdb.open('BR_Style_Cache', 1);
                req.onupgradeneeded = e => e.target.result.createObjectStore('store');
                req.onsuccess = e => {
                    this.db = e.target.result;
                    this.db.onversionchange = () => { this.db.close(); this.db = null; };
                    res(this.db);
                };
                req.onerror = () => res(null);
            });
        }
        static async _tx(mode, fn) {
            const db = await this._db(); if (!db) return null;
            return new Promise(res => {
                const req = fn(db.transaction('store', mode).objectStore('store'));
                if (!req) return res(true);
                req.onsuccess = () => res(req.result);
                req.onerror = () => res(null);
            });
        }
        static get(key) { return this._tx('readonly', s => s.get(key)); }
        static set(key, val) { return this._tx('readwrite', s => { s.put(val, key); }); }
        static delete(key) { return this._tx('readwrite', s => { s.delete(key); }); }
    }

    class _tpl {
        static async load(force = false) {
            const cKey = 'km_tpl_cache_CF', cached = (await _cch.get(cKey)) || { time: 0, data: null };
            if (!force && cached.data?.length > 0 && Date.now() - cached.time < 86400000) { BINDER_TEMPLATES = cached.data; return; }
            try {
                const [prim, glob] = await Promise.all([_http.request(API_ENDPOINTS.shablonDB, '/').catch(() => ({})), _rdb.get('/global_templates').catch(() => ({}))]);
                const primArr = Array.isArray(prim) ? prim : Object.values(prim || {});
                const globArr = Object.entries(glob || {}).map(([k, o]) => o ? Object.assign(o, { firebaseKey: k }) : null);
                const merged = [...primArr, ...globArr].filter(Boolean);
                if (!merged.length) throw new Error('Empty');
                BINDER_TEMPLATES = merged;
                _cch.set(cKey, { time: Date.now(), data: merged });
            } catch { BINDER_TEMPLATES = cached.data || []; }
        }
    }

    const SEL = {
        main: ':where(.block-container:not(.uix_extendedFooter *):not(.p-footer *), .widget-container .widget, .pageNav-page, .p-body-page--redirect), .uix_extendedFooter, .p-footer',
        popups: ':where(.formPopup .menu-content, .tooltip-content, .notice-content, .overlay-container .overlay, .offCanvasMenu-content, .menu-content, .memberTooltip, .p-quickSearch, .fr-popup, .fr-dropdown-menu, .blockStatus, .ac_results, .select2-dropdown)',
        trans: ':where(.block-filterBar, .bbCodeBlock-content, .structItem, .p-header, .p-body, .p-body-header, .p-body-sidebar, .menu, .menu-row, .menu-linkRow, .menu-header, .menu-footer, .menu-scroller, .menu-separator, .pageHeader, .block-header, .block-minorHeader, .block-footer, .filterBar, .filterBar-menuTrigger, .p-footer-inner, .p-footer-row, .p-sectionLinks, .uix_extendedFooterRow, .fr-toolbar, .p-breadcrumbs, .memberTooltip-content, .tooltip, .reactionsBar, .attachedFiles, .bbCodeCode, .p-body-inner, .message, .message-cell, .block-body, .bbCodeBlock, .bbCodeBlock-title, .widget-container, .notice, .overlay-container .overlay-content, .block-minorTabHeader, .blockMessage, .node-body, .offCanvasMenu, .offCanvasMenu-header, .offCanvasMenu-linkHolder, .offCanvasMenu-list, .offCanvasMenu-subList, .formPopup-outer, .p-navEl, .p-navEl-link, .hScroller-action, .p-sectionLinks-list, .blockLink, .uix_footer, .p-nav-search, .p-breadcrumbs--parent, .p-breadcrumbs--child, .node-main, .node-stats, .node-extra, .node-icon, .structItem-cell, .structItem-parts, .menu-link, .messageSimple-responses, .message-responseRow, .message-responses, .ac_results li, .select2-results__option)'
    };

    const CONST = {
        DEFAULTS: {
            bg: 'https://i.ibb.co/MyhNbjBD/20825228bf7a4759b4fc4ee1682b7b1f.jpg', primary: '#1a1a1a', accent: '#0a0a0a', border: '#333333', bWidth: 1, radius: 12,
            l1: 0.25, l2: 0.2, l3: 0.18, blur: 15, blurEnabled: true, fontEnabled: false, font: 'Roboto', fontColor: '#ffffff', customText: false, secFontColor: '#aaaaaa', customSecText: false, vibration: true, vibDur: 3, smooth: 0.4, dockPos: 20, gearSpeed: 10, animStyle: 'zoom', animBlurSpeed: 0.4, animEnabled: false, noise: false, styleBorder: 'def', styleHeader: 'glass', styleDock: 'glass', styleBtn: 'gradient', styleInp: 'glass', stylePrf: 'glare', stylePanel: 'obsidian', styleAva: 'glass', styleScroll: 'glass', uiScale: 80, uiScaleEnabled: true,
            dockLinks: JSON.stringify([{name:'Главная',url:'/'},{name:'Профиль',url:'/account/'},{name:'Темы',url:'/whats-new/posts/'}]),
            slaTimer: false, slaLength: 24, slaStyle: 'glass', fastMove: false, moveButtons: '[]', binderEnabled: false, dockEnabled: false, rgbMode: false, consent: true, signatures: '[]', sigsEnabled: true, bioCheckEnabled: true, chatEnabled: false, curatorMenu: false, curatorQuota: 10, autoSync: true, gearLeft: 20, gearTop: -1, textGlow: false, textGlowRad: 5, textGlowCol: '#00e5ff', leaderEnabled: false,
            stats: { replies: 0, moves: 0, saves: 0, errors: 0, installDate: Date.now() }
        }
    };

    const THEMES = Object.fromEntries([
        ['default','#E0F2FE','#7DD3FC','#38BDF8','#34D399','#FB7185','#FBBF24'],['coffee','#EFEBE9','#D7CCC8','#D84315','#81C784','#E57373','#FFB74D'],
        ['led','#F3E5F5','#E1BEE7','#E040FB','#69F0AE','#FF5252','#FFAB40'],['toxic','#F4FF81','#EEFF41','#64DD17','#00E676','#FF1744','#FFEA00'],
        ['cherry','#FFEBEE','#FFCDD2','#FF1744','#00E676','#D50000','#FF9100'],['ocean','#E3F2FD','#81D4FA','#00B0FF','#00BFA5','#FF5252','#FFAB00'],
        ['midnight','#E8EAF6','#C5CAE9','#536DFE','#69F0AE','#FF4081','#FFD740'],['gold','#FFF8E1','#FFE082','#FFD600','#AEEA00','#FF3D00','#FFAB00'],
        ['forest','#F1F8E9','#C5E1A5','#76FF03','#64DD17','#FF5252','#FFD600'],['lavender','#F3E5F5','#E1BEE7','#D500F9','#1DE9B6','#FF1744','#FFC400'],
        ['blood','#FFEBEE','#EF9A9A','#D50000','#00C853','#B71C1C','#FF6D00'],['cyberpunk','#E0F2FE','#84FFFF','#00E5FF','#39FF14','#FF0055','#FFEA00'],
        ['sunset','#FBE9E7','#FFAB91','#FF3D00','#00E676','#D50000','#FF9100'],['matrix','#E0F2FE','#B9F6CA','#00FF00','#00C853','#FF0000','#FFFF00'],
        ['synthwave','#FDF4FF','#D8B4FE','#F0ABFC','#2DD4BF','#F43F5E','#EAB308'],['gothic','#E5E7EB','#9CA3AF','#991B1B','#065F46','#7F1D1D','#B45309'],
        ['space','#F1F5F9','#94A3B8','#8B5CF6','#10B981','#EF4444','#F59E0B'],['hacker','#D1FAE5','#6EE7B7','#10B981','#059669','#EF4444','#F59E0B'],
        ['anime','#FCE7F3','#FBCFE8','#F472B6','#34D399','#FB7185','#FBBF24']
    ].map(([k,text,quote,nick,success,error,warn])=>[k,{text,quote,nick,success,error,warn}]));

    class _u {
        static debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
        static safeParse(str, fb = {}) { if (!str) return fb; try { return JSON.parse(str); } catch { return fb; } }
        static escapeHTML(str) { return typeof str === 'string' ? str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])) : ''; }
        static gmRequest({ method = 'GET', url, headers = {}, data = null, timeout = 8000 }) {
            return new Promise((res, rej) => {
                const req = { method, url, headers, data, timeout, onload: r => (r.status >= 200 && r.status < 300) ? res(r) : rej(r), onerror: rej, ontimeout: rej };
                if (typeof GM_xmlhttpRequest !== 'undefined') GM_xmlhttpRequest(req);
                else if (typeof GM !== 'undefined' && GM.xmlHttpRequest) GM.xmlHttpRequest(req);
                else fetch(url, { method, headers, body: data, keepalive: true }).then(r => r.ok ? r.text().then(t => res({ status: r.status, responseText: t })) : rej(r)).catch(rej);
            });
        }
        static getUser() {
            if (this._cachedUser && this._cachedUser !== 'Guest') return this._cachedUser;
            const nU = document.querySelector('.p-navgroup-link--user');
            if (!nU) return 'Guest';
            const raw = nU.querySelector('.p-navgroup-linkText')?.textContent || nU.querySelector('img[alt]')?.alt || '';
            return (this._cachedUser = raw.replace(/^(Avatar of |Аватар пользователя )/, '').trim() || 'Guest');
        }
        static getSafeUser() {
            if (this._cachedSafe && this._cachedSafe !== 'Guest') return this._cachedSafe;
            const u = this.getUser().replace(/[.#$\[\]]/g, '');
            return u !== 'Guest' ? (this._cachedSafe = u) : u;
        }
        static getUid() { return (this._cachedUid && this._cachedUid !== 'Guest') ? this._cachedUid : (this._cachedUid = localStorage.getItem('km_chat_id') || 'Guest'); }
        static rgbToHslLocal(r, g, b) {
            r /= 255; g /= 255; b /= 255;
            const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
            if (max === min) return [0, 0, l];
            const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            return [(max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6, s, l];
        }
        static hslToHex(h, s, l) {
            l /= 100; const a = s * Math.min(l, 1 - l) / 100;
            const f = n => Math.round(255 * (l - a * Math.max(Math.min((n + h / 30) % 12 - 3, 9 - (n + h / 30) % 12, 1), -1))).toString(16).padStart(2, '0');
            return `#${f(0)}${f(8)}${f(4)}`;
        }
        static enableHorizontalScroll(el) {
            let t = false;
            el.addEventListener('wheel', e => {
                if (!e.deltaY) return;
                e.preventDefault();
                if (!t) { requestAnimationFrame(() => { el.scrollLeft += e.deltaY; t = false; }); t = true; }
            }, { passive: false });
        }
        static updateStat(state, key) {
            const s = state.get(), now = Date.now();
            if (!s.stats) s.stats = { ...CONST.DEFAULTS.stats, installDate: now };
            s.stats[key] = (s.stats[key] || 0) + 1; s.lastUpdate = now;
            state.save('stats', s.stats); state.save('lastUpdate', now);
            this.syncData('stats', s.stats);
        }
        static tgLog(msg) {
            if (!APP_CONFIG.tg_token || !APP_CONFIG.tg_chat) return;
            this.gmRequest({ method: 'POST', url: `https://api.telegram.org/bot${APP_CONFIG.tg_token}/sendMessage`, headers: { 'Content-Type': 'application/json' }, data: JSON.stringify({ chat_id: APP_CONFIG.tg_chat, text: msg, parse_mode: 'HTML', disable_web_page_preview: true }) }).catch(() => {});
        }
        static reportError(err) {
            const now = Date.now();
            if (this._lastErrTime && now - this._lastErrTime < 2000) return;
            this._lastErrTime = now;
            let eStr = Number(GM_getValue('km_err_str', 0)), eSt = Number(GM_getValue('km_err_st', now));
            if (now - eSt > 300000) { eStr = 0; eSt = now; }
            GM_setValue('km_err_str', ++eStr); GM_setValue('km_err_st', eSt);
            if (eStr >= 3 && now - Number(GM_getValue('km_last_wipe', 0)) > 300000) {
                GM_setValue('km_last_wipe', now); GM_setValue('km_err_str', 0);
                localStorage.removeItem('km_b_c');
                ['km_chat_meta_cache', 'km_tpl_cache_CF', 'km_gallery_cache'].forEach(k => _cch.delete(k));
                this.notify?.('Сбой: умный сброс кэша...', 'error');
                return setTimeout(() => location.reload(), 1500);
            }
            if (now - GM_getValue('km_last_error_time', 0) < 10000) return;
            GM_setValue('km_last_error_time', now);
            this.tgLog(`#ERROR\n<b>⚠️ ОШИБКА СТРАНИЦЫ</b>\n👤 <b>Ник:</b> <code>${this.getUser()}</code>\n🔑 <b>UID:</b> <code>${this.getUid()}</code>\n🕒 <b>Время:</b> <code>${new Date().toLocaleString('ru-RU')}</code>\n📱 <b>Устройство:</b> <code>${navigator.platform}</code>\n\n<i>Лог:</i>\n${String(err).slice(0, 500)}`);
        }
        static createEl(tag, attrs = {}, children = []) {
            const el = document.createElement(tag);
            for (const [k, v] of Object.entries(attrs)) {
                if (k === 'html') el.innerHTML = v;
                else if (k === 'text') el.textContent = v;
                else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
                else if (k === 'className') el.className = v;
                else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
                else el.setAttribute(k, v);
            }
            children.forEach(c => el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
            return el;
        }
        static NOTIFY_ICONS = {
            check: '<i class="bx bx-check" style="font-size:20px;color:var(--km-primary);"></i>',
            error: '<i class="bx bx-x-circle" style="font-size:20px;color:#ff5555;"></i>',
            copy: '<i class="bx bx-copy" style="font-size:20px;color:var(--km-primary);"></i>',
            send: '<i class="bx bx-send" style="font-size:20px;color:var(--km-primary);"></i>',
            save: '<i class="bx bx-save" style="font-size:20px;color:var(--km-primary);"></i>'
        };
        static injectToastCSS() {
            if (this._cssInjected || $('x-toast-css')) return;
            this._cssInjected = true;
            (document.head || document.documentElement).appendChild(this.createEl('style', {
                id: 'x-toast-css',
                text: `.x-toast-wrap{position:fixed;z-index:999999;display:flex;flex-direction:column;gap:8px;pointer-events:none}.x-toast{background:rgba(20,20,25,0.95);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.1);color:#fff;font-weight:700;display:flex;align-items:center;gap:10px;box-shadow:0 10px 25px rgba(0,0,0,0.6);position:relative;overflow:hidden;pointer-events:auto;animation:br-toast-in 0.4s cubic-bezier(0.2,0.8,0.2,1) forwards}.x-toast.hide{animation:br-toast-out 0.4s cubic-bezier(0.2,0.8,0.2,1) forwards}.x-toast-prog{position:absolute;bottom:0;left:0;height:3px;animation:br-toast-prog linear forwards}@media (max-width:768px){.x-toast-wrap{top:max(20px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);align-items:center;width:90vw}.x-toast{padding:10px 16px;font-size:12px;border-radius:30px;min-width:auto;width:max-content;max-width:100%;transform:translateY(-150%)}@keyframes br-toast-in{0%{transform:translateY(-150%);opacity:0}100%{transform:translateY(0);opacity:1}}@keyframes br-toast-out{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-150%);opacity:0}}}@media (min-width:769px){.x-toast-wrap{top:20px;right:20px;align-items:center}.x-toast{padding:12px 20px;font-size:13px;border-radius:14px;min-width:250px;transform:translateX(120%)}@keyframes br-toast-in{0%{transform:translateX(120%);opacity:0}100%{transform:translateX(0);opacity:1}}@keyframes br-toast-out{0%{transform:translateX(0);opacity:1}100%{transform:translateX(120%);opacity:0}}}@keyframes br-toast-prog{0%{width:100%}100%{width:0%}}`
            }));
        }
        static _createToast(text, type, dur, isProg) {
            this.injectToastCSS();
            if (!isProg && this._lastMsg === text && Date.now() - (this._lastTime || 0) < 1000) return;
            if (!isProg) { this._lastMsg = text; this._lastTime = Date.now(); }
            let c = document.querySelector('.x-toast-wrap');
            if (!c) (document.body || document.documentElement).appendChild(c = this.createEl('div', { className: 'x-toast-wrap' }));
            let t = isProg ? $('x-toast-prog-sys') : null;
            if (t && this._progTimeout) { clearTimeout(this._progTimeout); this._progTimeout = null; }
            const rm = el => { el.classList.add('hide'); setTimeout(() => el.remove(), 400); };
            if (!t) {
                if (c.children.length >= 3) rm(c.firstElementChild);
                c.appendChild(t = this.createEl('div', { className: 'x-toast', ...(isProg ? { id: 'x-toast-prog-sys' } : {}) }));
            }
            const col = { error: '#ff5555', wait: '#facc15', warn: '#facc15', copy: 'var(--km-primary)', send: 'var(--km-primary)' }[type] || '#4ade80';
            const ic = type === 'wait' ? `<i class="bx bx-loader-alt bx-spin" style="font-size:20px;color:${col};"></i>` : (this.NOTIFY_ICONS[type] || this.NOTIFY_ICONS.check);
            if (isProg) {
                t.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;width:24px;">${ic}</div><span style="flex:1;letter-spacing:0.3px;transition:0.3s;color:${col}">${text}</span>`;
                t.classList.remove('hide');
                if (type === 'check' || type === 'error') this._progTimeout = setTimeout(() => rm(t), 2000);
            } else {
                t.innerHTML = `<div>${ic}</div><span style="flex:1;letter-spacing:0.3px;">${text}</span><div class="x-toast-prog" style="background:${col};animation-duration:${dur}ms;box-shadow:0 0 8px ${col}"></div>`;
                setTimeout(() => rm(t), dur);
            }
        }
        static notify(text, type = 'check', dur = 3000) { this._createToast(text, type, dur, false); }
        static progress(text, type = 'wait') { this._createToast(text, type, 0, true); }
        static syncData(path, data) {
            const now = Date.now(), su = this.getSafeUser();
            GM_setValue('km_last_local_update', now);
            if (_rdb.isAutoSync() && su !== 'Guest') _rdb.patch(`/cloud_sync/${su}`, path ? { [path]: data, lastUpdate: now } : { ...data, lastUpdate: now }).catch(() => {});
        }
    }

    class _st {
        constructor() {
            this.data = JSON.parse(JSON.stringify(CONST.DEFAULTS));
            this.callbacks = [];
            this.load();
            const sync = (key = null) => {
                let changed = false;
                for (const k of (key && Object.hasOwn(this.data, key) ? [key] : Object.keys(this.data))) {
                    const v = GM_getValue(k, CONST.DEFAULTS[k]);
                    if (JSON.stringify(this.data[k]) !== JSON.stringify(v)) { this.data[k] = v; changed = true; }
                }
                if (changed) this.callbacks.forEach(cb => cb(this.data));
            };
            window.addEventListener('storage', e => {
                if (e.key === 'km_state_backup' && e.newValue) {
                    const parsed = _u.safeParse(e.newValue, null);
                    if (!parsed) return;
                    let changed = false;
                    for (const k in this.data) if (parsed[k] !== undefined && JSON.stringify(this.data[k]) !== JSON.stringify(parsed[k])) { this.data[k] = parsed[k]; changed = true; }
                    if (changed) this.callbacks.forEach(cb => cb(this.data));
                } else if (e.key?.startsWith('km_ios_')) sync(e.key.replace('km_ios_', ''));
            });
            if (typeof GM_addValueChangeListener !== 'undefined') {
                for (const k in this.data) GM_addValueChangeListener(k, (n, o, nv, remote) => remote && sync(n));
            }
        }
        _readBackup() { return _u.safeParse(localStorage.getItem('km_state_backup'), {}); }
        _writeBackup(d) { try { localStorage.setItem('km_state_backup', JSON.stringify(d)); } catch {} }
        onChange(cb) { this.callbacks.push(cb); }
        load() {
            const b = this._readBackup();
            if (!b.consent && (localStorage.getItem('km_saved_nick') || localStorage.getItem('km_chat_id'))) b.consent = true;
            for (const k in this.data) {
                let val = GM_getValue(k, undefined);
                if (val === undefined) {
                    val = b[k] !== undefined ? b[k] : CONST.DEFAULTS[k];
                    if (b[k] !== undefined) try { GM_setValue(k, val); } catch {}
                }
                b[k] = this.data[k] = (k === 'stats' && val && typeof val === 'object') ? { ...CONST.DEFAULTS.stats, ...val } : val;
            }
            this._writeBackup(b);
        }
        save(k, v) {
            this.data[k] = v;
            try { GM_setValue(k, v); } catch {}
            const b = this._readBackup(); b[k] = v; this._writeBackup(b);
        }
        get() { return this.data; }
        setAll(obj) {
            for (const k in obj) { this.data[k] = obj[k]; try { GM_setValue(k, obj[k]); } catch {} }
            this._writeBackup(this.data);
        }
    }

    class _th {
        constructor() {
            this.addFonts();
            this.applyFastStyles();
        }

        applyFastStyles() {
            const finalCSS = this.generateStaticCSS();
            if (typeof GM_addStyle !== 'undefined') {
                GM_addStyle(finalCSS);
            } else {
                const style = document.createElement('style');
                style.textContent = finalCSS;
                (document.head || document.documentElement).appendChild(style);
            }
        }

        transitionUpdate(d) {
            if (document.startViewTransition) {
                const rt = document.documentElement;
                rt.classList.add('x-theme-transition');
                document.startViewTransition(() => this.update(d)).finished.finally(() => rt.classList.remove('x-theme-transition'));
            } else {
                this.update(d);
            }
        }

        addFonts() {
            if (document.getElementById('x-global-fonts')) return;
            const l = document.createElement('link');
            l.id = 'x-global-fonts';
            l.href = 'https://fonts.googleapis.com/css2?family=Comfortaa:wght@300..700&family=Exo+2:ital,wght@0,100..900&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Jura:wght@300..700&family=Manrope:wght@200..800&family=Montserrat:ital,wght@0,100..900;1,100..900&family=Open+Sans:ital,wght@0,300..800;1,300..800&family=Orbitron:wght@400..900&family=Roboto:ital,wght@0,100..900;1,100..900&family=Russo+One&family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap';
            l.rel = 'stylesheet';
            (document.head || document.documentElement).appendChild(l);

            const b = document.createElement('link');
            b.href = 'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css';
            b.rel = 'stylesheet';
            (document.head || document.documentElement).appendChild(b);
        }

        async update(d) {
            const rt=document.documentElement,r=rt.style,D=document,s=(k,v)=>r.setProperty('--km-'+k,v),a=(k,v)=>v?rt.setAttribute('x-'+k,v):rt.removeAttribute('x-'+k),spd=parseFloat(d.smooth)||0.4;
            let bgUrl = d.bg === 'local://br_raw_bg' ? (this._memBg || '') : d.bg;
            if(window.brScaleObserver){window.brScaleObserver.disconnect();window.brScaleObserver=null;}
            if(d.uiScaleEnabled){if(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){const sc=d.uiScale/100,tg=`width=device-width, initial-scale=${sc}, minimum-scale=${sc}, maximum-scale=3.0, user-scalable=yes`,ap=()=>{if(window.brScaleObserver)window.brScaleObserver.disconnect();const v=D.querySelectorAll('meta[name="viewport"]');let targetMeta=null;if(v.length)v.forEach((m,i)=>{if(i===v.length-1){if(m.content!==tg)m.content=tg;targetMeta=m;}else m.remove();});else if(D.head){targetMeta=D.createElement('meta');targetMeta.name='viewport';targetMeta.content=tg;D.head.appendChild(targetMeta);}if(window.brScaleObserver&&targetMeta)window.brScaleObserver.observe(targetMeta,{attributes:true,attributeFilter:['content']});};window.brScaleObserver=new MutationObserver(()=>ap());ap();r.zoom='';
            s('scale',1);}else{r.zoom='';s('scale',d.uiScale/100);}}else{D.querySelectorAll('meta[name="viewport"]').forEach(v=>{if(v.content!=='width=device-width, initial-scale=1.0, maximum-scale=3.0')v.content='width=device-width, initial-scale=1.0, maximum-scale=3.0';});r.zoom='';s('scale',1);}
            const apV=(withBg=true)=>{
                if(withBg&&bgUrl)s('bg',`url('${bgUrl}')`);
                s('primary',d.primary);s('accent',d.accent);s('border',d.border);s('bw',d.bWidth+'px');s('rad',d.radius+'px');s('filter',d.blurEnabled?`blur(${d.blur}px) saturate(180%)`:'none');s('l1',d.l1);s('l2',d.l2);s('l3',d.l3);
                a('font',d.fontEnabled?'1':'');s('font',d.fontEnabled?`"${d.font}", sans-serif`:'inherit');s('speed',spd+'s');s('dock-bot',d.dockPos+'px');s('gear-speed',d.gearSpeed+'s');s('noise',d.noise?'block':'none');
                a('stock',d.isStock?'1':'');a('b',d.styleBorder);a('h',d.styleHeader);a('d',d.styleDock);a('s-btn',d.styleBtn);a('s-inp',d.styleInp);a('s-prf',d.stylePrf);a('p',d.stylePanel);a('a',d.animEnabled?d.animStyle:'none');a('sla-s',d.slaStyle);a('s-ava',d.styleAva);a('s-scroll',d.styleScroll);
                a('glow',d.textGlow?'1':'');s('glow-rad',d.textGlowRad+'px');s('glow-col',d.textGlowCol);a('rgb',d.rgbMode?'1':'');
                const anims = { def: ['x-anim-def', 'cubic-bezier(0.22, 1, 0.36, 1)'], spring: ['x-anim-spring', 'cubic-bezier(0.22, 1, 0.36, 1)'], zoom: ['x-anim-zoom', 'cubic-bezier(0.16, 1, 0.3, 1)'], flip: ['x-anim-flip', 'cubic-bezier(0.22, 1, 0.36, 1)'], glitch: ['x-anim-glitch', 'cubic-bezier(0.25, 1, 0.5, 1)'] };
                const [an, ea] = anims[d.animStyle] || anims.def;
                s('popup-anim', d.animEnabled ? `${an} ${d.animBlurSpeed}s ${ea} backwards` : 'none');
                a('custom-text',d.customText?'1':'');if(d.customText)s('text-col',d.fontColor);else r.removeProperty('--km-text-col');
                a('custom-sec',d.customSecText?'1':'');if(d.customSecText)s('sec-text-col',d.secFontColor);else r.removeProperty('--km-sec-text-col');
                const h=parseInt(d.primary.replace('#',''),16),R=(h>>16)&255,G=(h>>8)&255,B=h&255,hA=parseInt(d.accent.replace('#',''),16);
                s('tnt-r',Math.floor(R*.75));s('tnt-g',Math.floor(G*.75));s('tnt-b',Math.floor(B*.75));s('bbg-r',(hA>>16)&255);s('bbg-g',(hA>>8)&255);s('bbg-b',hA&255);s('tint',`var(--km-tnt-r),var(--km-tnt-g),var(--km-tnt-b)`);s('block-bg',`var(--km-bbg-r),var(--km-bbg-g),var(--km-bbg-b)`);
                if(d.rgbMode){if(!this.rgbR){this.rgbR=true;let hu=0,lF=0;const stp=t=>{if(!this.rgbR||D.hidden)return;if(t-lF>65){hu=(hu+2)%360;s('primary',`hsl(${hu},100%,60%)`);s('accent',`hsl(${(hu+20)%360},100%,60%)`);lF=t;}this.rgbI=requestAnimationFrame(stp);};if(!this._rgbVis){this._rgbVis=()=>{if(!D.hidden&&this.rgbR){cancelAnimationFrame(this.rgbI);this.rgbI=requestAnimationFrame(stp);}};D.addEventListener('visibilitychange',this._rgbVis);}this.rgbI=requestAnimationFrame(stp);}}else{if(this.rgbR){this.rgbR=false;cancelAnimationFrame(this.rgbI);s('primary',d.primary);s('accent',d.accent);}}
            };
            apV(Boolean(bgUrl));
            if (d.bg === 'local://br_raw_bg' && !bgUrl) {
                try { const cachedBg = await _cch.get('km_raw_bg'); if (cachedBg) bgUrl = this._memBg = cachedBg; } catch(e){}
            }
            if (bgUrl) {
                const oBg=r.getPropertyValue('--km-bg').trim(),nBg=`url('${bgUrl}')`;
                if (oBg !== nBg) {
                    const im = new Image(); im.src = bgUrl;
                    try { await im.decode(); } catch(e){}
                    if(rt.getAttribute('x-ready')==='1'&&oBg&&!rt.classList.contains('x-theme-transition')){
                        const fd=D.createElement('div');
                        fd.style.cssText=`position:fixed;top:0;left:0;width:100%;height:100dvh;min-height:100vh;background:${oBg} no-repeat center center/cover;z-index:-1;opacity:1;transition:opacity calc(${spd}s * 1.5) ease-in-out;pointer-events:none;transform:translateZ(0)`;
                        (D.body||rt).appendChild(fd);
                        void fd.offsetHeight;
                        s('bg', nBg);
                        requestAnimationFrame(()=>requestAnimationFrame(()=>{
                            fd.style.opacity='0';
                            setTimeout(()=>fd.remove(),spd*1500+100);
                        }));
                    } else {
                        s('bg', nBg);
                    }
                }
            }
            if(rt.getAttribute('x-ready')!=='1') requestAnimationFrame(()=>setTimeout(()=>rt.setAttribute('x-ready','1'),50));
    }

    generateStaticCSS() {
        const pThemes = [
            ['atmos', 'linear-gradient(to bottom, rgba(46,61,84,0.85), rgba(18,24,38,0.95), rgba(2,6,23,0.95))', '0 20px 60px rgba(0,0,0,0.6)', '#334155', '#475569', '#38bdf8', '#38bdf8', '#0f172a', '#334155', '#475569', '#1e293b', '#cbd5e1', '#94a3b8', 'rgba(56,189,248,0.2)'],
            ['bloodred', 'radial-gradient(circle at 0% 0%, rgba(90,14,21,0.85), rgba(46,5,8,0.9), rgba(18,2,4,0.95))', '0 10px 30px rgba(0,0,0,0.5)', 'rgba(116,7,14,0.4)', 'rgba(116,7,14,0.3)', '#74070E', 'rgba(116,7,14,0.6)', 'rgba(0,0,0,0.4)', 'rgba(116,7,14,0.15)', 'rgba(116,7,14,0.3)', 'rgba(116,7,14,0.4)', '#d6b4b6', '#d6b4b6', 'rgba(116,7,14,0.3)'],
            ['vanilla', 'linear-gradient(160deg, rgba(74,61,46,0.85), rgba(44,36,26,0.9), rgba(20,17,13,0.95))', '0 10px 30px rgba(0,0,0,0.5)', 'rgba(244,227,178,0.2)', 'rgba(244,227,178,0.15)', '#F4E3B2', 'rgba(244,227,178,0.4)', 'rgba(0,0,0,0.4)', 'rgba(244,227,178,0.08)', 'rgba(244,227,178,0.15)', 'rgba(244,227,178,0.2)', '#F4E3B2', '#c4b693', 'rgba(244,227,178,0.15)'],
            ['drab', 'linear-gradient(45deg, rgba(13,14,8,0.95), rgba(34,35,18,0.9), rgba(66,69,38,0.85))', '0 10px 30px rgba(0,0,0,0.5)', 'rgba(69,70,42,0.4)', 'rgba(69,70,42,0.3)', '#5c5d38', 'rgba(69,70,42,0.6)', 'rgba(0,0,0,0.4)', 'rgba(69,70,42,0.15)', 'rgba(69,70,42,0.3)', 'rgba(69,70,42,0.4)', '#e6e8c3', '#a1a37c', 'rgba(69,70,42,0.3)'],
            ['cinereous', 'radial-gradient(ellipse at center, rgba(79,59,55,0.85), rgba(44,32,29,0.9), rgba(18,14,13,0.95))', '0 10px 30px rgba(0,0,0,0.5)', 'rgba(152,129,123,0.3)', 'rgba(152,129,123,0.25)', '#98817B', 'rgba(152,129,123,0.5)', 'rgba(0,0,0,0.4)', 'rgba(152,129,123,0.12)', 'rgba(152,129,123,0.25)', 'rgba(152,129,123,0.3)', '#e6cec8', '#bba29a', 'rgba(152,129,123,0.2)'],
            ['blackbean', 'linear-gradient(35deg, rgba(18, 7, 5, 0.95), rgba(39, 16, 11, 0.9), rgba(74, 31, 24, 0.85))', '0 10px 30px rgba(0,0,0,0.6)', 'rgba(184, 87, 66, 0.4)', 'rgba(184, 87, 66, 0.3)', '#d97157', 'rgba(184, 87, 66, 0.6)', 'rgba(0,0,0,0.5)', 'rgba(184, 87, 66, 0.15)', 'rgba(184, 87, 66, 0.3)', 'rgba(184, 87, 66, 0.4)', '#fbe5df', '#d68f7e', 'rgba(184, 87, 66, 0.3)'],
            ['stealth', 'linear-gradient(180deg, #383838, #1c1c1c, #050505)', '0 20px 60px rgba(0,0,0,0.6)', '#1f1f1f', '#1f1f1f', '#525252', '#404040', '#0a0a0a', '#141414', '#262626', '#1f1f1f', '#d4d4d4', '#a3a3a3', 'rgba(82,82,82,0.2)'],
            ['sage', 'linear-gradient(110deg, #131714, #222d25, #3a4f40)', '0 20px 60px rgba(0,0,0,0.6)', '#364239', '#364239', '#65856b', '#65856b', '#1a201b', '#252e27', '#303b32', '#364239', '#d1dbd3', '#8ba391', 'rgba(101,133,107,0.2)'],
            ['desert', 'radial-gradient(circle at 100% 0%, #574a3e, #2e2821, #1a1714)', '0 20px 60px rgba(0,0,0,0.6)', '#4a433d', '#4a433d', '#c2a889', '#c2a889', '#24211e', '#36312d', '#423c37', '#4a433d', '#e0d8d1', '#a69b91', 'rgba(194,168,137,0.2)'],
            ['nebula', 'radial-gradient(circle at 0% 100%, rgba(42, 17, 79, 0.85), rgba(23, 9, 43, 0.9), rgba(11, 6, 18, 0.95))', '0 10px 30px rgba(0,0,0,0.6)', 'rgba(139, 92, 246, 0.4)', 'rgba(139, 92, 246, 0.3)', '#a855f7', 'rgba(139, 92, 246, 0.6)', 'rgba(0,0,0,0.5)', 'rgba(139, 92, 246, 0.15)', 'rgba(139, 92, 246, 0.3)', 'rgba(139, 92, 246, 0.4)', '#ddd6fe', '#c4b5fd', 'rgba(139, 92, 246, 0.3)'],
            ['obsidian', '#050505', '0 20px 60px rgba(0,0,0,0.6)', 'rgba(14, 165, 233, 0.4)', 'rgba(14, 165, 233, 0.3)', '#0284c7', 'rgba(14, 165, 233, 0.6)', '#0a0a0a', 'rgba(14, 165, 233, 0.15)', 'rgba(14, 165, 233, 0.3)', 'rgba(14, 165, 233, 0.4)', '#bae6fd', '#bae6fd', 'rgba(14, 165, 233, 0.3)']
        ];

        let ptCSS = '';
        pThemes.forEach(t => {
            ptCSS += `html[br-p="${t[0]}"]{--p-bg:${t[1]};--p-sh:${t[2]};--p-bd-1:${t[3]};--p-bd-2:${t[4]};--p-bd-f:${t[5]};--p-bd-h:${t[6]};--p-inp-bg:${t[7]};--p-btn-bg:${t[8]};--p-btn-h:${t[9]};--p-inp-bd:${t[10]};--p-inp-c:${t[11]};--p-btn-c:${t[12]};--p-inp-sh:${t[13]}}`;
        });
        ptCSS += `
        html[br-p] .x-box { background: var(--p-bg); border: 1px solid var(--p-bd-1); border-radius: 24px; box-shadow: var(--p-sh); color: #fff; }
        html[br-p] .x-header { background: transparent; border-bottom: 1px solid var(--p-bd-1); padding: 20px 24px; }
        html[br-p] .x-nav { background: transparent; padding: 10px 20px; border-bottom: 1px solid var(--p-bd-1); gap: 8px; }
        html[br-p] .x-nav-item.active { background: var(--p-btn-bg); border-radius: 10px; color: #fff; box-shadow: inset 0 0 0 1px var(--p-bd-2); border-bottom-color: transparent; }
        html[br-p] .x-content { background: transparent; padding: 24px; }
        html[br-p] .x-group { background: transparent; border: var(--km-bw) solid var(--p-bd-1); border-radius: var(--km-rad); padding: 16px; margin-bottom: 16px; }
        html[br-p] .x-input, html[br-p] .x-select { background: var(--p-inp-bg); border: 1px solid var(--p-inp-bd); border-radius: 10px; color: var(--p-inp-c); padding: 10px 14px; transition: background 0.3s, border-color 0.3s, box-shadow 0.3s; }
        html[br-p] .x-input:focus { border-color: var(--p-bd-f); box-shadow: 0 0 0 2px var(--p-inp-sh); }
        html[br-p] .x-btn-save { background: var(--p-btn-bg); color: var(--p-btn-c); border: 1px solid var(--p-bd-2); border-radius: 12px; font-weight: 800; transition: transform 0.2s, background 0.2s, border-color 0.2s, color 0.2s; box-shadow: none; }
        html[br-p] .x-btn-save:hover { background: var(--p-btn-h); border-color: var(--p-bd-h); color: #fff; }
        html[br-p] .x-btn-reset { background: transparent; color: #ff5555; border: 1px solid var(--p-bd-1); border-radius: 10px; transition: transform 0.2s, background 0.2s, border-color 0.2s; }
        html[br-p] .x-footer { background: transparent; border-top: 1px solid var(--p-bd-1); padding: 16px 24px; }`;

        const css = `
        .uix_preloader, .uix_preloaderWrap, #preloader, .page-loader, .globalAction { display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; z-index: -9999 !important; }

        ${[['primary','<color>','#ff3333'],['accent','<color>','#000000'],['border','<color>','#ffffff'],['text-col','<color>','#ffffff'],['sec-text-col','<color>','#aaaaaa'],['bbg-r','<number>',20],['bbg-g','<number>',20],['bbg-b','<number>',25],['tnt-r','<number>',255],['tnt-g','<number>',51],['tnt-b','<number>',51],['l1','<number>',0.5],['l2','<number>',0.5],['l3','<number>',0.5],['rad','<length>','12px'],['bw','<length>','1px']].map(([n,s,v])=>`@property --km-${n}{syntax:"${s}";inherits:true;initial-value:${v}}`).join('')}
        :root { --km-block-bg: var(--km-bbg-r), var(--km-bbg-g), var(--km-bbg-b); --km-tint: var(--km-tnt-r), var(--km-tnt-g), var(--km-tnt-b); --km-dock-bot: 20px; --km-ease: cubic-bezier(0.2, 0.8, 0.2, 1); --km-enter: cubic-bezier(0.2, 0.8, 0.2, 1); --km-danger: #ff5555; --km-success: #4ade80; --km-warning: #ffcc00; --km-info: var(--km-primary); --km-surface: rgba(var(--km-block-bg), 0.95); --km-surface-alt: rgba(var(--km-block-bg), 0.6); --km-bg-galaxy: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeGaussianBlur stdDeviation='1.5'/%3E%3C/filter%3E%3Cg filter='url(%23g)' fill='%23fff' opacity='0.7'%3E%3Ccircle cx='20' cy='20' r='1.5'/%3E%3Ccircle cx='90' cy='40' r='2'/%3E%3Ccircle cx='150' cy='80' r='1'/%3E%3Ccircle cx='40' cy='140' r='2'/%3E%3Ccircle cx='120' cy='180' r='1.5'/%3E%3Ccircle cx='180' cy='130' r='2'/%3E%3C/g%3E%3Cg fill='%23fff' opacity='0.4'%3E%3Ccircle cx='10' cy='10' r='0.5'/%3E%3Ccircle cx='50' cy='100' r='0.5'/%3E%3Ccircle cx='130' cy='70' r='0.5'/%3E%3Ccircle cx='180' cy='30' r='0.5'/%3E%3C/g%3E%3C/svg%3E"); }
        html { background: rgb(var(--km-block-bg)) !important; transition: --km-primary var(--km-speed) var(--km-ease), --km-accent var(--km-speed) var(--km-ease), --km-border var(--km-speed) var(--km-ease), --km-text-col var(--km-speed) var(--km-ease), --km-sec-text-col var(--km-speed) var(--km-ease), --km-bbg-r var(--km-speed) var(--km-ease), --km-bbg-g var(--km-speed) var(--km-ease), --km-bbg-b var(--km-speed) var(--km-ease), --km-tnt-r var(--km-speed) var(--km-ease), --km-tnt-g var(--km-speed) var(--km-ease), --km-tnt-b var(--km-speed) var(--km-ease), --km-l1 var(--km-speed) var(--km-ease), --km-l2 var(--km-speed) var(--km-ease), --km-l3 var(--km-speed) var(--km-ease), --km-rad var(--km-speed) var(--km-ease), --km-bw var(--km-speed) var(--km-ease); }
        body { background: transparent !important; min-height: 100vh; color: var(--km-text-col, inherit); font-family: var(--km-font) !important; touch-action: manipulation; }
        * { -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent; }
        *:focus, *:active { outline: none !important; }
        html:not([br-ready="1"]), html:not([br-ready="1"]) * { transition: none !important; }
        html[br-font="1"], html[br-font="1"] body, html[br-font="1"] .block-container, html[br-font="1"] .message-inner, html[br-font="1"] .p-nav, html[br-font="1"] .p-header, html[br-font="1"] .p-footer, html[br-font="1"] .button, html[br-font="1"] .input, html[br-font="1"] textarea, html[br-font="1"] select, html[br-font="1"] .structItem-title, html[br-font="1"] .bbWrapper, html[br-font="1"] .x-ui, html[br-font="1"] .menu-content, html[br-font="1"] .x-box { font-family: var(--km-font) !important; }
        body::before { content: ""; position: fixed; top: 0; left: 0; width: 100%; height: 100dvh; min-height: 100vh; background: var(--km-bg) no-repeat center center; background-size: cover; z-index: -2; pointer-events: none; transform: translateZ(0); }
        body::after { content: ""; position: fixed; inset: 0; background: url('data:image/svg+xml;utf8,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)" opacity="0.1"/%3E%3C/svg%3E'); z-index: -1; pointer-events: none; opacity: 0.25; display: var(--km-noise); transform: translateZ(0); }

        html.x-theme-transition::view-transition-old(root), html.x-theme-transition::view-transition-new(root) { animation-duration: calc(var(--km-speed) * 2.2); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); mix-blend-mode: normal; }
        @keyframes br-unfold { 0% { opacity: 0; transform: translateY(8px) scale(0.98); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes br-bg-shift { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        @keyframes br-anim-def { 0% { opacity: 0; transform: translateY(18px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes br-anim-spring { 0% { opacity: 0; transform: translateY(35px) scale(0.88); } 55% { opacity: 1; transform: translateY(-8px) scale(1.04); } 80% { transform: translateY(3px) scale(0.99); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes br-anim-zoom { 0% { opacity: 0; transform: scale(0.8) translateY(10px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes br-anim-flip { 0% { opacity: 0; transform: perspective(900px) rotateX(-40deg) translateY(-15px) scale(0.92); } 70% { opacity: 1; transform: perspective(900px) rotateX(6deg) translateY(2px) scale(1.01); } 100% { opacity: 1; transform: perspective(900px) rotateX(0deg) translateY(0) scale(1); } }
        @keyframes br-anim-glitch { 0% { opacity: 0; transform: translateX(-25px) skewX(25deg); filter: hue-rotate(90deg) contrast(1.4); } 30% { opacity: 1; transform: translateX(12px) skewX(-15deg); } 55% { transform: translateX(-6px) skewX(8deg); filter: hue-rotate(-45deg); } 80% { transform: translateX(3px) skewX(-3deg); } 100% { opacity: 1; transform: translateX(0) skewX(0); filter: none; } }
        @keyframes brSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes br-glare { 0% { left: -50%; transform: skewX(-20deg); } 100% { left: 150%; transform: skewX(-20deg); } }
        @keyframes br-cat-run { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        @keyframes br-3d-tumble { 0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); } 25% { transform: rotateX(180deg) rotateY(90deg) rotateZ(45deg); } 50% { transform: rotateX(360deg) rotateY(180deg) rotateZ(135deg); } 75% { transform: rotateX(540deg) rotateY(270deg) rotateZ(225deg); } 100% { transform: rotateX(720deg) rotateY(360deg) rotateZ(360deg); } }

        html[br-rgb="1"] { transition: none !important; }
        .x-ui > .x-box, .x-dock, .x-floating-dock > div, .x-toast-wrap { zoom: var(--km-scale, 1); }
        #z-ov, #z-sheet, #z-fab { zoom: 1 !important; }
        .x-ui svg:not(.x-user-badge):not(.x-keep-fill) path, .x-ui svg:not(.x-user-badge):not(.x-keep-fill) circle, .x-ui svg:not(.x-user-badge):not(.x-keep-fill) rect, .x-ui svg:not(.x-user-badge):not(.x-keep-fill) polyline, .x-ui svg:not(.x-user-badge):not(.x-keep-fill) line, .x-toast-wrap svg path, .x-toast-wrap svg circle, .x-toast-wrap svg polyline { fill: none !important; }
        #x-chat-msgs > div { transition: opacity var(--km-speed); }
        .p-pageWrapper { overflow-x: clip !important; padding-bottom: calc(var(--km-dock-bot) + 80px) !important; background: rgba(var(--km-block-bg, 0,0,0), var(--km-l1)) !important; border-color: transparent !important; transition: background var(--km-speed) var(--km-ease); }
        .u-scrollButtons { bottom: calc(var(--km-dock-bot) + 80px) !important; z-index: 99998 !important; transition: bottom var(--km-speed); }
        .p-nav { background: linear-gradient(180deg, rgba(var(--km-tint),0.95) 0%, rgba(var(--km-tint),0) 100%) !important; border-color: transparent; box-shadow: none; backdrop-filter: none !important; }
        .menu-separator { display: none !important; }

        :root { --c-bg: var(--km-block-bg); --c-alpha: var(--km-l2); --c-blur: none; }
        .uix_extendedFooter, .p-footer { --c-bg: var(--km-block-bg); --c-alpha: var(--km-l1); }
        :where(.block-container:not(.uix_extendedFooter *):not(.p-footer *), .widget-container .widget, .pageNav-page, .p-body-page--redirect, .p-body-page--redirect .block, .message) { --c-bg: var(--km-block-bg); --c-alpha: var(--km-l2); }
        ${SEL.popups} { --c-bg: var(--km-block-bg); --c-alpha: var(--km-l3); transform-origin: top center; animation: var(--km-popup-anim); }

        :is(${SEL.main}, ${SEL.popups}, .message) {
            background: var(--b-bg, rgba(var(--c-bg), var(--c-alpha))) !important;
            border: 1px solid transparent !important;
            border-top: var(--b-brd-t, 1px solid transparent) !important;
            border-radius: var(--km-rad) !important;
            box-shadow: var(--b-shadow, inset 0 1px 0 rgba(255,255,255,0.05), inset 0 0 0 var(--km-bw, 1px) var(--km-border, #ffffff)) !important;
            backdrop-filter: var(--b-blur, none) !important;
            -webkit-backdrop-filter: var(--b-blur, none) !important;
            background-size: var(--b-size, auto) !important;
            transition: background var(--km-speed) var(--km-ease), box-shadow var(--km-speed) var(--km-ease), border-radius var(--km-speed) var(--km-ease), backdrop-filter var(--km-speed) var(--km-ease);
        }

        .template-thread_view .message-inner, .template-member_view .messageSimple { background: transparent !important; box-shadow: none !important; }
        .template-thread_view .message, .template-member_view .messageSimple { border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important; background: rgba(var(--km-block-bg, 0,0,0), var(--km-l2)) !important; }
        .template-thread_view .message:last-child, .template-member_view .messageSimple:last-child { border-bottom: none !important; }
        .message-cell--user { background: linear-gradient(to bottom, rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.1)) 0%, rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.1)) calc(100% - 25px), rgba(var(--km-block-bg, 0,0,0), 0) 100%) !important; border-bottom: none !important; border-top-left-radius: var(--km-rad) !important; border-top-right-radius: var(--km-rad) !important; background-clip: padding-box !important; }
        .actionBar-set, .message-attribution-opposite { background: transparent !important; border: none !important; box-shadow: none !important; padding: 0 !important; }
        .actionBar-action, .message-attribution-opposite a { background: transparent !important; transition: all var(--km-speed) var(--km-ease) !important; border-radius: 8px !important; border: none !important; padding: 6px 10px !important; color: #777 !important; opacity: 0.8 !important; }
        .actionBar-action > i:only-child, .message-attribution-opposite a > i:only-child { display: inline-block !important; transition: transform var(--km-speed); }
        @media (hover: hover) { .actionBar-action:hover, .message-attribution-opposite a:hover { background: rgba(255,255,255,0.03) !important; color: var(--km-primary) !important; opacity: 1 !important; transform: translateY(-1px); box-shadow: none !important; text-decoration: none !important; } }
        .actionBar-action:active, .message-attribution-opposite a:active { transform: scale(0.95); background: color-mix(in srgb, var(--km-primary) 10%, transparent) !important; color: var(--km-primary) !important; opacity: 1 !important; }

        ${SEL.trans} { background: transparent !important; border-color: transparent; box-shadow: none; }

        .bbCodeBlock { background: linear-gradient(90deg, color-mix(in srgb, var(--km-primary) 12%, rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.3))), rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.1))) !important; border: 1px solid rgba(255,255,255,0.05) !important; border-left: 4px solid var(--km-primary) !important; border-radius: 12px !important; box-shadow: 0 4px 15px rgba(0,0,0,0.2) !important; transition: all var(--km-speed) var(--km-ease); overflow: hidden; backdrop-filter: var(--b-blur, none) !important; -webkit-backdrop-filter: var(--b-blur, none) !important; }
        .bbCodeBlock-title { background: rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.2)) !important; border-bottom: 1px solid color-mix(in srgb, var(--km-primary) 20%, rgba(255,255,255,0.05)) !important; padding: 8px 14px !important; font-size: 12px !important; font-weight: 800; color: var(--km-primary) !important; text-transform: none !important; letter-spacing: 0.3px; }
        .bbCodeBlock-title a { color: var(--km-primary) !important; text-transform: none !important; }
        .bbCodeBlock-content { background: transparent !important; font-style: italic; color: var(--km-text-col, #cbd5e1); }

        html body .memberHeader { background-color: rgba(var(--km-block-bg, 0,0,0), var(--km-l2)) !important; border: 1px solid rgba(255,255,255,0.05) !important; border-bottom: none !important; border-radius: var(--km-rad) !important; overflow: visible !important; clip-path: none !important; }
        html body .memberTooltip, html body .memberTooltip-header { background-color: rgba(var(--km-block-bg, 0,0,0), var(--km-l3)) !important; border: 1px solid rgba(255,255,255,0.05) !important; border-bottom: none !important; border-radius: var(--km-rad) !important; overflow: visible !important; clip-path: none !important; }
        html body .memberHeader:not([style*="background-image"]) { background: linear-gradient(to bottom, rgba(var(--km-block-bg, 0,0,0), var(--km-l2)) 0%, rgba(var(--km-block-bg, 0,0,0), var(--km-l2)) calc(100% - 25px), rgba(var(--km-block-bg, 0,0,0), 0) 100%) !important; }
        html body .memberTooltip-header:not([style*="background-image"]) { background: linear-gradient(to bottom, rgba(var(--km-block-bg, 0,0,0), var(--km-l3)) 0%, rgba(var(--km-block-bg, 0,0,0), var(--km-l3)) calc(100% - 25px), rgba(var(--km-block-bg, 0,0,0), 0) 100%) !important; }
        .memberHeader-main { background-color: transparent !important; border-radius: var(--km-rad) var(--km-rad) 0 0 !important; overflow: visible !important; clip-path: none !important; }
        .profileHeader-cover { background-color: transparent !important; border-radius: var(--km-rad) var(--km-rad) 0 0 !important; overflow: hidden; }
        .memberHeader-content { background-color: transparent !important; }

        html body .block-filterBar, html body .structItem.structItem--quickCreate { background: transparent !important; border: none !important; box-shadow: none !important; }
        .filterBar-menuTrigger { background: var(--b-bg, rgba(var(--km-block-bg, 0,0,0), var(--km-l2))) !important; background-size: var(--b-size, auto) !important; backdrop-filter: var(--b-blur, none) !important; -webkit-backdrop-filter: var(--b-blur, none) !important; border-radius: var(--km-rad) !important; border: none !important; box-shadow: var(--b-shadow, none) !important; }
        .structItem--quickCreate .inputGroup { background: var(--in-bg, rgba(var(--km-tint), calc(var(--km-l3) * 0.5))) !important; background-size: var(--in-sz, auto) !important; backdrop-filter: var(--in-blur, none) !important; -webkit-backdrop-filter: var(--in-blur, none) !important; border: var(--in-brd, 1px solid transparent) !important; box-shadow: var(--in-sh, none) !important; border-radius: var(--km-rad) !important; overflow: hidden !important; transition: background var(--km-speed) var(--km-ease), border-color var(--km-speed) var(--km-ease), box-shadow var(--km-speed) var(--km-ease) !important; }
         html body .structItem--quickCreate .inputGroup .input, html body .structItem--quickCreate .inputGroup .inputGroup-text { background: transparent !important; border: none !important; box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; border-radius: 0 !important; }
        .node, .block-body { background: transparent !important; border: none !important; box-shadow: none !important; border-radius: 0 !important; }
        .block-header { border-radius: var(--km-rad) var(--km-rad) 0 0 !important; background: transparent !important; border-bottom: 1px solid rgba(255,255,255,0.1) !important; }
        .structItem, .node-body { border-bottom: 1px solid rgba(255,255,255,0.05) !important; transition: transform 0.25s var(--km-ease), background-color 0.25s var(--km-ease) !important; }
         @media (hover: hover) { .structItem:hover, .node-body:hover { transform: translateX(4px); background-color: color-mix(in srgb, var(--km-primary) 6%, rgba(255,255,255,0.02)) !important; } }
        .structItem:last-child, .node-body:last-child { border-bottom: none !important; }
        .block-minorHeader, .structItemContainer-groupHeader { background: rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.1)) !important; border: 1px solid rgba(255,255,255,0.08) !important; border-radius: var(--km-rad) !important; }
        .structItem.is-deleted { background: linear-gradient(90deg, rgba(255,50,50,0.15) 0%, transparent 100%) !important; border-left: 4px solid #ff5555 !important; opacity: 0.9; }
        .structItem.is-deleted .structItem-title a { color: #ff5555 !important; text-decoration: line-through; }
        html[data-lazy="1"] .structItem { transition: opacity 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow var(--km-speed) var(--km-ease); }
        html[data-lazy="1"] .structItem:not(.x-lazy-loaded) { opacity: 0; transform: translateY(15px); }
        .x-lazy-loaded { opacity: 1; transform: translateY(0); }

        :is(.offCanvasMenu-linkHolder, .menu-linkRow, .menu-link) { border-radius: var(--km-rad) !important; background: var(--ml-bg, color-mix(in srgb, var(--km-primary) 12%, rgba(255,255,255,0.07))) !important; border: 1px solid var(--ml-bc, color-mix(in srgb, var(--km-primary) 25%, transparent)) !important; box-shadow: var(--ml-sh, none) !important; z-index: var(--ml-z, 1) !important; transition: background var(--km-speed) ease, box-shadow var(--km-speed) ease !important; }
        :is(.offCanvasMenu-linkHolder, .menu-linkRow, .menu-link):hover, :is(.offCanvasMenu-linkHolder, .menu-linkRow, .menu-link):active { --ml-bg: color-mix(in srgb, var(--km-primary) 25%, rgba(255,255,255,0.1)); --ml-bc: color-mix(in srgb, var(--km-primary) 60%, transparent); --ml-sh: 0 4px 12px rgba(0,0,0,0.3); --ml-z: 2; }

        :is(.input:not(.structItem--quickCreate .input), select:not(.x-select), .textarea, .fr-box.fr-basic .fr-element) {
            color: var(--km-text-col, #fff) !important;
            font-family: var(--km-font) !important;
            background: var(--in-bg, rgba(var(--km-tint), calc(var(--km-l3) * 0.5))) !important;
            background-size: var(--in-sz, auto) !important;
            backdrop-filter: var(--in-blur, none) !important;
            -webkit-backdrop-filter: var(--in-blur, none) !important;
            border: var(--in-brd, 1px solid transparent) !important;
            box-shadow: var(--in-sh, none) !important;
            border-radius: var(--km-rad) !important;
            transition: background var(--km-speed) var(--km-ease), border-color var(--km-speed) var(--km-ease), box-shadow var(--km-speed) var(--km-ease) !important;
        }

        .fr-box.fr-basic, .fr-box.fr-basic .fr-wrapper { background: transparent !important; border-color: transparent !important; box-shadow: none !important; }
        ::placeholder { color: rgba(255,255,255,0.4) !important; font-weight: 500; }

        .buttonGroup { display: inline-flex; gap: 0 !important; border-radius: var(--km-rad) !important; border: none !important; }
        .buttonGroup .button { background: transparent !important; box-shadow: none !important; border-radius: 0 !important; margin: 0 !important; border: none !important; border-right: 1px solid rgba(255,255,255,0.1) !important; }
        .buttonGroup .button:first-child { border-radius: var(--km-rad) 0 0 var(--km-rad) !important; }
        .buttonGroup .button:last-child { border-right: none !important; border-radius: 0 var(--km-rad) var(--km-rad) 0 !important; }
        .buttonGroup .button:first-child:last-child { border-radius: var(--km-rad) !important; }
        .buttonGroup .button::before, .buttonGroup .button::after { display: none !important; }
        .buttonGroup .button:hover { background: rgba(255,255,255,0.1) !important; transform: none !important; box-shadow: none !important; filter: none !important; }

        .button--icon, .button--link { border-radius: var(--km-rad) !important; }
        .button, .button--primary, .button--cta, .pageNav-page, .pageNav-jump, .pageNavSimple-el, .button--icon, .button--link { position: relative; text-decoration: none !important; display: inline-flex; align-items: center; justify-content: center; z-index: 1; }
        .button, .button--primary, .button--cta, .button--icon, .button--link { transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
        .button:not(.buttonGroup .button):hover, .button--primary:not(.buttonGroup .button):hover, .button--cta:not(.buttonGroup .button):hover, .button--icon:hover, .button--link:hover { transform: scale(1.02); box-shadow: 0 8px 20px rgba(0,0,0,0.3); z-index: 2; filter: brightness(1.15); }
        .button:not(.buttonGroup .button):active, .button--primary:not(.buttonGroup .button):active, .button--cta:not(.buttonGroup .button):active, .button--icon:active, .button--link:active { transform: scale(0.98); filter: brightness(0.9); }

        :is(.button:not(.buttonGroup .button), .buttonGroup, .button--primary:not(.buttonGroup .button), .button--cta:not(.buttonGroup .button)) {
            background: var(--btn-bg, transparent) !important;
            background-size: var(--btn-sz, auto) !important;
            backdrop-filter: var(--btn-blur, none) !important;
            -webkit-backdrop-filter: var(--btn-blur, none) !important;
            border-color: transparent !important;
            color: #fff !important;
            box-shadow: var(--btn-sh) !important;
            text-shadow: var(--btn-tsh, none) !important;
            border-radius: var(--km-rad) !important;
            animation: var(--btn-anim, none);
        }

        .label {
            opacity: 1 !important;
            text-shadow: var(--lbl-tsh, none) !important;
            transition: transform var(--km-speed), background-color var(--km-speed), box-shadow var(--km-speed);
            background-image: var(--lbl-img, none) !important;
            background-size: var(--lbl-sz, auto) !important;
            backdrop-filter: var(--lbl-blur, none) !important;
            -webkit-backdrop-filter: var(--lbl-blur, none) !important;
            border: 1px solid transparent !important;
            box-shadow: var(--lbl-sh, none) !important;
            border-radius: calc(var(--km-rad) * 0.5) !important;
        }

        .avatar {
            background: var(--av-bg, transparent) !important;
            background-size: var(--av-sz, auto) !important;
            backdrop-filter: var(--av-blur, none) !important;
            -webkit-backdrop-filter: var(--av-blur, none) !important;
            border-color: transparent !important;
            box-shadow: var(--av-sh, none) !important;
            border-radius: 50% !important;
            position: relative;
            overflow: hidden;
        }
        .avatar img { border-radius: 50% !important; padding: 2px !important; box-sizing: border-box !important; position: relative; z-index: 2; }
        .message-avatar-wrapper .message-avatar-online { z-index: 5 !important; }

        .userBanner { border-radius: 100px !important; border-color: transparent !important; background-image: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(0,0,0,0.15) 100%) !important; box-shadow: inset 0 1px 1px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(0,0,0,0.2), 0 3px 6px rgba(0,0,0,0.3) !important; text-shadow: 0 1px 2px rgba(0,0,0,0.6) !important; font-weight: 800 !important; letter-spacing: 0.5px; transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.2s, box-shadow 0.2s; }
        @media (hover: hover) { .userBanner:hover { transform: translateY(-1px); filter: brightness(1.1); box-shadow: inset 0 1px 2px rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.2), 0 5px 12px rgba(0,0,0,0.4) !important; } }

        .x-dock {
            position: fixed;
            bottom: calc(var(--km-dock-bot) + env(safe-area-inset-bottom));
            left: 50%;
            transform: translateX(-50%);
            height: 56px;
            display: flex;
            align-items: center;
            gap: 8px;
            z-index: 99999;
            width: max-content;
            max-width: 90vw;
            overflow-x: auto;
            scrollbar-width: none;
            transition: transform var(--km-speed) var(--km-ease);
            background: var(--dk-bg, rgba(20,20,25,var(--km-l3)));
            backdrop-filter: var(--dk-blur, none);
            -webkit-backdrop-filter: var(--dk-blur, none);
            border: var(--dk-brd, 1px solid transparent);
            border-radius: 50px;
            box-shadow: var(--dk-sh, none);
            padding: 0 8px;
            background-size: var(--dk-sz, auto);
        }
        .x-dock.hide { transform: translate(-50%, 150%); }
        :is(.x-dock, .x-gal-cats, .x-nav, .x-b-nav-row)::-webkit-scrollbar { height: 3px; }
        :is(.x-dock, .x-gal-cats, .x-nav, .x-b-nav-row)::-webkit-scrollbar-track { background: transparent; }
        :is(.x-dock, .x-gal-cats, .x-nav, .x-b-nav-row)::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        :is(.x-dock, .x-gal-cats, .x-nav, .x-b-nav-row):hover::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); }
        .x-dock-item { height: 40px; padding: 0 16px; display: flex; align-items: center; text-decoration: none; transition: var(--km-speed); white-space: nowrap; position: relative; overflow: hidden; }
        .x-dock-txt { font: 800 13px var(--km-font); background: linear-gradient(90deg, #cce4ff 0%, #ffffff 50%, #cce4ff 100%); background-size: 200% auto; display: inline-block; -webkit-background-clip: text; -webkit-text-fill-color: transparent; transition: var(--km-speed); position: relative; z-index: 2; }
        .x-dock-gear { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--km-primary); transition: var(--km-speed); border-radius: 50% !important; flex-shrink: 0; position: relative; overflow: hidden; }
        .x-dock-gear svg { width: 24px; height: 24px; transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); fill: none !important; }
        .x-dock-gear img { transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); }
        .x-dock-gear:hover svg, .x-dock-gear:hover img { transform: scale(1.15); }
        .x-dock-gear svg * { fill: none !important; }

        :is(.x-dock-item, .x-dock-gear) { background: var(--dki-bg, transparent); border: var(--dki-brd, none); border-radius: 40px; color: var(--dki-c, inherit); }
        :is(.x-dock-item:hover, .x-dock-gear:hover, .x-active-dock) { background: var(--dka-bg, var(--km-primary)); border-color: var(--dka-bc, transparent); box-shadow: var(--dka-sh, none); transform: var(--dka-tr, translateY(-2px)); color: var(--dka-c, #fff); animation: var(--dka-anim, none); background-size: var(--dka-sz, auto); }
        .x-dock-item.x-active-dock .x-dock-txt, :is(.x-dock-item:hover .x-dock-txt, .x-dock-gear:hover) { color: var(--dkt-c, #fff); -webkit-text-fill-color: var(--dkt-c, #fff); font-weight: 800; text-shadow: var(--dkt-tsh, none); }

        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: rgba(0,0,0,0.25); }
        ::-webkit-scrollbar-thumb { background: var(--sc-bg, color-mix(in srgb, var(--km-primary) 75%, rgba(255,255,255,0.1))); background-size: var(--sc-sz, auto); border: var(--sc-brd, none); border-radius: 8px; box-shadow: var(--sc-sh, none); transition: filter 0.2s ease; }
        ::-webkit-scrollbar-thumb:hover { filter: brightness(1.2); }

        .tabs, .block-tabHeader.tabs, .pageNav, .pageNavSimple { background: rgba(var(--km-block-bg, 0,0,0), calc(var(--km-l2) + 0.1)) !important; border: var(--km-bw) solid color-mix(in srgb, var(--km-border) 30%, transparent) !important; border-radius: var(--km-rad) !important; box-shadow: 0 5px 15px rgba(0,0,0,0.3) !important; }
        .pageNav-main { background: transparent !important; border: none !important; }
        .tabs-tab, .pageNav-page, .pageNav-jump, .pageNavSimple-el { background: var(--tb-bg, transparent) !important; border: var(--tb-brd, 1px solid transparent) !important; border-radius: calc(var(--km-rad) * 0.7) !important; box-shadow: none !important; color: var(--tb-col, var(--km-sec-text-col, #888)) !important; font-weight: var(--tb-fw, normal) !important; transition: 0.2s !important; }
        .tabs-tab:hover, .pageNav-page:hover, .pageNav-jump:hover, .pageNavSimple-el:hover { --tb-bg: color-mix(in srgb, var(--km-primary) 12%, rgba(255,255,255,0.05)); --tb-col: var(--km-text-col, #fff); transform: translateY(-1px) !important; }
        .tabs-tab.is-active, .pageNav-page.pageNav-page--current, .pageNavSimple-el.pageNavSimple-el--current { --tb-bg: color-mix(in srgb, var(--km-primary) 25%, transparent); --tb-brd: 1px solid color-mix(in srgb, var(--km-primary) 50%, transparent); --tb-col: var(--km-text-col, #fff); --tb-fw: 900; }

        .x-btn-cyan { background:color-mix(in srgb, var(--km-info) 15%, transparent); color:var(--km-info); border:1px solid var(--km-info); }
        .x-btn-red { background:color-mix(in srgb, var(--km-danger) 15%, transparent); color:var(--km-danger); border:1px solid var(--km-danger); }
        .x-btn-yel { background:color-mix(in srgb, var(--km-warning) 15%, transparent); color:var(--km-warning); border:1px solid var(--km-warning); }
        .x-btn-grn { background:color-mix(in srgb, var(--km-success) 15%, transparent); color:var(--km-success); border:1px solid var(--km-success); }
        .x-btn-outline { background:color-mix(in srgb, var(--km-primary) 5%, transparent);border:1px solid color-mix(in srgb, var(--km-primary) 20%, transparent);border-radius:10px;color:var(--km-text-col,#fff);font-size:10px;font-weight:800;transition:all 0.3s;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(0,0,0,0.2);cursor:pointer; }
        .x-btn-outline:not(.active):hover { background:var(--km-primary);border-color:transparent;transform:scale(1.02);color:#fff; }
        .x-btn-outline.active { background:var(--km-primary);border-color:transparent;color:#fff; }
        .x-btn-icon-red { width:34px;height:34px;font-size:14px;background:color-mix(in srgb, var(--km-danger) 10%, transparent);color:var(--km-danger);border:none;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:0.2s; }
        .x-btn-icon-red:hover { background:var(--km-danger);color:#fff; }
        .x-btn-icon-yellow { width:36px;height:36px;background:color-mix(in srgb, var(--km-warning) 10%, transparent);color:var(--km-warning);border:none;border-radius:10px;cursor:pointer;transition:0.2s;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:14px; }
        .x-btn-icon-yellow:hover { background:var(--km-warning);color:#000; }
        .x-upload-btn { background: color-mix(in srgb, var(--km-surface-alt) 50%, transparent); border: 1px dashed color-mix(in srgb, var(--km-border) 20%, transparent); padding: 14px; border-radius: 10px; text-align: center; font-size: 12px; color: var(--km-sec-text-col); cursor: pointer; width: 100%; transition: var(--km-speed); display: flex; align-items: center; justify-content: center; gap: 8px; }
        .x-upload-btn:hover { background: color-mix(in srgb, var(--km-primary) 15%, transparent); border-color: var(--km-primary); color: var(--km-primary); }
        .x-rand-btn { display:inline-flex; align-items:center; gap:8px; padding:6px 12px; background:linear-gradient(135deg, var(--km-primary), var(--km-accent)); color:#fff; border-radius:10px; font-size:10px; font-weight:800; cursor:pointer; text-transform:uppercase; transition:var(--km-speed); border:1px solid color-mix(in srgb, var(--km-border) 20%, transparent); box-shadow:0 4px 10px rgba(var(--km-tint), 0.3); user-select:none; }
        .x-rand-btn:hover { transform:scale(1.02); box-shadow:0 6px 15px rgba(var(--km-tint), 0.5); }
        .x-undo-btn { display:none; align-items:center; gap:4px; padding:6px 10px; background:color-mix(in srgb, var(--km-primary) 5%, transparent); color:var(--km-sec-text-col); border-radius:10px; font-size:10px; font-weight:800; cursor:pointer; text-transform:uppercase; transition:var(--km-speed); border:1px solid color-mix(in srgb, var(--km-primary) 10%, transparent); user-select:none; }
        .x-undo-btn:hover { background:color-mix(in srgb, var(--km-danger) 20%, transparent); color:#fff; border-color:var(--km-danger); }
        .x-undo-btn.show { display:inline-flex; animation: br-unfold 0.3s var(--km-ease) backwards; }
        .x-btn-cur { height:42px; font-size:11px; display:flex; align-items:center; justify-content:center; flex:1; text-transform:uppercase; letter-spacing:0.5px; }
        .x-cat-btn { flex: 0 0 auto; position: relative; padding: 6px 12px; background: color-mix(in srgb, var(--km-surface-alt) 50%, transparent); border-radius: 10px; font-size: 11px; font-weight: 700; color: var(--km-sec-text-col); cursor: pointer; white-space: nowrap; transition: 0.3s; border: 1px solid color-mix(in srgb, var(--km-border) 10%, transparent); overflow: hidden; }
        .x-cat-btn:hover { color: var(--km-text-col); background: color-mix(in srgb, var(--km-surface-alt) 80%, transparent); border-color: color-mix(in srgb, var(--km-border) 20%, transparent); }
        .x-cat-btn.active { color: #fff; background: color-mix(in srgb, var(--km-primary) 15%, transparent); border-color: color-mix(in srgb, var(--km-primary) 40%, transparent); text-shadow: 0 0 8px color-mix(in srgb, var(--km-primary) 80%, transparent); }
        .x-cat-btn.active::after { content: ""; position: absolute; bottom: 0; left: 0; width: 100%; height: 2px; background: linear-gradient(90deg, transparent, var(--km-primary), transparent); animation: br-cat-run 1.5s infinite linear; pointer-events: none; }

        .sig-item-btn:hover { background:var(--km-primary); color:#fff; transform:scale(1.02); }
        .sig-edit-btn:hover { background:var(--km-warning); color:#000; }
        .sig-del-btn:hover, .x-link-del:hover { background:var(--km-danger); color:#fff; }
        .x-chat-act { transition:0.2s; display:inline-block; }
        .x-chat-act:active { transform:scale(0.95); filter:brightness(1.2); }
        @media(hover:hover) { .x-chat-act:hover { transform:scale(1.15); filter:brightness(1.5) drop-shadow(0 0 5px currentColor); } }
        .x-msg-bubble:hover .x-chat-acts { opacity:1 !important; visibility:visible !important; }

        .x-ui { position: fixed; inset: 0; background: rgba(0,0,0,0.3); z-index: 100000; display: flex; align-items: center; justify-content: center; padding: 15px; box-sizing: border-box; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity var(--km-speed) var(--km-ease), backdrop-filter var(--km-speed) var(--km-ease), -webkit-backdrop-filter var(--km-speed) var(--km-ease), visibility 0s linear var(--km-speed); backdrop-filter: blur(0px); -webkit-backdrop-filter: blur(0px); }
        .x-ui.active { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity var(--km-speed) var(--km-ease), backdrop-filter var(--km-speed) var(--km-ease), -webkit-backdrop-filter var(--km-speed) var(--km-ease), visibility 0s linear 0s; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
        .x-ui:not(.active) * { animation-play-state: paused !important; }
        .x-box { width: clamp(300px, 95vw, 750px); height: auto; min-height: fit-content; max-height: 90vh; max-height: 90dvh; background: var(--km-surface); border: 1px solid rgba(255,255,255,0.05); border-radius: 24px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 40px 80px rgba(0,0,0,0.6), 0 10px 30px rgba(0,0,0,0.5); transform: scale(0.92) translateY(15px); opacity: 0; transition: transform var(--km-speed) var(--km-enter), opacity var(--km-speed) var(--km-enter); backdrop-filter: var(--km-filter); -webkit-backdrop-filter: var(--km-filter); margin: auto; }
        .x-ui.active .x-box { transform: scale(1) translateY(0); opacity: 1; animation: var(--km-popup-anim, none); }
        .overlay-container { background: rgba(0,0,0,0.3) !important; backdrop-filter: blur(4px) !important; -webkit-backdrop-filter: blur(4px) !important; transition: opacity var(--km-speed) var(--km-ease); -webkit-overflow-scrolling: touch; }
         html { scrollbar-gutter: stable; }
         html.is-modalOpen body, html.is-modalOpen .p-navSticky, html.is-modalOpen .p-pageWrapper { padding-right: 0 !important; margin-right: 0 !important; }
        .offCanvasMenu-backdrop { background: rgba(0,0,0,0.5) !important; backdrop-filter: blur(4px) !important; -webkit-backdrop-filter: blur(4px) !important; transition: opacity var(--km-speed) var(--km-ease); }
        .offCanvasMenu-content { animation: none !important; border-radius: 0 var(--km-rad) var(--km-rad) 0 !important; transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) !important; }
        .overlay-container .overlay { font-family: var(--km-font) !important; max-height: 90vh !important; }
        .overlay-container .overlay-content { background: transparent !important; border: none !important; overflow-y: auto !important; overscroll-behavior: contain; scrollbar-width: thin; }
        .overlay-container .block-container, .overlay-container .block-body, .dataList-cell, .dataList-row, .block-row { background: transparent !important; border-color: rgba(255,255,255,0.05) !important; box-shadow: none !important; }
        .overlay-container .overlay-title { background: transparent !important; color: var(--km-text-col, #fff) !important; border-bottom: 1px solid rgba(255,255,255,0.03) !important; font-weight: 800 !important; padding: 15px 20px !important; }
        .overlay-container .overlay-titleCloser { color: var(--km-sec-text-col, #888) !important; transition: 0.3s !important; }
        .overlay-container .overlay-titleCloser:hover { color: var(--km-primary) !important; background: transparent !important; transform: scale(1.1); }
        .overlay-container .block-footer { background: transparent !important; border-top: 1px solid rgba(255,255,255,0.03) !important; padding: 15px 20px !important; }
        .overlay-container .formRow { background: transparent !important; border: none !important; margin: 0 !important; border-bottom: 1px solid rgba(255,255,255,0.02) !important; }
        .overlay-container .formRow > dt { background: transparent !important; border: none !important; font-weight: 600 !important; color: var(--km-sec-text-col, #aaa) !important; padding-right: 15px !important; }
        .overlay-container .formRow > dd { background: transparent !important; border: none !important; }
        .overlay-container .formInfoRow { background: transparent !important; color: var(--km-sec-text-col, #aaa) !important; }
         select option { color: #fff !important; background: rgb(var(--km-block-bg, 0,0,0)) !important; }
        .menu, .menu--structural, .fr-popup, .p-quickSearch, .ac_results, .offCanvasMenu, .select2-container--open, .select2-dropdown { z-index: 100050 !important; }
        .menu-content, .overlay-content, .x-content, .select2-results__options { overscroll-behavior: contain; }
        .select2-search--dropdown { background: transparent !important; padding: 10px !important; }
        .select2-search__field { background: rgba(var(--km-block-bg, 0,0,0), 0.2) !important; border: 1px solid rgba(255,255,255,0.1) !important; color: #fff !important; border-radius: var(--km-rad) !important; outline: none !important; }
        .ac_results li:hover, .select2-results__option--highlighted { background: color-mix(in srgb, var(--km-primary) 30%, transparent) !important; color: #fff !important; border-radius: var(--km-rad) !important; }
        .menu-content, .offCanvasMenu-content { max-height: 80vh; overflow-y: auto; scrollbar-width: thin; }

        .x-header { display: flex; align-items: center; justify-content: space-between; padding: clamp(12px, 3vw, 20px) clamp(16px, 4vw, 24px); border-bottom: 1px solid rgba(255,255,255,0.03); background: var(--km-surface-alt); }
        .x-title { font-size: 15px; font-weight: 800; color: var(--km-text-col, #fff); display: flex; align-items: center; gap: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
        .x-btn-close { width: 32px; height: 32px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; color: var(--km-sec-text-col, #aaa); display: flex; align-items: center; justify-content: center; font-size: 14px; cursor: pointer; transition: all var(--km-speed) var(--km-ease); box-shadow: 0 2px 5px rgba(0,0,0,0.2); }
        @media (hover: hover) { .x-btn-close:hover { background: color-mix(in srgb, var(--km-danger) 15%, transparent); color: var(--km-danger); border-color: color-mix(in srgb, var(--km-danger) 30%, transparent); transform: rotate(90deg) scale(1.1); box-shadow: 0 5px 15px color-mix(in srgb, var(--km-danger) 20%, transparent); } }
        .x-btn-close:active { transform: scale(0.95); background: var(--km-danger); color: #fff; border-color: transparent; }
        .x-nav { display: flex; padding: 15px 10px 0; gap: 4px; background: transparent; border-bottom: 1px solid rgba(255,255,255,.05); overflow-x: auto; scrollbar-width: none; width: 100%; box-sizing: border-box; flex-shrink: 0; }
        .x-nav-item { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 10px 2px; color: var(--km-sec-text-col, #666); font-weight: 800; cursor: pointer; font-size: 10px; transition: all .3s ease; border: 1px solid transparent; border-bottom: 2px solid transparent; flex: 1 0 auto; min-width: 52px; text-transform: uppercase; text-align: center; box-sizing: border-box; position: relative; overflow: hidden; }
        .x-nav-item.active { color: #fff; box-shadow: inset 0 0 0 1px var(--km-primary); border-bottom-color: transparent; border-radius: 10px; background: rgba(255,255,255,.05); }
        .x-nav-item.active::after { content: ""; position: absolute; bottom: 0; left: 0; width: 100%; height: 2px; background: linear-gradient(90deg, transparent, var(--km-primary), transparent); animation: br-cat-run 1.5s infinite linear; pointer-events: none; }
        .x-content { flex: 1; min-height: 0; padding: clamp(16px, 4vw, 24px); overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; background: transparent; overflow-x: hidden; }
        .x-tab-content { display: none; }
        .x-tab-content.active { display: block; animation: br-unfold calc(var(--km-speed) * 0.8) var(--km-ease) backwards; }
        .x-b-content.active { animation: br-unfold var(--km-speed) var(--km-enter) backwards; }
        @media (min-width: 650px) { .x-tab-content.active:not(.x-b-content) { column-count: 2; column-gap: 16px; } }
        :is(#x-tab-1,#x-tab-2,#x-tab-3,#x-tab-4,#x-tab-5,#x-tab-6).active > div { animation: brGroupCasc 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
        @keyframes brGroupCasc { 0% { opacity: 0; transform: translateY(10px); } 100% { opacity: 1; transform: translateY(0); } }
        ${Array.from({length:10},(_,i)=>`.x-tab-content.active>div:nth-child(${i+1}){animation-delay:${((i+1)*0.05).toFixed(2)}s}`).join('')}

        .x-group { background: color-mix(in srgb, var(--km-surface-alt) 85%, transparent); border: var(--km-bw) solid var(--km-border); border-radius: var(--km-rad); padding: 16px; margin-bottom: 16px; box-shadow: 0 8px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05); transition: background var(--km-speed), border-color var(--km-speed); break-inside: avoid; page-break-inside: avoid; }
        .x-lbl { font-size: 11px; font-weight: 800; color: var(--km-sec-text-col, #666); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; display: block; }
        .x-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
        .x-row:last-child { margin-bottom: 0; }
        .x-txt { font-size: 13px; font-weight: 600; color: var(--km-text-col, #ddd); }
        .x-range { -webkit-appearance: none; width: 100%; height: 8px; border-radius: 10px; background: rgba(0,0,0,0.4); margin: 0; padding: 0; cursor: pointer; border: 1px solid rgba(255,255,255,0.05); position: relative; outline: none; background-image: linear-gradient(90deg, var(--km-primary), var(--km-accent)); background-size: 0% 100%; background-repeat: no-repeat; transition: box-shadow 0.2s; box-shadow: inset 0 1px 3px rgba(0,0,0,0.8); }
        .x-range:hover { box-shadow: inset 0 1px 3px rgba(0,0,0,0.8), 0 0 8px color-mix(in srgb, var(--km-primary) 30%, transparent); }
        .x-range::-webkit-slider-thumb { -webkit-appearance: none; height: 20px; width: 20px; border-radius: 50%; background: #fff; cursor: ew-resize; box-shadow: 0 2px 8px rgba(0,0,0,0.6), 0 0 0 4px color-mix(in srgb, var(--km-primary) 30%, transparent); transition: 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); border: 2px solid var(--km-primary); position: relative; z-index: 2; }
        .x-range::-webkit-slider-thumb:hover { transform: scale(1.15); box-shadow: 0 2px 10px rgba(0,0,0,0.6), 0 0 0 6px color-mix(in srgb, var(--km-primary) 40%, transparent); }
        .x-range::-webkit-slider-thumb:active { transform: scale(0.95); box-shadow: 0 0 20px var(--km-primary); background: var(--km-primary); border-color: #fff; }

        .x-input-wrap { display: flex; flex-direction: column; gap: 8px; width: 100%; min-width: 0; }
        .x-input, .x-select { background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.05); box-shadow: inset 0 2px 5px rgba(0,0,0,0.3); color: var(--km-text-col, #fff); padding: 10px 14px; border-radius: 10px; font-size: 13px; width: 100%; outline: none !important; transition: all var(--km-speed) var(--km-ease); -webkit-tap-highlight-color: transparent; box-sizing: border-box !important; min-width: 0; }
        .x-select { cursor: pointer; }
        .x-input:focus, .x-select:focus { background: rgba(0,0,0,0.4); border-color: var(--km-primary) !important; box-shadow: 0 0 0 3px color-mix(in srgb, var(--km-primary) 20%, transparent), inset 0 2px 5px rgba(0,0,0,0.5); transform: translateY(-1px); color: var(--km-text-col, #fff); outline: none !important; }
        .x-footer { padding: 20px 24px; border-top: 1px solid rgba(255,255,255,0.1); background: var(--km-surface-alt); padding-bottom: calc(20px + env(safe-area-inset-bottom)); display: flex; gap: 12px; align-items: center; }
        .x-btn-save { flex: 1; padding: 10px; background: var(--km-primary); border: none; border-radius: 14px; color: #fff; font-weight: 800; font-size: 13px; cursor: pointer; transition: transform var(--km-speed) var(--km-ease), box-shadow var(--km-speed) var(--km-ease), filter var(--km-speed) var(--km-ease), background var(--km-speed) var(--km-ease); text-transform: uppercase; box-shadow: 0 8px 16px rgba(0,0,0,0.4), 0 4px 20px color-mix(in srgb, var(--km-primary) 30%, transparent); display: flex; align-items: center; justify-content: center; height: 38px; }
        @media (hover: hover) { .x-btn-save:hover { transform: scale(1.02); box-shadow: 0 12px 20px rgba(0,0,0,0.5), 0 6px 25px color-mix(in srgb, var(--km-primary) 50%, transparent); filter: brightness(1.1); } }
        .x-btn-save:active { transform: scale(0.98); box-shadow: 0 2px 8px rgba(0,0,0,0.6), 0 0 10px color-mix(in srgb, var(--km-primary) 40%, transparent); filter: brightness(0.9); }
        .x-btn-reset { width: 40px; height: 40px; flex-shrink: 0; background: rgba(255,50,50,0.15); color: #ff5555; font-size: 18px; padding: 0; border-radius: 12px; border: 1px solid rgba(255,50,50,0.1); cursor: pointer; transition: transform 0.4s var(--km-ease), background 0.4s var(--km-ease), color 0.4s var(--km-ease), box-shadow 0.4s var(--km-ease); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(255,50,50,0.1); }
        @media (hover: hover) { .x-btn-reset:hover { background: rgba(255,50,50,0.25); color: #fff; transform: rotate(90deg) scale(1.05); box-shadow: 0 8px 20px rgba(255,50,50,0.3); } }
        .x-btn-reset:active { transform: scale(0.95); background: rgba(255,50,50,0.5); color: #fff; border-color: transparent; }
        .x-toggle { position: relative; width: 44px; height: 24px; flex-shrink: 0; display: inline-block; }
        .x-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
        .x-slider { position: absolute; cursor: pointer; inset: 0; background-color: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1); transition: var(--km-speed) cubic-bezier(0.2, 0.8, 0.2, 1); border-radius: 34px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.5); }
        .x-slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 1px; bottom: 1px; background-color: #888; transition: var(--km-speed) cubic-bezier(0.2, 0.8, 0.2, 1); border-radius: 50%; box-shadow: 0 2px 5px rgba(0,0,0,0.5); z-index: 2; }
        input:checked + .x-slider { background-color: color-mix(in srgb, var(--km-primary) 20%, transparent); border-color: var(--km-primary); box-shadow: inset 0 0 10px color-mix(in srgb, var(--km-primary) 30%, transparent), 0 0 10px color-mix(in srgb, var(--km-primary) 20%, transparent); }
        input:checked + .x-slider:before { transform: translateX(20px); background-color: var(--km-primary); box-shadow: 0 0 12px var(--km-primary), 0 0 4px #fff; }
        input:active + .x-slider:before { width: 26px; }
        input:checked:active + .x-slider:before { transform: translateX(14px); }
        .x-color-circle { width: 34px; height: 34px; border-radius: 50%; border: none !important; padding: 0; cursor: pointer; -webkit-appearance: none; background: none; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.3); transition: transform var(--km-speed); outline: none !important; -webkit-tap-highlight-color: transparent; }
        .x-color-circle:hover, .x-color-circle:focus { transform: scale(1.1); outline: none !important; }
        .x-color-circle::-webkit-color-swatch-wrapper { padding: 0; }
        .x-color-circle::-webkit-color-swatch { border: none; border-radius: 50%; }

        .x-gal-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; margin-top: 15px; width: 100%; }
        .x-gal-item { width: 100%; height: 90px; border-radius: 10px; object-fit: cover; cursor: pointer; border: 2px solid transparent; transition: var(--km-speed); background: #222; }
        .x-gal-item:hover { transform: scale(1.05); border-color: var(--km-primary); z-index: 2; box-shadow: 0 5px 15px rgba(0,0,0,0.5); }
        .x-gal-cats { display: flex; gap: 6px; flex-wrap: wrap; padding: 8px 0; margin-bottom: 10px; }
        .iconic>input+i { border-color: rgba(255,255,255,0.2) !important; background: rgba(0,0,0,0.2) !important; border-radius: 6px !important; transition: 0.2s !important; }
        .iconic>input:checked+i { border-color: var(--km-primary) !important; background: color-mix(in srgb, var(--km-primary) 30%, transparent) !important; color: var(--km-primary) !important; }
        .iconic>input:checked+i:after { color: var(--km-primary) !important; }
        .x-inp-search { width:100%;height:38px;padding-left:38px;padding-right:12px;border-radius:12px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.08);color:#fff;font-size:12px;outline:none;transition:0.3s; }
        .x-inp-search:focus { border-color:var(--km-primary);background:rgba(0,0,0,0.5); }
        .x-stat-card { border-radius:12px; padding:12px 8px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; box-shadow:0 4px 10px rgba(0,0,0,0.1); transition:0.2s; }
        .x-stat-val { font-size:18px; font-weight:900; line-height:1; }
        .x-inp-wrap { position:relative; flex:1; }
        .x-inp-lbl { position:absolute; top:-6px; left:10px; background:#141414; padding:0 4px; font-size:9px; color:#888; font-weight:800; z-index:2; border-radius:4px; }
        .x-inp-tall { font-size:12px; height:40px; width:100%; border:1px solid rgba(255,255,255,0.1); padding-left:12px; }
        .x-sm-sel { width:120px; height:32px; font-size:11px; padding:0 8px; }
        .x-mt-10 { margin-top:10px; }
        .x-set-group { margin:0; padding:15px; }
        .x-set-title { font-size:11px; font-weight:900; color:#aaa; margin-bottom:10px; text-transform:uppercase; letter-spacing:1px; }
        .x-lbl-sm { font-size:11px; opacity:0.8; display:block; margin-bottom:5px; margin-top:5px; }
        .x-ord-wrap { background:rgba(255,255,255,0.02);border-radius:12px;border:1px solid rgba(255,255,255,0.05);overflow:hidden;margin-bottom:15px;flex-shrink:0; }
        .x-ord-head { padding:12px 15px;font-size:11px;font-weight:900;color:var(--km-primary);cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:rgba(0,0,0,0.3);text-transform:uppercase;letter-spacing:0.5px; }
        .x-ord-body { max-height:0;opacity:0;overflow:hidden;transition:max-height var(--km-speed) cubic-bezier(0.2,0.8,0.2,1),opacity var(--km-speed) cubic-bezier(0.2,0.8,0.2,1);background:rgba(0,0,0,0.1); }
        .x-ord-inner { display:flex;flex-direction:column;gap:10px;padding:15px; }
        .x-ord-item { display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.03);padding:6px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.05);color:#ddd;font-size:12px;transition:var(--km-speed); }
        .x-tab-btn { width:28px;height:28px;padding:0;font-size:10px;border-radius:6px;display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;color:#fff; }
        .x-sig-item { background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);color:#ddd;justify-content:flex-start;padding:0 15px;text-transform:none;box-shadow:none;flex:1;height:36px;font-size:12px;transition:var(--km-speed); border-radius:10px; cursor:pointer; }
        .x-sig-inp { height:36px;font-size:12px; }
        .x-sig-area { height:50px;font-size:12px;resize:none; }
        .x-rand-icon-3d { width: 14px; height: 14px; perspective: 600px; display: flex; align-items: center; justify-content: center; }
        .x-dice-cube { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; animation: br-3d-tumble calc(var(--km-gear-speed) * 3) linear infinite; }
        .x-dice-face { position: absolute; width: 14px; height: 14px; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.4); box-sizing: border-box; display: flex; align-items: center; justify-content: center; backface-visibility: hidden; border-radius: 3px; }
        .x-dice-face svg { width: 100%; height: 100%; fill: currentColor; }
        .df-1 { transform: rotateY(0deg) translateZ(7px); }
        .df-2 { transform: rotateY(180deg) translateZ(7px); }
        .df-3 { transform: rotateY(90deg) translateZ(7px); }
        .df-4 { transform: rotateY(-90deg) translateZ(7px); }
        .df-5 { transform: rotateX(90deg) translateZ(7px); }
        .df-6 { transform: rotateX(-90deg) translateZ(7px); }

        a:not(.button):not(.tabs-tab):not(.label) { text-decoration: none !important; transition: color var(--km-speed); }
        html[br-custom-text="1"] a:not(.button):not(.tabs-tab):not(.label), html[br-custom-text="1"] .p-title-value, html[br-custom-text="1"] .structItem-title, html[br-custom-text="1"] .structItem-title a, html[br-custom-text="1"] .node-title a, html[br-custom-text="1"] .block-header, html[br-custom-text="1"] .pairs dt { color: var(--km-text-col) !important; }
        html[br-custom-sec="1"] .node-description, html[br-custom-sec="1"] .node-stats, html[br-custom-sec="1"] .node-extra, html[br-custom-sec="1"] .structItem-minor, html[br-custom-sec="1"] .structItem-parts, html[br-custom-sec="1"] .structItem-parts a, html[br-custom-sec="1"] time, html[br-custom-sec="1"] .u-dt { color: var(--km-sec-text-col) !important; }
        html[br-glow="1"] body, html[br-glow="1"] a:not(.button):not(.tabs-tab), html[br-glow="1"] .message-inner { text-shadow: 0 0 calc(var(--km-glow-rad) * 0.5) color-mix(in srgb, var(--km-glow-col) 50%, transparent) !important; }
        html[br-glow="1"] .p-title-value, html[br-glow="1"] .structItem-title { text-shadow: 0 0 var(--km-glow-rad) var(--km-glow-col) !important; }

        @keyframes br-dyn-pop{0%{max-width:0;opacity:0;margin-left:0;margin-right:0;padding-left:0;padding-right:0;transform:scale(0.5)}100%{max-width:250px;opacity:1;transform:scale(1)}}
        @keyframes br-sla-pop{0%{opacity:0;transform:translateY(5px) scale(0.9)}100%{opacity:1;transform:translateY(0) scale(1)}}
        .x-sla-item{display:inline-flex;align-items:center;padding:1px 5px;font-size:10px;font-weight:800;border-radius:5px;margin-left:6px;position:relative;overflow:hidden;white-space:nowrap;flex-shrink:0;animation:br-sla-pop var(--km-speed) var(--km-ease) backwards}
        html[br-sla-s="glass"] .x-sla-item{background:color-mix(in srgb,currentColor 15%,transparent);border:1px solid color-mix(in srgb,currentColor 30%,transparent);backdrop-filter:blur(5px)}html[br-sla-s="glass"] .x-sla-item::before{content:"";position:absolute;left:0;bottom:0;height:100%;width:var(--sla-perc);background:color-mix(in srgb,currentColor 20%,transparent);z-index:-1;transition:width 0.5s ease}
        html[br-sla-s="line"] .x-sla-item{background:transparent;border-bottom:2px solid currentColor;border-radius:0;padding:2px 4px}html[br-sla-s="line"] .x-sla-item::after{content:"";position:absolute;left:0;bottom:-2px;height:2px;width:var(--sla-perc);background:#fff;opacity:0.5;transition:width 0.5s ease}
        html[br-sla-s="text"] .x-sla-item{background:transparent;padding:0;text-shadow:0 0 5px color-mix(in srgb,currentColor 50%,transparent)}
        html[br-sla-s="ribbon"] .x-sla-item{background:currentColor;color:#000!important;border-radius:0;clip-path:polygon(10px 0,100% 0,100% 100%,0 100%,10px 50%);padding-left:15px}
        @keyframes br-badge-pop{0%{max-width:0;opacity:0;margin-left:0;transform:scale(0.5)}100%{max-width:24px;opacity:1;margin-left:4px;transform:scale(1)}}.x-user-badge{display:inline-flex;align-items:center;overflow:hidden;animation:br-badge-pop var(--km-speed) var(--km-ease) backwards;contain:layout paint style}
        @keyframes s-own1{100%{transform:rotate(360deg)}}@keyframes s-own2{100%{transform:rotate(-360deg)}}@keyframes p-own{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}@keyframes m-spin1{100%{transform:rotate(360deg)}}@keyframes m-spin2{100%{transform:rotate(-360deg)}}@keyframes m-pulse{0%,100%{transform:scale(0.9);opacity:0.8}50%{transform:scale(1.15);opacity:1}}@keyframes l5-s1{100%{transform:rotate(360deg)}}@keyframes l5-s2{100%{transform:rotate(-360deg)}}@keyframes l5-p{0%,100%{transform:scale(0.85)}50%{transform:scale(1.15)}}@keyframes s4a{100%{transform:rotate(360deg)}}@keyframes s4b{100%{transform:rotate(-360deg)}}@keyframes p4{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.15);filter:brightness(1.5)}}@keyframes l3-spin1{100%{transform:rotate(360deg)}}@keyframes l3-pulse{0%,100%{transform:scale(0.8)}50%{transform:scale(1.2)}}@keyframes l2-s1{100%{transform:rotate(360deg)}}@keyframes l2-s2{100%{transform:rotate(-360deg)}}@keyframes l2-p{50%{fill:#b533ff}}@keyframes l1-s{100%{transform:rotate(360deg)}}@keyframes l1-p{0%,100%{opacity:0.3;transform:scale(0.8)}50%{opacity:1;transform:scale(1.1)}}
        @keyframes br-skeleton { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        @keyframes br-ripple-effect { to { transform: scale(4); opacity: 0; } }
        @keyframes br-stagger-fade { 0% { opacity: 0; transform: translateY(15px); } 100% { opacity: 1; transform: translateY(0); } }
        .x-has-notify { position: relative; }
        .x-has-notify::before { content: ""; position: absolute; top: 2px; right: 2px; width: 8px; height: 8px; background: #ff5555; border-radius: 50%; box-shadow: 0 0 8px #ff5555; z-index: 10; animation: br-pulse-dot 1.5s infinite; }
        @keyframes br-pulse-dot { 0% { transform: scale(0.9); opacity: 0.8; } 50% { transform: scale(1.2); opacity: 1; } 100% { transform: scale(0.9); opacity: 0.8; } }
        .x-ripple { position: absolute; border-radius: 50%; transform: scale(0); animation: br-ripple-effect 0.6s linear; background-color: rgba(255, 255, 255, 0.3); pointer-events: none; }
        .x-stagger-list > div { opacity: 0; animation: br-stagger-fade 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        ${Array.from({length:12},(_,i)=>`.x-stagger-list>div:nth-child(${i+1}){animation-delay:${((i+1)*0.05).toFixed(2)}s}`).join('')}.x-stagger-list>div:nth-child(n+13){animation-delay:0.65s}
        @supports (-webkit-touch-callout: none) { .x-ui input:not([type="color"]):not([type="checkbox"]):not([type="range"]), .x-ui select, .x-ui textarea { font-size: 16px !important; } }
        .p-header, .p-nav, .avatar, .avatar img, .x-dock, .label, .userBanner { transition: all calc(var(--km-speed) * 1.8) var(--km-ease) !important; }
        `;

        const B = 'inset 0 0 0 var(--km-bw) var(--km-border)', BD = 'var(--km-bw) solid var(--km-border)', P = 'var(--km-primary)', A = 'var(--km-accent)', F = 'var(--km-filter)', G = 'var(--km-bg-galaxy)';
        const cm = (c, p, b = 'transparent') => `color-mix(in srgb,${c} ${p}%,${b})`, cBg = 'rgba(var(--c-bg),var(--c-alpha))', bBg = (a = 'var(--km-l3)') => `rgba(var(--km-block-bg),${a})`;
        const gen = (attr, map) => Object.entries(map).map(([k, v]) => `html[${attr}="${k}"]{${v}}`).join('');

        const ANM = 'repeating-linear-gradient(-45deg,rgba(255,255,255,0.06) 0 4px,transparent 4px 10px)';
        const HLO = `repeating-linear-gradient(0deg,${cm(P,14)} 0 1px,transparent 1px 4px),linear-gradient(90deg,${cm(P,22)} 0%,transparent 50%,${cm(A,22)} 100%)`;
        const GLR = 'linear-gradient(115deg,transparent 25%,rgba(255,255,255,0.14) 46%,rgba(255,255,255,0.02) 50%,transparent 70%)';

        ptCSS += Object.entries({
            def: `--b-bg:${cBg};--b-blur:none;--b-size:auto;--b-shadow:inset 0 1px 0 rgba(255,255,255,0.05),${B};--b-brd-t:var(--km-bw) solid ${cm('var(--km-border)',40,'rgba(255,255,255,0.08)')}`,
            glass: `--b-bg:linear-gradient(135deg,rgba(255,255,255,0.1) 0%,rgba(255,255,255,0.02) 50%,${cm(P,8,cBg)} 100%);--b-blur:${F};--b-size:auto;--b-shadow:inset 0 1px 1px rgba(255,255,255,0.3),inset 0 -1px 1px rgba(0,0,0,0.4),${B},0 10px 30px rgba(0,0,0,0.45);--b-brd-t:var(--km-bw) solid rgba(255,255,255,0.28)`,
            gradient: `--b-bg:linear-gradient(135deg,${cm(P,16,cBg)} 0%,${cBg} 50%,${cm(A,22,cBg)} 100%);--b-blur:none;--b-size:auto;--b-shadow:${B},inset 0 0 20px ${cm(P,18)},0 10px 30px rgba(0,0,0,0.6);--b-brd-t:var(--km-bw) solid ${P}`,
            glare: `--b-bg:${GLR},linear-gradient(180deg,${cm(P,12,cBg)} 0%,${cBg} 100%);--b-blur:${F};--b-size:auto;--b-shadow:inset 0 1px 1px rgba(255,255,255,0.35),${B},0 10px 30px rgba(0,0,0,0.55);--b-brd-t:var(--km-bw) solid rgba(255,255,255,0.35)`,
            anime: `--b-bg:${ANM},${cm(P,8,cBg)};--b-blur:none;--b-size:auto;--b-shadow:${B},5px 5px 0 ${cm(A,85,'#000')};--b-brd-t:1px solid transparent`,
            sphere: `--b-bg:radial-gradient(circle at 50% 0%,${cm(P,22,'rgba(255,255,255,0.12)')},transparent 70%),${cBg};--b-blur:none;--b-size:auto;--b-shadow:${B},inset 0 4px 12px rgba(255,255,255,0.18),inset 0 -8px 20px rgba(0,0,0,0.75),0 12px 30px rgba(0,0,0,0.6);--b-brd-t:1px solid transparent`,
            galaxy: `--b-bg:${G},radial-gradient(circle at 20% 0%,${cm(P,25)},transparent 70%),radial-gradient(circle at 80% 100%,${cm(A,30)},${cBg});--b-blur:none;--b-size:220px 220px,100% 100%,100% 100%;--b-shadow:${B},0 0 25px ${cm(P,40)},0 15px 40px rgba(0,0,0,0.85);--b-brd-t:1px solid transparent`,
            holo: `--b-bg:${HLO},${cBg};--b-blur:${F};--b-size:auto;--b-shadow:inset 3px 0 0 ${P},inset -3px 0 0 ${A},${B},0 0 20px ${cm(P,25)};--b-brd-t:var(--km-bw) solid ${cm(P,70)}`,
            glow: `--b-bg:radial-gradient(circle at 50% 0%,${cm(P,16,cBg)},${cBg} 85%);--b-blur:none;--b-size:auto;--b-shadow:${B},0 0 25px ${cm(P,55)},inset 0 0 15px ${cm(P,25)},0 10px 30px rgba(0,0,0,0.8);--b-brd-t:1px solid transparent`
        }).map(([k, v]) => `html[br-b="${k}"], html[br-b="${k}"] :is(${SEL.main}, ${SEL.popups}){${v}}`).join('')
        + `html[br-b="glare"] :is(.widget-container .widget,.pageNav-page,.uix_extendedFooter,.p-footer){position:relative;overflow:hidden}html[br-b="glare"] :is(.widget-container .widget,.pageNav-page,.uix_extendedFooter,.p-footer)::after{content:"";position:absolute;top:0;left:-50%;width:25%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.08),transparent);animation:br-glare 6s infinite;pointer-events:none}`
        + gen('x-s-btn', {
            def: `--btn-bg:${P};--btn-sh:inset 0 1px 0 rgba(255,255,255,0.2),0 4px 12px ${cm(P,35)}`,
            glass: `--btn-bg:linear-gradient(135deg,${cm(P,45,'rgba(255,255,255,0.22)')} 0%,${cm(A,30,'rgba(255,255,255,0.06)')} 100%);--btn-blur:${F};--btn-sh:inset 0 1px 1px rgba(255,255,255,0.45),inset 0 -1px 1px rgba(0,0,0,0.3),inset 0 0 0 var(--km-bw) ${cm('var(--km-border)',40)},0 8px 24px rgba(0,0,0,0.35)`,
            gradient: `--btn-bg:linear-gradient(90deg,${P},${A},${P});--btn-sz:200% 100%;--btn-anim:br-bg-shift 3s infinite linear;--btn-sh:inset 0 1px 1px rgba(255,255,255,0.3),0 6px 20px ${cm(P,45)}`,
            glare: `--btn-bg:${GLR},linear-gradient(180deg,${cm(P,85,'#fff')},${P} 50%,${cm(P,70,'#000')});--btn-sh:inset 0 1px 1px rgba(255,255,255,0.5),0 4px 15px ${cm(P,40)}`,
            anime: `--btn-bg:${ANM},linear-gradient(135deg,${P},${cm(P,75,A)});--btn-sh:inset 0 0 0 var(--km-bw) var(--km-border),4px 4px 0 ${cm(A,90,'#000')};--btn-tsh:1px 1px 0 rgba(0,0,0,0.6)`,
            sphere: `--btn-bg:radial-gradient(circle at 50% 15%,rgba(255,255,255,0.45) 0%,transparent 55%),linear-gradient(180deg,${P},${cm(P,65,'#000')});--btn-sh:inset 0 3px 6px rgba(255,255,255,0.45),inset 0 -4px 6px rgba(0,0,0,0.5),0 6px 14px rgba(0,0,0,0.4);--btn-tsh:0 1px 2px rgba(0,0,0,0.5)`,
            galaxy: `--btn-bg:${G},radial-gradient(circle at 50% 0%,${cm(P,75)},${cm(A,70,'#05050a')} 90%);--btn-sz:120px 120px,100% 100%;--btn-sh:inset 0 0 0 var(--km-bw) ${cm(P,60)},0 0 16px ${cm(P,60)},inset 0 1px 1px rgba(255,255,255,0.3)`,
            holo: `--btn-bg:${HLO},${cm(P,25,'rgba(10,14,22,0.8)')};--btn-blur:${F};--btn-sh:inset 3px 0 0 ${P},inset -3px 0 0 ${A},inset 0 0 0 1px ${cm(P,50)},0 4px 15px rgba(0,0,0,0.5);--btn-tsh:0 0 6px ${P}`,
            glow: `--btn-bg:linear-gradient(135deg,${cm(P,45,bBg())},${cm(A,35,bBg())});--btn-sh:inset 0 0 0 var(--km-bw) ${P},0 0 20px ${cm(P,85)},inset 0 0 12px ${cm(P,55)};--btn-tsh:0 0 8px ${P}`
        }) + `html[br-s-btn="anime"] :is(.button:active,.button--primary:active,.button--cta:active,.pageNav-page:active){transform:translate(2px,2px)!important;box-shadow:inset 0 0 0 var(--km-bw) var(--km-border),2px 2px 0 ${cm(A,90,'#000')}!important}html[br-s-btn="glare"] :is(.button:not(.badgeContainer),.button--primary:not(.badgeContainer),.button--cta:not(.badgeContainer),.pageNav-page,.pageNav-jump){position:relative;overflow:hidden}html[br-s-btn="glare"] :is(.button,.button--primary,.button--cta,.pageNav-page,.pageNav-jump)::after{content:"";position:absolute;top:0;left:-50%;width:30px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.6),transparent);animation:br-glare 2.5s infinite;pointer-events:none;z-index:2}`
        + gen('x-s-scroll', {
            def: `--sc-bg:${P}`,
            glass: `--sc-bg:linear-gradient(180deg,${cm(P,55,'rgba(255,255,255,0.35)')},${cm(A,45,'rgba(255,255,255,0.15)')});--sc-sh:inset 0 0 0 1px rgba(255,255,255,0.4)`,
            gradient: `--sc-bg:linear-gradient(180deg,${P},${A})`,
            glare: `--sc-bg:linear-gradient(180deg,#fff 0%,${P} 35%,${cm(P,60,'#000')} 100%);--sc-sh:0 0 8px ${cm(P,60)}`,
            anime: `--sc-bg:${ANM},${P};--sc-brd:1px solid var(--km-border);--sc-sh:2px 2px 0 ${A}`,
            sphere: `--sc-bg:radial-gradient(circle at 35% 30%,rgba(255,255,255,0.6),${P} 60%,${cm(P,50,'#000')});--sc-sh:inset 1px 1px 3px rgba(255,255,255,0.6),inset -1px -1px 3px rgba(0,0,0,0.6)`,
            galaxy: `--sc-bg:${G},linear-gradient(180deg,${P},${A});--sc-sz:60px 60px,100% 100%;--sc-sh:0 0 10px ${P}`,
            holo: `--sc-bg:${HLO},rgba(0,0,0,0.7);--sc-sh:inset 0 0 0 1px ${P},0 0 8px ${P}`,
            glow: `--sc-bg:${P};--sc-sh:0 0 14px ${P},inset 0 0 4px #fff`
        }) + gen('x-s-ava', {
            def: `--av-bg:var(--km-border);--av-sh:${B}`,
            glass: `--av-bg:linear-gradient(135deg,rgba(255,255,255,0.45),${cm(P,40,'rgba(255,255,255,0.1)')});--av-blur:${F};--av-sh:${B},0 4px 12px rgba(0,0,0,0.4)`,
            gradient: `--av-bg:linear-gradient(135deg,${P},${A});--av-sh:0 4px 14px ${cm(P,40)}`,
            glare: `--av-bg:linear-gradient(135deg,#fff,${P},${A});--av-sh:${B},0 4px 12px ${cm(P,35)}`,
            anime: `--av-bg:${P};--av-sh:${B},3px 3px 0 ${cm(A,90,'#000')}`,
            sphere: `--av-bg:radial-gradient(circle at 30% 30%,#fff,${P} 55%,${cm(P,50,'#000')});--av-sh:0 6px 14px rgba(0,0,0,0.5),inset 0 2px 4px rgba(255,255,255,0.5)`,
            galaxy: `--av-bg:${G},linear-gradient(135deg,${P},${A});--av-sz:60px 60px,100% 100%;--av-sh:0 0 16px ${cm(P,70)},${B}`,
            holo: `--av-bg:linear-gradient(90deg,${P},${A});--av-sh:0 0 12px ${cm(P,60)},inset 0 0 0 1px #fff`,
            glow: `--av-bg:${P};--av-sh:0 0 18px ${P},0 0 6px ${P},${B}`
        }) + `html[br-s-ava="glare"] .avatar::after{content:"";position:absolute;top:0;left:-50%;width:50%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.75),transparent);animation:br-glare 3s infinite;pointer-events:none;z-index:3}html[br-s-ava="sphere"] .avatar::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 20%,rgba(255,255,255,0.35),transparent 55%);box-shadow:inset 0 -4px 8px rgba(0,0,0,0.55);pointer-events:none;z-index:3}html[br-s-ava="holo"] .avatar::after{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-linear-gradient(0deg,rgba(255,255,255,0.12) 0 1px,transparent 1px 3px);pointer-events:none;z-index:3}`
        + gen('x-s-inp', {
            def: `--in-bg:${bBg()};--in-brd:${BD}`,
            glass: `--in-bg:linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.01)),${bBg('calc(var(--km-l3)*0.6)')};--in-blur:${F};--in-brd:var(--km-bw) solid ${cm('var(--km-border)',45)};--in-sh:inset 0 1px 1px rgba(255,255,255,0.2),0 4px 12px rgba(0,0,0,0.25)`,
            gradient: `--in-bg:linear-gradient(${bBg()},${bBg()}) padding-box,linear-gradient(90deg,${P},${A}) border-box;--in-brd:var(--km-bw) solid transparent;--in-sh:0 4px 15px ${cm(P,20)}`,
            glare: `--in-bg:${GLR},${bBg()};--in-brd:var(--km-bw) solid rgba(255,255,255,0.3);--in-sh:inset 0 1px 2px rgba(255,255,255,0.25),inset 0 0 12px ${cm(P,15)}`,
            anime: `--in-bg:${ANM},${bBg()};--in-brd:${BD};--in-sh:4px 4px 0 ${cm(A,85,'#000')}`,
            sphere: `--in-bg:radial-gradient(circle at 50% 0%,rgba(255,255,255,0.12),transparent 70%),${bBg()};--in-brd:${BD};--in-sh:inset 0 3px 6px rgba(0,0,0,0.75),inset 0 -2px 4px rgba(255,255,255,0.15)`,
            galaxy: `--in-bg:${G},radial-gradient(circle at 10% 0%,${cm(P,25)},${bBg()});--in-sz:150px 150px,100% 100%;--in-brd:var(--km-bw) solid ${cm(P,60)};--in-sh:0 0 14px ${cm(P,40)}`,
            holo: `--in-bg:${HLO},${bBg()};--in-brd:var(--km-bw) solid ${cm(P,55)};--in-sh:inset 3px 0 0 ${P},inset -3px 0 0 ${A},0 4px 12px rgba(0,0,0,0.4)`,
            glow: `--in-bg:${cm(P,15,bBg())};--in-brd:var(--km-bw) solid ${P};--in-sh:0 0 16px ${cm(P,50)},inset 0 0 8px ${cm(P,35)}`
        }) + gen('x-s-prf', {
            def: `--lbl-sh:inset 0 1px 0 rgba(255,255,255,0.2)`,
            glass: `--lbl-img:linear-gradient(135deg,rgba(255,255,255,0.32) 0%,rgba(255,255,255,0.04) 100%);--lbl-blur:${F};--lbl-sh:inset 0 1px 1px rgba(255,255,255,0.5),inset 0 -1px 1px rgba(0,0,0,0.3),0 3px 8px rgba(0,0,0,0.25)`,
            gradient: `--lbl-img:linear-gradient(135deg,rgba(255,255,255,0.28) 0%,transparent 50%,rgba(0,0,0,0.35) 100%);--lbl-sh:inset 0 1px 1px rgba(255,255,255,0.4),0 3px 10px rgba(0,0,0,0.35)`,
            glare: `--lbl-img:${GLR};--lbl-sh:inset 0 1px 1px rgba(255,255,255,0.5),0 2px 6px rgba(0,0,0,0.3)`,
            anime: `--lbl-img:${ANM};--lbl-sh:inset 0 0 0 1px rgba(255,255,255,0.35),3px 3px 0 rgba(0,0,0,0.65)`,
            sphere: `--lbl-img:radial-gradient(circle at 50% 15%,rgba(255,255,255,0.45),transparent 65%);--lbl-sh:inset 0 2px 4px rgba(255,255,255,0.55),inset 0 -3px 5px rgba(0,0,0,0.55),0 3px 6px rgba(0,0,0,0.35)`,
            galaxy: `--lbl-img:${G},radial-gradient(circle at 50% 0%,rgba(255,255,255,0.25),rgba(0,0,0,0.25));--lbl-sz:60px 60px,100% 100%;--lbl-sh:0 0 12px currentColor,inset 0 0 0 1px rgba(255,255,255,0.3)`,
            holo: `--lbl-img:repeating-linear-gradient(0deg,rgba(255,255,255,0.14) 0 1px,transparent 1px 3px);--lbl-sh:inset 2px 0 0 #fff,inset -2px 0 0 rgba(0,0,0,0.6),0 0 8px currentColor`,
            glow: `--lbl-img:linear-gradient(180deg,rgba(255,255,255,0.2),transparent);--lbl-sh:0 0 14px currentColor,inset 0 0 6px rgba(255,255,255,0.5);--lbl-tsh:0 0 5px rgba(255,255,255,0.6)`
        }) + `html[br-s-prf="glare"] .label{position:relative;overflow:hidden}html[br-s-prf="glare"] .label::after{content:"";position:absolute;top:0;left:-50%;width:18px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent);animation:br-glare 3s infinite;pointer-events:none}`
        + gen('x-d', {
            def: `--dk-bg:${bBg()};--dk-blur:none;--dk-brd:${BD};--dk-sh:0 10px 30px rgba(0,0,0,0.5);--dki-bg:rgba(255,255,255,0.03);--dki-brd:1px solid rgba(255,255,255,0.05);--dka-sh:0 5px 15px rgba(var(--km-tint),0.4)`,
            glass: `--dk-bg:linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.02)),${bBg('calc(var(--km-l3)*0.75)')};--dk-blur:${F};--dk-brd:var(--km-bw) solid rgba(255,255,255,0.25);--dk-sh:inset 0 1px 1px rgba(255,255,255,0.35),0 12px 32px rgba(0,0,0,0.5);--dki-bg:rgba(255,255,255,0.05);--dki-brd:1px solid rgba(255,255,255,0.1);--dka-bg:linear-gradient(135deg,${cm(P,55,'rgba(255,255,255,0.25)')},${cm(A,40,'rgba(255,255,255,0.1)')});--dka-bc:rgba(255,255,255,0.4);--dka-sh:inset 0 1px 1px rgba(255,255,255,0.4),0 6px 16px rgba(0,0,0,0.35)`,
            gradient: `--dk-bg:linear-gradient(${bBg()},${bBg()}) padding-box,linear-gradient(90deg,${P},${A}) border-box;--dk-brd:var(--km-bw) solid transparent;--dk-sh:0 10px 30px rgba(0,0,0,0.6),0 0 20px ${cm(P,25)};--dki-bg:rgba(255,255,255,0.03);--dka-bg:linear-gradient(90deg,${P},${A},${P});--dka-sz:200% 100%;--dka-anim:br-bg-shift 3s infinite linear;--dka-sh:0 5px 15px ${cm(P,45)}`,
            glare: `--dk-bg:${GLR},${bBg()};--dk-blur:${F};--dk-brd:var(--km-bw) solid rgba(255,255,255,0.3);--dk-sh:inset 0 1px 1px rgba(255,255,255,0.35),0 10px 30px rgba(0,0,0,0.55);--dki-brd:1px solid transparent;--dka-bg:linear-gradient(180deg,${cm(P,85,'#fff')},${P});--dka-sh:inset 0 1px 1px rgba(255,255,255,0.5),0 5px 15px ${cm(P,40)}`,
            anime: `--dk-bg:${ANM},${cm(P,15,bBg())};--dk-brd:${BD};--dk-sh:5px 5px 0 ${cm(A,90,'#000')};--dki-brd:1px solid transparent;--dka-bg:${P};--dka-bc:var(--km-border);--dka-sh:3px 3px 0 ${cm(A,90,'#000')}`,
            sphere: `--dk-bg:radial-gradient(circle at 50% 0%,rgba(255,255,255,0.18),transparent 70%),${bBg()};--dk-brd:${BD};--dk-sh:inset 0 4px 8px rgba(255,255,255,0.2),inset 0 -6px 12px rgba(0,0,0,0.8),0 12px 30px rgba(0,0,0,0.6);--dka-bg:radial-gradient(circle at 50% 15%,rgba(255,255,255,0.45),${P} 65%,${cm(P,60,'#000')});--dka-sh:inset 0 3px 5px rgba(255,255,255,0.45),inset 0 -3px 5px rgba(0,0,0,0.45),0 5px 12px rgba(0,0,0,0.4);--dkt-tsh:0 1px 2px rgba(0,0,0,0.5)`,
            galaxy: `--dk-bg:${G},radial-gradient(circle at 50% 0%,${cm(P,35)},${bBg()});--dk-sz:150px 150px,100% 100%;--dk-brd:var(--km-bw) solid ${cm(P,60)};--dk-sh:0 0 22px ${cm(P,50)},0 15px 40px rgba(0,0,0,0.9);--dki-brd:1px solid transparent;--dka-bg:radial-gradient(circle at 50% 0%,${cm(P,65)},${cm(A,60,'#05050a')});--dka-sh:0 0 15px ${cm(P,80)},inset 0 1px 1px rgba(255,255,255,0.3);--dka-bc:${P}`,
            holo: `--dk-bg:${HLO},${bBg()};--dk-blur:${F};--dk-brd:var(--km-bw) solid ${cm(P,55)};--dk-sh:inset 3px 0 0 ${P},inset -3px 0 0 ${A},0 10px 30px rgba(0,0,0,0.6);--dki-brd:1px solid transparent;--dka-bg:${cm(P,30,'rgba(0,0,0,0.5)')};--dka-bc:${P};--dka-sh:inset 2px 0 0 ${P},inset -2px 0 0 ${A},0 0 12px ${cm(P,50)};--dkt-tsh:0 0 6px ${P}`,
            glow: `--dk-bg:${bBg()};--dk-brd:var(--km-bw) solid ${P};--dk-sh:0 0 25px ${cm(P,60)},inset 0 0 12px ${cm(P,30)},0 10px 30px rgba(0,0,0,0.8);--dki-brd:1px solid transparent;--dka-bg:${cm(P,30)};--dka-bc:${P};--dka-sh:0 0 16px ${P},inset 0 0 8px ${P};--dkt-tsh:0 0 8px ${P}`
        }) + `html[br-d="glare"] :is(.x-dock-item:hover,.x-dock-gear:hover,.x-active-dock)::after{content:"";position:absolute;top:0;left:-50%;width:22px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.65),transparent);animation:br-glare 2.5s infinite;pointer-events:none;z-index:1}`
        + [
            ['def', `background:linear-gradient(180deg,rgba(var(--km-tint),var(--km-l2)) 0%,${bBg('var(--km-l2)')} 100%)!important;box-shadow:inset 0 calc(var(--km-bw)*-1) 0 var(--km-border)!important`],
            ['glass', `background:linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.02)),${cm(P,15,bBg('var(--km-l2)'))}!important;backdrop-filter:${F}!important;-webkit-backdrop-filter:${F}!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.3),inset 0 calc(var(--km-bw)*-1) 0 ${cm('var(--km-border)',45)}!important`],
            ['gradient', `background:linear-gradient(45deg,${P},${A},${P})!important;background-size:200% 200%!important;animation:br-bg-shift 6s infinite linear!important;z-index:100;box-shadow:inset 0 calc(var(--km-bw)*-1) 0 var(--km-border)!important`],
            ['glare', `background:${GLR},linear-gradient(180deg,${cm(P,45,bBg('var(--km-l2)'))},${bBg('var(--km-l2)')})!important;box-shadow:inset 0 1px 1px rgba(255,255,255,0.35),inset 0 calc(var(--km-bw)*-1) 0 var(--km-border)!important`],
            ['anime', `background:${ANM},${cm(P,25,bBg('var(--km-l2)'))}!important`, `border-bottom:none!important;box-shadow:inset 0 calc(var(--km-bw)*-1) 0 var(--km-border),0 5px 0 ${cm(A,90,'#000')}!important`],
            ['sphere', `background:radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.22),${cm(P,25,bBg('var(--km-l2)'))} 60%,${bBg('calc(var(--km-l2) + 0.1)')})!important`, `box-shadow:inset 0 calc(var(--km-bw)*-1) 0 var(--km-border),inset 0 -6px 12px rgba(0,0,0,0.75),inset 0 2px 6px rgba(255,255,255,0.25),0 10px 25px rgba(0,0,0,0.5)!important;border:none!important`],
            ['galaxy', `background:${G},linear-gradient(180deg,${cm(A,35)} 0%,${cm(P,18,bBg('var(--km-l2)'))} 100%)!important;background-size:200px 200px,100% 100%!important`, `border-bottom:none!important;box-shadow:inset 0 calc(var(--km-bw)*-1) 0 var(--km-border),0 10px 30px ${cm(P,35)}!important`],
            ['holo', `background:${HLO},${cm(P,15,bBg('var(--km-l2)'))}!important`, `border-bottom:none!important;box-shadow:inset 3px 0 0 ${P},inset -3px 0 0 ${A},inset 0 calc(var(--km-bw)*-1) 0 ${cm(P,70)},0 6px 20px ${cm(P,25)}!important`],
            ['glow', `background:radial-gradient(circle at 50% -40%,${cm(P,45,bBg('var(--km-l2)'))},${bBg('calc(var(--km-l2) + 0.1)')})!important`, `border-bottom:none!important;box-shadow:inset 0 calc(var(--km-bw)*-1) 0 ${P},0 8px 28px ${cm(P,60)}!important`]
        ].map(([k, h, nav]) => `html[br-h="${k}"] :is(.p-header,.p-nav){${h}}${nav ? `html[br-h="${k}"] .p-nav{${nav}}` : ''}`).join('');

        ptCSS += `.bg-own{width:1.05em;height:1.05em;margin-left:4px;vertical-align:middle;filter:drop-shadow(0 0 8px rgba(255,191,0,0.8))}.bg-mod{width:0.95em;height:0.95em;margin-left:4px;vertical-align:middle;filter:drop-shadow(0 0 6px rgba(0,229,255,0.6))}.bg-l5{width:0.95em;height:0.95em;margin-left:4px;vertical-align:middle;filter:drop-shadow(0 0 6px rgba(16,185,129,0.6))}.bg-l4{width:0.95em;height:0.95em;margin-left:4px;vertical-align:middle;filter:drop-shadow(0 0 4px rgba(251,191,36,0.5))}.bg-l3{width:0.85em;height:0.85em;margin-left:4px;vertical-align:middle;filter:drop-shadow(0 0 5px rgba(236,72,153,0.5))}.bg-l2{width:0.85em;height:0.85em;margin-left:4px;vertical-align:middle;filter:drop-shadow(0 0 4px rgba(0,229,255,0.4))}.bg-l1{width:0.75em;height:0.75em;margin-left:4px;vertical-align:middle}.x-h-red{background:rgba(255,50,50,0.1);color:#ff5555;transition:0.2s}.x-h-red:hover{background:#ff5555!important;color:#fff!important}.x-h-gold{background:rgba(255,204,0,0.1);color:#fc0;transition:0.2s}.x-h-gold:hover{background:#fc0!important;color:#000!important}.x-h-cyan{background:rgba(0,229,255,0.1);color:#00e5ff;transition:0.2s}.x-h-cyan:hover{background:#00e5ff!important;color:#000!important}.x-col{display:flex;flex-direction:column}.x-flex{display:flex}.x-flex-cb{display:flex;justify-content:space-between;align-items:center}.x-flex-cc{display:flex;align-items:center;justify-content:center}.x-gap-6{gap:6px}.x-gap-8{gap:8px}.x-gap-10{gap:10px}.x-gap-15{gap:15px}.x-p-10{padding:10px}.x-p-15{padding:15px}.x-p-20{padding:20px}.x-mt-5{margin-top:5px}.x-mt-15{margin-top:15px}.x-glass{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:14px}.x-dark-glass{background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.08);border-radius:12px}.x-text-xs{font-size:10px}.x-text-sm{font-size:11px}.x-text-md{font-size:12px}.x-text-white{color:#fff}.x-muted{color:#888}.x-bold{font-weight:800}.x-skeleton-box{background:linear-gradient(90deg,rgba(255,255,255,0.03) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.03) 75%);background-size:200% 100%;animation:br-skeleton 1.5s infinite linear}`;
        ptCSS += `.x-action-btn-new{display:inline-flex;align-items:center;justify-content:center;padding:0 12px;height:32px;font-family:var(--km-font,sans-serif);font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.5px;border-radius:8px;border:none;color:#fff!important;cursor:pointer;transition:all 0.2s cubic-bezier(0.25,0.8,0.25,1);white-space:nowrap;outline:none;text-shadow:0 1px 2px rgba(0,0,0,0.3);margin:0;animation:br-dyn-pop var(--km-speed) var(--km-ease) backwards;overflow:hidden}.x-action-btn-new:hover{transform:scale(1.02);filter:brightness(1.1);box-shadow:0 5px 12px rgba(0,0,0,0.25);color:#fff!important}.x-action-btn-new:active{transform:scale(0.98);box-shadow:0 2px 5px rgba(0,0,0,0.2)}${[['orange','#f97316','#ea580c','249,115,22'],['yellow','#eab308','#ca8a04','234,179,8'],['emerald','#10b981','#059669','16,185,129'],['rose','#f43f5e','#e11d48','244,63,94'],['sky','#0ea5e9','#0284c7','14,165,233'],['purple','#a855f7','#7e22ce','168,85,247']].map(c=>`.x-btn-${c[0]}{background:linear-gradient(135deg,${c[1]},${c[2]})!important;box-shadow:0 3px 8px rgba(${c[3]},0.3)!important}`).join('')}`;
        ptCSS += `
        .bc{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.05);border-radius:10px;padding:8px 12px;position:relative;overflow:hidden;display:flex;flex-direction:column;gap:2px}
        .bc::before{content:'';position:absolute;top:0;left:0;width:3px;height:100%;background:var(--c);box-shadow:0 0 8px var(--c)}
        .b-t{color:#888;font-size:9px;font-weight:800;text-transform:uppercase}
        .b-v{color:var(--c);font-size:11px;font-weight:900}
        .b-s{color:#666;font-size:8px;font-weight:600}
        .x-hl-nick,.x-hl-date{background:color-mix(in srgb,var(--km-primary) 10%,transparent)!important;color:var(--km-primary)!important;border-radius:4px;padding:2px 4px;font:inherit!important;filter:brightness(1.5);transition:0.2s}
        .x-hl-nick{cursor:pointer}
        .x-hl-nick:hover{background:color-mix(in srgb,var(--km-primary) 25%,transparent)!important;color:#fff!important;filter:brightness(1.5) drop-shadow(0 0 8px var(--km-primary))}
        .x-hl-date{background:color-mix(in srgb,var(--km-accent) 10%,transparent)!important;color:var(--km-accent)!important;filter:brightness(1.5)}
        .x-b-nav-wrap{position:relative;flex-shrink:0;z-index:10;background:var(--p-bg,rgba(0,0,0,.15));border-radius:16px;margin:0 20px;padding:6px 0;border:1px solid var(--p-bd-1,rgba(255,255,255,0.05));box-shadow:0 4px 15px rgba(0,0,0,0.2)}
        .x-b-nav-container{display:flex;flex-direction:column;gap:6px}
        .x-b-nav-row{display:flex;gap:6px;overflow-x:auto;padding:0 12px;scrollbar-width:none}
        .x-nav-item.x-b-tab{height:34px;padding:0 14px;display:flex;align-items:center;justify-content:center;border-radius:10px;margin:0;font-size:11px;font-weight:800;letter-spacing:.5px;flex:1 0 auto;white-space:nowrap;background:transparent;border:1px solid transparent;color:var(--km-sec-text-col,#888);transition:background .3s ease,color .3s ease;cursor:pointer;position:relative;overflow:hidden}
        .x-nav-item.x-b-tab:hover{background:var(--p-bd-1,rgba(255,255,255,0.05));color:#fff}
        .x-nav-item.x-b-tab.active{background:var(--p-btn-bg,var(--km-primary));border-color:var(--p-bd-2,transparent);color:var(--p-btn-c,#fff);box-shadow:0 2px 8px rgba(0,0,0,0.3)}
        .x-nav-item.x-b-tab.active::after{content:"";position:absolute;bottom:0;left:0;width:100%;height:2px;background:linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent);animation:br-cat-run 1.5s infinite linear;pointer-events:none}
        .x-nav-item.x-b-tab[data-tabidx="add"]{color:var(--p-bd-f,#00e5ff);border:1px dashed var(--p-bd-1,rgba(0,229,255,.3))}
        .x-bt-item{width:100%;font-size:12px;font-weight:700;border-radius:14px;background:var(--p-bg,rgba(20,20,25,0.85));border:1px solid var(--p-bd-1,rgba(255,255,255,0.05));box-shadow:var(--p-sh,0 4px 12px rgba(0,0,0,0.3));color:var(--km-text-col,#ddd);transition:transform var(--km-speed) cubic-bezier(0.2,0.8,0.2,1),background var(--km-speed),border-color var(--km-speed);cursor:pointer;font-family:var(--km-font);text-align:center;position:relative;overflow:hidden}
        .x-bt-item:hover{background:var(--p-btn-bg,var(--km-primary));border-color:var(--p-bd-h,transparent);color:var(--p-btn-c,#fff);box-shadow:0 8px 25px var(--p-bd-1,rgba(0,0,0,0.5)),inset 0 1px 0 var(--p-bd-2,rgba(255,255,255,0.1));transform:translateY(-2px);z-index:2}
        .x-prev-mode-active .x-bt-item{background:transparent;border:1px dashed var(--p-bd-f,var(--km-primary));color:var(--p-bd-f,var(--km-primary));box-shadow:none}
        .x-prev-mode-active .x-bt-item:hover{background:var(--p-bd-1,rgba(0,0,0,0.4));color:#fff;transform:translateY(-1px);border-style:solid}
        .x-move-item-btn{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);padding:12px 16px;border-radius:calc(var(--km-rad) - 4px);cursor:pointer;transition:var(--km-speed);display:flex;align-items:center;justify-content:space-between;width:100%}
        .x-move-item-btn:hover{background:var(--km-primary);border-color:transparent;transform:scale(1.02);box-shadow:0 5px 15px rgba(0,0,0,0.3)}
        .x-move-item-btn .x-mv-txt{font-size:13px;font-weight:800;background:linear-gradient(90deg,#fff,#999);-webkit-background-clip:text;-webkit-text-fill-color:transparent;transition:var(--km-speed)}
        .x-move-item-btn:hover .x-mv-txt{background:none;-webkit-text-fill-color:#fff}
        .x-move-item-btn svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;color:#888;transition:var(--km-speed)}
        .x-move-item-btn:hover svg{color:#fff;transform:translateX(4px)}
        .x-floating-dock.hide{pointer-events:none!important;position:fixed!important;display:flex!important}
        .x-floating-dock.hide > div{transform:translateY(120px)!important;opacity:0!important}
        .x-floating-dock > div{transition:transform var(--km-speed) cubic-bezier(0.2,0.8,0.2,1),opacity var(--km-speed) ease,background var(--km-speed)!important}
        `;
        return (css + ptCSS).replace(/\s*\n\s*/g, '');
    }
}
     class _ui {
        static fx = 'display:flex;';
        static fxC = 'display:flex;align-items:center;';
        static fxB = 'display:flex;justify-content:space-between;align-items:center;';
        static fxCol = 'display:flex;flex-direction:column;';
        static tGrad = 'background:linear-gradient(90deg,#fff,var(--km-primary));-webkit-background-clip:text;-webkit-text-fill-color:transparent;';
        static ICONS = {
            search: '<i class="bx bx-search" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:16px;color:#888;"></i>',
            eye: '<i class="bx bx-show" style="flex-shrink:0;font-size:16px;"></i>',
            doc: '<i class="bx bx-file" style="font-size:18px;color:#fff;"></i>'
        };

        static hModalHead(title) { return `<div class="x-header"><div class="x-title"><span style="${this.tGrad}">${title}</span></div><button class="x-btn-close">✕</button></div>`; }
        static loader(size = 16, color = 'currentColor') { return `<i class="bx bx-loader-alt bx-spin" style="font-size:${size}px;color:${color};flex-shrink:0;"></i>`; }
        static skeleton(w = '100%', h = '20px', r = '8px', s = '') { return `<div class="x-skeleton-box" style="width:${w};height:${h};border-radius:${r};${s}"></div>`; }
        static hTitle(text, extra = '', cText = '#fff', cBar = 'var(--km-primary)') { return `<div class="x-s-head"><div class="x-s-head-l"><div class="x-s-bar" style="background:${cBar};box-shadow:0 0 8px ${cBar}"></div><span class="x-s-title" style="color:${cText}">${text}</span></div>${extra}</div>`; }
        static hToggle(txt, id, checked) { return `<div class="x-row"><span class="x-txt">${txt}</span><label class="x-toggle"><input type="checkbox" id="${id}" ${checked ? 'checked' : ''}><span class="x-slider"></span></label></div>`; }
        static hSel(txt, id, optsHtml, w = '120px') { return `<div class="x-row"><span class="x-txt">${txt}</span><select id="${id}" class="x-select" style="width:${w}">${optsHtml}</select></div>`; }
        static hRange(txt, id, val, min, max, step = 1, ext = '') { return `<div class="x-row" style="margin-top:10px"><span class="x-txt">${txt}</span><span id="${id}-val" style="font-size:11px;font-weight:800;color:var(--km-primary)">${val}</span></div><input type="range" id="${id}" value="${val}" min="${min}" max="${max}" step="${step}" class="x-range" ${ext}>`; }
        static genOpts(arr, sel) { return arr.map(([v, l]) => `<option value="${v}" ${sel === v ? 'selected' : ''}>${l}</option>`).join(''); }
        static hFaq(q, a) { return `<div class="x-faq-item"><div class="x-faq-head">${q} <span class="x-arrow">▼</span></div><div class="x-faq-body">${a}</div></div>`; }

        static async xfReq(url, d = {}) {
            const fd = new FormData();
            const token = document.querySelector('input[name="_xfToken"]');
            if (token) fd.append('_xfToken', token.value);
            Object.entries({ _xfRequestUri: location.pathname + location.search, _xfWithData: 1, _xfResponseType: 'json', ...d }).forEach(([k, v]) => fd.append(k, v));
            return fetch(url, { method: 'POST', body: fd, headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(r => r.text()).then(t => { try { return JSON.parse(t); } catch { return {}; } });
        }

        static getThreadInfo() {
            const titleEl = document.querySelector('.p-title-value');
            let title = '', prefixId = 0;
            if (titleEl) {
                const pNode = titleEl.querySelector('a[href*="prefix_id="]');
                const lTxt = titleEl.querySelector('.label')?.textContent.toLowerCase() || '';
                const pMap = [['рассмотрении', 2], ['одобрено', 8], ['отказано', 4], ['закрыто', 7], ['тех', 13], ['гл. админ', 12], ['главному', 12], ['команде', 10], ['ожидание', 14], ['важно', 1]];
                prefixId = pNode ? (pNode.href.match(/prefix_id=(\d+)/)?.[1] || 0) : (pMap.find(([k]) => lTxt.includes(k))?.[1] || 0);
                const tClone = titleEl.cloneNode(true);
                tClone.querySelectorAll('.label, .label-append').forEach(el => el.remove());
                title = tClone.textContent.trim();
            }
            const baseThreadUrl = location.pathname.replace(/\/(page-\d+|unread|latest|reply).*$/i, '').replace(/\/$/, '');
            const tId = location.pathname.match(/threads\/(?:.*?\.)?(\d+)\/?/)?.[1];
            return { titleEl, title, prefixId, baseThreadUrl, tId };
        }

        static addPageAction(id, text, onClick) {
            if ($(id)) return;
            const outer = document.querySelector('.block-outer:not(.block-outer--after)');
            let opp = outer?.querySelector('.block-outer-opposite');
            if (!opp && outer) outer.appendChild(opp = _u.createEl('div', { className: 'block-outer-opposite' }));
            let grp = opp?.querySelector('.buttonGroup');
            if (!grp && opp) {
                grp = _u.createEl('div', { className: 'buttonGroup' });
                while (opp.firstChild) grp.appendChild(opp.firstChild);
                opp.appendChild(grp);
            }
            const target = grp || document.querySelector('.p-title-pageAction');
            if (!target) return;
            target.prepend(_u.createEl('a', { id, href: '#', className: 'button--link button', html: `<span class="button-text">${text}</span>`, onclick: e => { e.preventDefault(); onClick(); } }));
        }
    }

    class _http {
        static _pendingGETs = {};
        static request(baseUrl, path = '', method = 'GET', body = null, retries = 2) {
            const cacheUrl = `${baseUrl}${path}.json`, url = method === 'GET' ? `${cacheUrl}?t=${Date.now()}` : cacheUrl;
            if (method === 'GET' && this._pendingGETs[cacheUrl]) return this._pendingGETs[cacheUrl];
            const reqPromise = (async () => {
                for (let i = 0; i <= retries; i++) {
                    try {
                        const res = await new Promise((resolve, reject) => {
                            const req = {
                                method, url, timeout: 8000, data: body !== null ? JSON.stringify(body) : null,
                                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                                onload: r => (r.status >= 200 && r.status < 300) ? resolve(r) : reject(), onerror: reject, ontimeout: reject
                            };
                            if (typeof GM_xmlhttpRequest !== 'undefined') GM_xmlhttpRequest(req);
                            else if (typeof GM !== 'undefined' && GM.xmlHttpRequest) GM.xmlHttpRequest(req);
                            else fetch(url, { method, headers: req.headers, body: req.data }).then(r => r.ok ? r.text().then(t => resolve({ responseText: t })) : reject()).catch(reject);
                        });
                        return method === 'DELETE' ? true : JSON.parse(res.responseText);
                    } catch {
                        if (i === retries) { if (method === 'GET') throw new Error('DB/Net Error'); return null; }
                        await new Promise(r => setTimeout(r, 1000));
                    }
                }
            })();
            if (method === 'GET') { this._pendingGETs[cacheUrl] = reqPromise; reqPromise.finally(() => delete this._pendingGETs[cacheUrl]); }
            return reqPromise;
        }
    }

    class _mdb {
        static req(p, m = 'GET', d = null) { return _http.request(API_ENDPOINTS.modDB, p, m, d); }
        static get(p = '') { return this.req(p); }
        static put(p, d) { return this.req(p, 'PUT', d); }
        static patch(p, d) { return this.req(p, 'PATCH', d); }
        static post(p, d) { return this.req(p, 'POST', d); }
        static delete(p) { return this.req(p, 'DELETE'); }
    }

    class _rdb {
        static _syncTimeouts = {};
        static _syncQueue = {};
        static isAutoSync() { const v = GM_getValue('autoSync', true); return v !== false && v !== 'false'; }
        static clearSyncQueue() { Object.keys(this._syncQueue).forEach(p => { clearTimeout(this._syncTimeouts[p]); delete this._syncQueue[p]; delete this._syncTimeouts[p]; }); }
        static get(p = '') { return _http.request(API_ENDPOINTS.mainDB, p); }
        static post(p, d) { return _http.request(API_ENDPOINTS.mainDB, p, 'POST', d); }
        static delete(p) { return _http.request(API_ENDPOINTS.mainDB, p, 'DELETE'); }
        static put(p, d, force = false) { return (!force && p.includes('/cloud_sync/') && !this.isAutoSync()) ? Promise.resolve() : _http.request(API_ENDPOINTS.mainDB, p, 'PUT', d); }
        static patch(p, d, force = false) {
            if (!force && p.includes('/cloud_sync/')) {
                if (!this.isAutoSync()) return Promise.resolve();
                return new Promise(resolve => {
                    const merge = (t, s) => { for (const k in s) t[k] = (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) ? merge(t[k] || {}, s[k]) : s[k]; return t; };
                    this._syncQueue[p] = merge(this._syncQueue[p] || {}, d);
                    clearTimeout(this._syncTimeouts[p]);
                    this._syncTimeouts[p] = setTimeout(() => {
                        const data = this._syncQueue[p]; delete this._syncQueue[p];
                        this.isAutoSync() ? _http.request(API_ENDPOINTS.mainDB, p, 'PATCH', data).then(resolve) : resolve();
                    }, 1500);
                });
            }
            return _http.request(API_ENDPOINTS.mainDB, p, 'PATCH', d);
        }
        static forceSync() {
            if (!this.isAutoSync()) return this.clearSyncQueue();
            for (const p in this._syncQueue) { clearTimeout(this._syncTimeouts[p]); _http.request(API_ENDPOINTS.mainDB, p, 'PATCH', this._syncQueue[p]); delete this._syncQueue[p]; }
        }
    }
    window.addEventListener('beforeunload', () => _rdb.forceSync());

    class _sec {
        static _isValid = true;
        static _verifyPromise = null;
        static _lockKey = 'km_sec_v3';

        static verify(user) { return this._verifyPromise || (this._verifyPromise = this._runVerify(user)); }

        static async _runVerify(user) {
            // K.Mansory: своя копия — без удалённой блокировки автора
            this._isValid = true;
            return true;
        }

        static compareVer(a, b) {
            const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
            for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
            return 0;
        }

        static renderLockScreen(reason, updateUrl = null) {
            // K.Mansory: lock screen disabled
            this._isValid = true;
            console.warn('[KM] lock ignored:', reason);
            return true;
            this._isValid = false;
            document.querySelectorAll('.x-ui, .x-dock, .x-floating-dock').forEach(el => el.remove());
            const btnStyle = 'color:#fff;border:none;border-radius:14px;padding:16px;font-size:13px;font-weight:900;cursor:pointer;text-transform:uppercase;letter-spacing:1px;transition:0.2s;text-decoration:none;';
            const mainAction = updateUrl
                ? `<a href="${updateUrl}" style="background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 8px 20px rgba(16,185,129,0.3);${btnStyle}">Скачать обновление</a>`
                : `<button onclick="location.reload()" style="background:linear-gradient(135deg,#ff3333,#aa0000);box-shadow:0 8px 20px rgba(255,50,50,0.3);${btnStyle}">Повторить попытку</button>`;
            (document.body || document.documentElement).appendChild(_u.createEl('div', {
                id: 'x-sec-block',
                style: 'position:fixed;inset:0;background:radial-gradient(circle at center,#1a1a24,#000);z-index:999999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:var(--km-font,sans-serif);text-align:center;padding:20px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
                html: `<div style="width:100%;max-width:420px;background:rgba(20,20,25,0.9);border:1px solid rgba(255,50,50,0.3);border-radius:24px;padding:40px 30px;box-shadow:0 30px 60px rgba(0,0,0,0.9),0 0 40px rgba(255,50,50,0.1);position:relative;overflow:hidden;animation:br-unfold 0.5s cubic-bezier(0.2,0.8,0.2,1);"><div style="position:absolute;top:0;left:0;width:100%;height:4px;background:linear-gradient(90deg,transparent,#ff3333,transparent);"></div><div style="width:80px;height:80px;background:rgba(255,50,50,0.1);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;border:2px solid rgba(255,50,50,0.3);box-shadow:0 0 20px rgba(255,50,50,0.2);"><svg style="width:40px;height:40px;stroke:#ff5555;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div><h2 style="font-size:22px;font-weight:900;margin:0 0 15px;text-transform:uppercase;letter-spacing:1px;background:linear-gradient(90deg,#fff,#ffaaaa);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Доступ ограничен</h2><p style="font-size:14px;color:#aaa;line-height:1.6;margin:0 0 25px;padding:0 10px;">${reason}</p><div style="display:flex;flex-direction:column;gap:12px;">${mainAction}<a href="${APP_CONFIG.vk_link}" target="_blank" style="background:rgba(255,255,255,0.05);color:#ddd;border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:16px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.5px;text-decoration:none;">Связаться с автором</a></div></div>`
            }));
            return false;
        }
    }

    class _ui2 {
        constructor(state, theme) { this.state = state; this.theme = theme; this.ready = false; }
        init() {
            if (this.ready) return;

    // hide leftover Style Forum chrome
    try {
        const st = document.createElement('style');
        st.id = 'y-hide-sf-chrome';
        st.textContent = '.x-dock,.x-floating-dock,#x-gear,#x-gear-btn,#x-chat-toggle{display:none!important;visibility:hidden!important;pointer-events:none!important;}';
        (document.head||document.documentElement).appendChild(st);
    } catch(e) {}

            if (!$('x-svg-sprite')) {
                document.body.insertAdjacentHTML('beforeend', `<svg id="x-svg-sprite" style="display:none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gO" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="50%" stop-color="#fc0"/><stop offset="100%" stop-color="#f33"/></linearGradient><linearGradient id="gM" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#00e5ff"/><stop offset="100%" stop-color="#b533ff"/></linearGradient><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs><g id="b-own"><circle cx="50" cy="50" r="42" fill="none" stroke="url(#gO)" stroke-width="4" stroke-dasharray="20 10 50 10" style="transform-origin:center;animation:s-own1 3s linear infinite"/><polygon points="50 5, 60 35, 95 50, 60 65, 50 95, 40 65, 5 50, 40 35" fill="none" stroke="#fc0" stroke-width="3" style="transform-origin:center;animation:s-own2 5s linear infinite"/><path d="M 35 35 L 50 15 L 65 35 L 85 50 L 65 65 L 50 85 L 35 65 L 15 50 Z" fill="url(#gO)" style="transform-origin:center;animation:p-own 2s ease-in-out infinite"/><circle cx="50" cy="50" r="10" fill="#fff" style="filter:drop-shadow(0 0 6px #fff)"/></g><g id="b-mod"><circle cx="50" cy="50" r="44" fill="none" stroke="#00e5ff" stroke-width="3" stroke-dasharray="15 15" style="transform-origin:center;animation:m-spin1 4s linear infinite"/><path d="M 50 15 Q 85 50 50 85 Q 15 50 50 15 Z" fill="none" stroke="url(#gM)" stroke-width="6" style="transform-origin:center;animation:m-spin2 3s linear infinite"/><circle cx="50" cy="50" r="14" fill="#b533ff" style="transform-origin:center;animation:m-pulse 1.5s ease-in-out infinite;filter:drop-shadow(0 0 8px #00e5ff)"/><circle cx="50" cy="50" r="6" fill="#fff"/></g><g id="b-l5"><g style="transform-origin:center;animation:l5-s1 5s linear infinite"><circle cx="50" cy="50" r="44" fill="none" stroke="url(#g5)" stroke-width="2" stroke-dasharray="10 5"/><polygon points="50,5 55,15 45,15" fill="#10b981"/><polygon points="50,95 55,85 45,85" fill="#0ea5e9"/></g><g style="transform-origin:center;animation:l5-s2 4s linear infinite"><polygon points="50,15 85,50 50,85 15,50" fill="none" stroke="#0ea5e9" stroke-width="3"/><polygon points="50,25 75,50 50,75 25,50" fill="none" stroke="#10b981" stroke-width="3" transform="rotate(45 50 50)"/></g><polygon points="50,30 65,50 50,70 35,50" fill="url(#g5)" style="transform-origin:center;animation:l5-p 1.5s ease-in-out infinite;filter:drop-shadow(0 0 8px #10b981)"/></g><g id="b-l4"><g style="transform-origin:center;animation:s4a 8s linear infinite"><path d="M50 0 L55 35 L100 50 L55 65 L50 100 L45 65 L0 50 L45 35 Z" fill="url(#g4)" opacity="0.8"/><path d="M15 15 L40 40 M85 15 L60 40 M85 85 L60 60 M15 85 L40 60" stroke="#ea580c" stroke-width="4" stroke-linecap="round" opacity="0.7"/></g><circle cx="50" cy="50" r="28" fill="none" stroke="#fef08a" stroke-width="3" stroke-dasharray="10 15" style="transform-origin:center;animation:s4b 4s linear infinite"/><circle cx="50" cy="50" r="16" fill="url(#g4)" style="transform-origin:center;animation:p4 1.5s ease-in-out infinite"/></g><g id="b-l3"><g style="transform-origin:center;animation:l3-spin1 3s linear infinite"><ellipse cx="50" cy="50" rx="40" ry="12" fill="none" stroke="#3b82f6" stroke-width="4" transform="rotate(0 50 50)"/><ellipse cx="50" cy="50" rx="40" ry="12" fill="none" stroke="#ec4899" stroke-width="4" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="40" ry="12" fill="none" stroke="#8b5cf6" stroke-width="4" transform="rotate(120 50 50)"/></g><circle cx="50" cy="50" r="12" fill="#fff" style="transform-origin:center;animation:l3-pulse 1s ease-in-out infinite;filter:drop-shadow(0 0 8px #ec4899)"/></g><g id="b-l2"><g style="transform-origin:center;animation:l2-s1 4s linear infinite"><rect x="25" y="25" width="50" height="50" fill="none" stroke="#00e5ff" stroke-width="4"/></g><g style="transform-origin:center;animation:l2-s2 4s linear infinite"><rect x="25" y="25" width="50" height="50" fill="none" stroke="#b533ff" stroke-width="4" transform="rotate(45 50 50)"/></g><circle cx="50" cy="50" r="10" fill="#00e5ff" style="transform-origin:center;animation:l2-p 2s infinite alternate;filter:drop-shadow(0 0 5px #00e5ff)"/></g><g id="b-l1"><circle cx="50" cy="50" r="40" fill="none" stroke="#4b5563" stroke-width="5" stroke-dasharray="15 10" style="transform-origin:center;animation:l1-s 5s linear infinite"/><polygon points="50,15 85,80 15,80" fill="none" stroke="#9ca3af" stroke-width="4" style="transform-origin:center;animation:l1-s 3s linear infinite reverse"/><polygon points="50,35 65,65 35,65" fill="#00e5ff" style="transform-origin:center;animation:l1-p 1.5s ease-in-out infinite;filter:drop-shadow(0 0 6px #00e5ff)"/></g></svg>`);
            }
            /* K.Mansory: без dock/панели Style Forum/чата — росписи + био (через initBinder) + тема */
            this.initSignatures();
            this.initBinder(); /* bio-кнопка и опционально шаблоны; binderEnabled=false → только био */
            /* тема уже из Core */

            let updateTimer = null, needSla = false;
            const triggerSafeUpdate = (withSla = false) => {
                if (withSla) needSla = true;
                if (updateTimer) return;
                updateTimer = setTimeout(() => {
                    updateTimer = null;
                    const runSla = needSla; needSla = false;
                    requestAnimationFrame(() => {
                        this.initBinder(); this.initSignatures(); this.initFastMove(); this.initCuratorMenu();
                        if (runSla) this.initSLA();
                        this.initLeaderPanel();
                        if (this.renderBadges && this.state.get().chatEnabled) this.renderBadges();
                    });
                }, 150);
            };

            pageWin.jQuery?.(document).on('xf:reinit xf:action-overlay xf:page-load-complete xf:layout', e => triggerSafeUpdate(e.type === 'xf:reinit' || e.type === 'xf:page-load-complete'));

            const skipCls = ['x-user-badge', 'x-sla-item', 'x-hl-nick', 'x-hl-date', 'x-sig-btn-tooltip', 'x-sig-btn-prof', 'x-leader-reply-btn', 'x-ripple', 'x-ui', 'x-toast'];
            const sel = 'form, .message, .structItem, .overlay-container, .fr-box, .memberTooltip, .tooltip-content, .menu-content, .overlay';
            new MutationObserver(mutations => {
                let trigger = false, newStructs = [];
                for (const m of mutations) {
                    for (const n of m.addedNodes) {
                        if (n.nodeType !== 1 || n.id === 'x-quick-btns' || skipCls.some(c => n.classList?.contains(c))) continue;
                        if (n.classList?.contains('structItem')) newStructs.push(n);
                        else if (n.getElementsByClassName) newStructs.push(...n.getElementsByClassName('structItem'));
                        if (!trigger && (n.matches?.(sel) || n.closest?.(sel) || n.querySelector?.(sel))) trigger = true;
                    }
                }
                if (newStructs.length && this.observeLazy) this.observeLazy(newStructs);
                if (trigger) triggerSafeUpdate(newStructs.length > 0);
            }).observe(document.body || document.documentElement, { childList: true, subtree: true });

            document.addEventListener('mousedown', e => {
                const btn = e.target.closest('.x-btn-save, .x-btn-reset, .x-btn-outline, .x-action-btn-new, .x-cat-btn, .button:not([data-xf-click="menu"]):not(.button--splitTrigger)');
                if (!btn || btn.style.pointerEvents === 'none' || btn.disabled) return;
                this.haptic();
                requestAnimationFrame(() => {
                    const rect = btn.getBoundingClientRect();
                    const z = btn.closest('.x-ui, .x-dock, .x-floating-dock') ? (parseFloat(document.documentElement.style.getPropertyValue('--km-scale')) || 1) : 1;
                    const d = Math.max(rect.width, rect.height) / z, r = d / 2;
                    const bg = (btn.classList.contains('x-btn-reset') || btn.style.color === 'rgb(255, 85, 85)') ? 'rgba(255,50,50,0.3)' : (btn.classList.contains('x-btn-outline') ? 'color-mix(in srgb,var(--km-primary) 30%,transparent)' : '');
                    const ripple = _u.createEl('span', { className: 'x-ripple', style: { width: `${d}px`, height: `${d}px`, left: `${(e.clientX - rect.left) / z - r}px`, top: `${(e.clientY - rect.top) / z - r}px`, ...(bg ? { backgroundColor: bg } : {}) } });
                    requestAnimationFrame(() => {
                        if (!btn.style.position || btn.style.position === 'static') btn.style.position = 'relative';
                        btn.style.overflow = 'hidden';
                        btn.appendChild(ripple);
                        setTimeout(() => ripple.remove(), 600);
                    });
                });
            });

            const nav = performance.getEntriesByType?.('navigation')[0];
            if ('IntersectionObserver' in window && !(nav && (nav.type === 'reload' || nav.type === 'back_forward')) && this.state.get().animEnabled) {
                document.documentElement.setAttribute('data-lazy', '1');
                this.lazyObserver = new IntersectionObserver((entries, obs) => {
                    entries.forEach(en => { if (en.isIntersecting) { requestAnimationFrame(() => en.target.classList.add('x-lazy-loaded')); obs.unobserve(en.target); } });
                }, { rootMargin: '400px 0px', threshold: 0.01 });
                this.observeLazy = nodes => {
                    const wh = window.innerHeight + 150;
                    nodes.forEach(el => {
                        if (el.dataset.brLazy || el.classList.contains('x-lazy-loaded')) return;
                        el.dataset.brLazy = '1';
                        if (el.getBoundingClientRect().top < wh) { el.style.transition = 'none'; el.classList.add('x-lazy-loaded'); setTimeout(() => el.style.transition = '', 50); }
                        else this.lazyObserver.observe(el);
                    });
                };
                this.observeLazy(document.querySelectorAll('.structItem'));
            }
            this.ready = true;
        }

        checkFirstLaunch(retry = 0) {
            const installed = GM_getValue('km_installed', false), savedVer = GM_getValue('km_version', '0.0.0');
            const currentVer = typeof GM_info !== 'undefined' ? GM_info.script.version : 'unknown';
            if (installed && savedVer === currentVer) return;
            const user = _u.getUser();
            if (user === 'Guest' || !localStorage.getItem('km_chat_id')) {
                if (retry < 15) setTimeout(() => this.checkFirstLaunch(retry + 1), 2000);
                return;
            }
            const platform = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ? 'Mobile' : 'PC';
            const os = navigator.platform || 'Unknown', time = new Date().toLocaleString('ru-RU'), uid = _u.getUid();
            const msg = !installed
                ? (GM_setValue('km_installed', true), `#NEW_USER\n<b>✨ НОВАЯ УСТАНОВКА</b>\n\n👤 <b>Ник:</b> <code>${user}</code>\n🔑 <b>UID:</b> <code>${uid}</code>\n🕒 <b>Дата:</b> <code>${time}</code>\n📱 <b>Тип:</b> <code>${platform}</code>\n💻 <b>Система:</b> <code>${os}</code>\n🖥 <b>Экран:</b> <code>${screen.width}x${screen.height}</code>\n⚙️ <b>Версия:</b> <code>${currentVer}</code>`)
                : `#UPDATE\n<b>🆙 ОБНОВЛЕНИЕ</b>\n\n👤 <b>Ник:</b> <code>${user}</code>\n🔑 <b>UID:</b> <code>${uid}</code>\n⚙️ <b>Версия:</b> <code>${savedVer} ➝ ${currentVer}</code>\n🕒 <b>Дата:</b> <code>${time}</code>\n📱 <b>Устройство:</b> <code>${platform} (${os})</code>`;
            _u.tgLog(msg);
            GM_setValue('km_version', currentVer);
        }

        runBioAnalysis(msgNode) {
            const p = (msgNode || document).querySelector('.message-body .bbWrapper');
            if (!p) return _u.notify('Текст не найден', 'error');
            const t = p.innerText.trim(), w = t.split(/\s+/).filter(x => x.length > 1).length;
            const s = p.querySelector('span[style*="font-family"]'), sSz = p.querySelector('span[style*="font-size"]');
            const ff = s ? s.style.fontFamily.replace(/['"]/g, '') : 'Стандарт', fs = parseInt((sSz || s)?.style.fontSize) || 15;
            const tOk = /Биография\s*[-|]\s*[А-Яа-яЁёA-Za-z0-9_ ]+/i.test(document.querySelector('.p-title-value')?.textContent || ''), iOk = p.querySelector('img');
            const ms = [['Имя', /имя/i], ['Пол', /пол\s*:/i], ['Возраст', /возраст/i], ['Нац', /национальность/i], ['Образование', /образование/i], ['Внешность', /внешност/i], ['Характер', /характер/i], ['Детство', /детство/i], ['НВ', /настоящее\s*время/i]].filter(([, r]) => !r.test(t)).map(([n]) => n);

            const fp = (t.match(/(?:^|[^а-яёa-z])(я|меня|мне|мной|мною|мой|моя|моё|мои|моих|моим|моими)(?=[^а-яёa-z]|$)/gi) || []).length;
            const tp = (t.match(/(?:^|[^а-яёa-z])(он|она|его|её|ему|ей|им|ею|ней|них|ними)(?=[^а-яёa-z]|$)/gi) || []).length;
            const totP = fp + tp, sc = 'var(--km-success,#4ade80)', ec = 'var(--km-danger,#ff5555)', wc = 'var(--km-warning,#ffcc00)';
            let povVal = 'Не ясно', povSub = 'Мало местоимений', povCol = wc;
            if (totP > 0) {
                const is1 = fp >= tp, mainP = Math.round(((is1 ? fp : tp) / totP) * 100), secP = 100 - mainP;
                povVal = `${is1 ? '1-е' : '3-е'} лицо (${mainP}%)`;
                povSub = secP > 25 ? `Смешано с ${is1 ? '3-м' : '1-м'} (${is1 ? tp : fp} сл.)` : `Я/Мне: ${fp} | Он/Его: ${tp}`;
                povCol = secP > 30 ? wc : sc;
            }

            const { modal } = this.buildModal('x-bio-modal', '440px', '', _ui.hModalHead('АНАЛИЗ БИО'), `<div class="x-content" id="b-res" style="padding:16px;max-height:80vh;overflow-y:auto;scrollbar-width:thin">${_ui.loader(28, 'var(--km-primary)')}</div>`);
            const r = modal.querySelector('#b-res');

            const checkPlagiarism = async () => {
                try {
                    const sents = t.split(/[.!?\n]+/).map(x => x.trim()).filter(x => x.length > 55 && x.length < 130 && !/имя|фамилия|возраст|пол|национальность|место|семья|внешность|особенности|детство|юность|настоящее|хобби|паспорт|родители/i.test(x));
                    const sample = sents[Math.floor(sents.length / 2)] || sents[0] || '';
                    if (!sample) return { ok: true, matches: [] };
                    const sRes = await _ui.xfReq('/search/search', { keywords: `"${sample}"`, 'c[title_only]': 0 });
                    if (!sRes?.redirect) return { ok: true, matches: [] };
                    const doc = new DOMParser().parseFromString(await fetch(sRes.redirect).then(res => res.text()), 'text/html');
                    const curId = _ui.getThreadInfo().tId, matches = [];
                    doc.querySelectorAll('.contentRow-title a[href*="/threads/"]').forEach(a => {
                        const url = a.getAttribute('href') || '', id = url.match(/threads\/(?:.*?\.)?(\d+)/)?.[1];
                        if (id && id !== curId && !matches.some(x => x.id === id)) matches.push({ id, title: a.textContent.trim(), url });
                    });
                    return { ok: !matches.length, matches };
                } catch { return { ok: true, matches: [], err: true }; }
            };

            const checkSpell = c => new Promise(res => {
                const data = new URLSearchParams({ text: c }).toString();
                const req = { method: 'POST', url: 'https://speller.yandex.net/services/spellservice.json/checkText', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, data, onload: x => { try { res(x.status < 300 ? JSON.parse(x.responseText) : []); } catch { res([]); } }, onerror: () => res([]) };
                if (typeof GM_xmlhttpRequest !== 'undefined') GM_xmlhttpRequest(req);
                else if (typeof GM !== 'undefined' && GM.xmlHttpRequest) GM.xmlHttpRequest(req);
                else fetch(req.url, { method: 'POST', headers: req.headers, body: data }).then(x => x.ok ? x.json() : []).then(res).catch(() => res([]));
            });

            Promise.all([Promise.all((t.match(/[\s\S]{1,9000}/g) || []).map(checkSpell)), checkPlagiarism()]).then(([spellRes, plagRes]) => {
                const d = spellRes.flat();
                const cd = (n, v, c, su, sp = '') => `<div class="bc" style="--c:${c};${sp ? 'grid-column:1/-1' : ''}"><span class="b-t">${n}</span><span class="b-v">${v}</span>${su ? `<span class="b-s">${su}</span>` : ''}</div>`;
                let h = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${cd('Заголовок', tOk ? 'Верный' : 'Ошибка', tOk ? sc : ec, tOk ? 'По форме' : 'Имя_Фамилия')}${cd('Объем', w + ' слов', w >= 200 && w <= 600 ? sc : ec, 'Норма: 200-600')}${cd('Текст', fs + 'px / ' + ff.slice(0, 10), fs >= 15 && !ff.includes('Стандарт') ? sc : ec, 'Размер и шрифт')}${cd('Медиа', iOk ? 'Есть фото' : 'Нет фото', iOk ? sc : ec, 'Фото обязательно')}${cd('Повествование', povVal, povCol, povSub)}${cd('Антиплагиат', plagRes.err ? 'Ошибка поиска' : (plagRes.ok ? 'Оригинал (0 совп.)' : `Найдено копий: ${plagRes.matches.length}`), plagRes.err ? wc : (plagRes.ok ? sc : ec), plagRes.ok ? 'Совпадений на форуме нет' : 'Ниже список похожих тем')}${cd('Структура', !ms.length ? 'Все пункты' : 'Нет пунктов', !ms.length ? sc : ec, !ms.length ? 'Идеально' : ms.join(', '), 1)}</div>`;
                if (!plagRes.ok && plagRes.matches.length) {
                    h += `<div style="margin-top:12px;background:rgba(255,50,50,.08);border:1px solid rgba(255,50,50,.25);padding:12px;border-radius:12px;color:#ff5555;font-size:11px;font-weight:900;text-transform:uppercase">⚠️ Возможен копипаст (${plagRes.matches.length})<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;text-transform:none">${plagRes.matches.slice(0, 5).map(m => `<a href="${m.url}" target="_blank" style="display:flex;justify-content:space-between;align-items:center;background:#0006;padding:8px 10px;border-radius:8px;font-size:11px;color:#fff;border:1px solid rgba(255,85,85,0.3);text-decoration:none;"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:80%;">${_u.escapeHTML(m.title)}</span><span style="color:#ff5555;font-weight:800;font-size:10px;">#${m.id} ↗</span></a>`).join('')}</div></div>`;
                }
                h += d.length
                    ? `<div style="margin-top:12px;background:rgba(255,50,50,.05);border:1px solid rgba(255,50,50,.1);padding:12px;border-radius:12px;color:#f55;font-size:11px;font-weight:900;text-transform:uppercase">Орфография (${d.length})<div style="display:flex;flex-direction:column;gap:4px;margin-top:10px;max-height:180px;overflow-y:auto;scrollbar-width:thin;text-transform:none">${d.slice(0, 15).map(x => `<div style="display:flex;gap:8px;background:#0005;padding:6px 10px;border-radius:8px;font-size:11px;border:1px solid #fff1"><s style="color:#f55;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${x.word}</s><span style="color:#4ade80;font-weight:bold;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${x.s[0] || '?'}</span></div>`).join('')}</div></div>`
                    : `<div style="margin-top:12px;background:rgba(74,222,128,.05);border:1px dashed rgba(74,222,128,.2);padding:12px;text-align:center;border-radius:12px;color:#4ade80;font-size:11px;font-weight:900;text-transform:uppercase">Орфографических ошибок нет</div>`;
                r.innerHTML = h;
            }).catch(() => r.innerHTML = '<div style="color:#f55;text-align:center;font-weight:bold;padding:20px;background:rgba(255,50,50,.1);border-radius:12px">Ошибка проверки</div>');
        }

        highlightThreadData() {
            if (!location.pathname.includes('/threads/')) return;
            const wrappers = document.querySelectorAll('.message-body .bbWrapper:not(.x-hl-processed)');
            if (!wrappers.length) return;
            const nickRx = /(^|[^A-Za-z])(([A-Z][a-z]+)(_|\s)([A-Z][a-z]+))(?=[^A-Za-z]|$)/g;
            const dateNumRx = /\b(\d{1,2}[\.\/\-]\d{1,2}[\.\/\-]\d{2,4})\b/g;
            const dateTxtRx = /(^|[^\p{L}\d])(\d{1,2}\s*(?:янв|фев|мар|апр|ма[йя]|июн|июл|авг|сен|окт|ноя|дек)[а-я]*\s*\d{2,4})(?=[^\p{L}\d]|$)/gui;

            wrappers.forEach(w => {
                w.classList.add('x-hl-processed');
                const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT, {
                    acceptNode: n => {
                        const p = n.parentNode;
                        return (['A', 'PRE', 'CODE'].includes(p.tagName) || p.classList.contains('x-hl-nick') || p.classList.contains('x-hl-date') || p.closest('.bbCodeBlock--code')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
                    }
                });
                const nodes = []; let node;
                while ((node = walker.nextNode())) nodes.push(node);
                nodes.forEach(n => {
                    if (!n.nodeValue.trim()) return;
                    const esc = _u.escapeHTML(n.nodeValue);
                    const rep = esc.replace(nickRx, (m, p1, p2, p3, p4, p5) => /^nick[_ ]name$/i.test(p2) ? m : `${p1}<span class="x-hl-nick" title="Скопировать ник" data-copy="${p3}_${p5}">${p2}</span>`)
                        .replace(dateNumRx, '<span class="x-hl-date" title="Дата">$1</span>')
                        .replace(dateTxtRx, '$1<span class="x-hl-date" title="Дата">$2</span>');
                    if (rep !== esc) {
                        const tpl = document.createElement('template');
                        tpl.innerHTML = rep;
                        n.replaceWith(tpl.content);
                    }
                });
            });

            if (!window._brHlBound) {
                window._brHlBound = true;
                document.addEventListener('click', e => {
                    const el = this.state.get().binderEnabled && e.target.closest('.x-hl-nick');
                    if (!el) return;
                    e.preventDefault(); e.stopPropagation();
                    const text = el.dataset.copy;
                    navigator.clipboard?.writeText(text);
                    _u.notify('Ник скопирован: ' + text, 'copy');
                });
            }
        }

        initBinder() {
            if (!location.href.includes('/threads/')) return;
            const { binderEnabled: binderOn, bioCheckEnabled: bioOn } = this.state.get();
            if (binderOn) {
                if (!this._tplLoaded) { this._tplLoaded = true; _tpl.load(); }
                this.highlightThreadData();
            } else {
                document.querySelectorAll('.x-hl-nick, .x-hl-date').forEach(el => el.replaceWith(document.createTextNode(el.textContent)));
                document.querySelectorAll('.x-hl-processed').forEach(el => el.classList.remove('x-hl-processed'));
            }
            if (!binderOn && !bioOn) return $('x-quick-btns')?.remove();

            const replyBtn = document.querySelector('.button--icon--reply, .js-quickReply .button--primary, .formSubmitRow-controls .button--primary');
            if (!replyBtn || $('x-quick-btns')) return;
            const parent = replyBtn.parentNode;
            Object.assign(parent.style, { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' });
            const wrap = _u.createEl('div', { id: 'x-quick-btns', style: 'display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap;' });

            if (binderOn) {
                const acts = [['На рассмотрении', 'orange', 2, 1], ['Одобрено', 'emerald', 8, 0], ['Отказано', 'rose', 4, 0], ['Закрыто', 'rose', 7, 0], ['Тех спецу', 'sky', 13, 1], ['ГА', 'rose', 12, 1], ['КП', 'yellow', 10, 1]];
                wrap.innerHTML = acts.map(([n, c, p, s]) => `<button class="x-action-btn-new br-btn-${c}" data-pref="${p}" data-st="${!!s}">${n}</button>`).join('') + `<button class="x-action-btn-new br-btn-purple" id="x-main-ans-btn" style="gap:5px"><i class="bx bx-message-rounded-dots" style="font-size:16px;"></i>ОТВЕТЫ</button>`;
                wrap.onclick = e => {
                    const b = e.target.closest('.x-action-btn-new');
                    if (!b || this._isActionLocked) return;
                    e.preventDefault();
                    if (b.id === 'x-main-ans-btn') return this.openBinderModal();
                    b.style.opacity = '0.6'; b.style.pointerEvents = 'none';
                    this.setThreadStatus(b.dataset.pref, b.dataset.st === 'true');
                };
            }
            if (bioOn && (/biograf|roleplay/i.test(location.href) || /биографи/i.test(document.title) || /биографи/i.test(document.querySelector('.p-breadcrumbs')?.textContent || ''))) {
                wrap.appendChild(_u.createEl('a', { href: '#', className: 'x-action-btn-new br-btn-sky', style: 'margin-left:8px;', html: '<i class="bx bx-book-reader" style="font-size:16px;margin-right:4px;"></i> АНАЛИЗ БИО', onclick: e => { e.preventDefault(); e.stopPropagation(); this.runBioAnalysis(); } }));
            }
            parent.insertBefore(wrap, replyBtn);
        }

        setThreadStatus(prefix, sticky) {
            if (this._isActionLocked) return;
            const { titleEl, title, baseThreadUrl, tId } = _ui.getThreadInfo();
            if (!titleEl) return;
            this._isActionLocked = true;
            _ui.xfReq(`${baseThreadUrl}/edit`, { prefix_id: prefix, title, discussion_open: sticky ? 1 : 0, sticky: sticky ? 1 : 0 })
                .then(async () => { await this.updateCuratorLog(tId, prefix); location.reload(); })
                .catch(() => {
                    this._isActionLocked = false;
                    document.querySelectorAll('.x-action-btn-new').forEach(b => { b.style.opacity = '1'; b.style.pointerEvents = 'auto'; });
                    _u.notify('Ошибка сети', 'error');
                });
        }

        async updateCuratorLog(threadId, prefixId) {
            if (!this.state.get().curatorMenu || !threadId || !prefixId) return;
            const q = (await _cch.get('km_curator_log')) || [];
            const hA = q.find(x => x.id === threadId);
            const pTxt = document.querySelector('.p-title-value .label, .p-title-value .labelLink')?.textContent.toLowerCase() || '';
            if (!hA && ['одобрено', 'отказано', 'закрыто', 'решено'].some(p => pTxt.includes(p))) return;

            const now = new Date(), curDate = now.toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }), curTime = now.toLocaleTimeString('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', second: '2-digit' });
            if (!hA) q.push({ id: threadId, prefix: prefixId, time: curTime, date: curDate, url: `https://forum.blackrussia.online/threads/${threadId}/` });
            else {
                if (![4, 7, 8, 10, 12, 13].includes(parseInt(hA.prefix))) { hA.time = curTime; hA.date = curDate; }
                hA.prefix = prefixId;
            }
            _cch.set('km_curator_log', q);
            _u.syncData('curator_log', q);
        }

      async openBinderModal() {
            let isPrev = false;
            const s = this.state.get(), rC = s.stats ? s.stats.replies : 0;
            if (!BINDER_TEMPLATES?.length) {
                _u.progress('Синхронизация...', 'wait');
                await _tpl.load();
                $('x-toast-prog-sys')?.remove();
            }
            const topBtn = (id, ic) => `<button id="${id}" style="width:32px;height:32px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;">${ic}</button>`;
            const hH = `<div style="padding:15px;background:rgba(0,0,0,0.2);border-bottom:1px solid rgba(255,255,255,0.05);border-radius:24px 24px 0 0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:10px;"><div style="display:flex;align-items:center;gap:10px;"><div style="width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--km-primary),var(--km-accent));display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 4px 10px rgba(0,0,0,0.3);flex-shrink:0;">${_ui.ICONS.doc}</div><div style="display:flex;flex-direction:column;line-height:1.2;"><span style="font-size:15px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:0.5px;">ШАБЛОНЫ</span><span style="font-size:10px;color:#aaa;font-weight:700;">Ответы: <b style="color:var(--km-primary)">${rC}</b></span></div></div><div style="display:flex;align-items:center;gap:6px;">${topBtn('x-bind-sync-btn', '<i class="bx bx-refresh" style="font-size:18px;"></i>')}${topBtn('x-bind-prev-mode', _ui.ICONS.eye)}${topBtn('x-bind-settings-btn', '<i class="bx bx-cog" style="font-size:16px;"></i>')}<div style="width:1px;height:20px;background:rgba(255,255,255,0.1);margin:0 2px;"></div><button class="x-btn-close" style="width:32px;height:32px;background:rgba(255,50,50,0.1);color:#ff5555;border:none;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;margin:0;">✕</button></div></div><div style="display:flex;gap:8px;width:100%;align-items:center;"><div style="position:relative;flex:1;">${_ui.ICONS.search}<input type="text" id="x-bind-search" class="x-input" placeholder="Поиск ответа..." style="width:100%;height:38px;padding-left:34px;font-size:12px;border-radius:10px;box-sizing:border-box;"></div><button id="x-bind-add-btn" class="x-btn-save" style="height:38px;padding:0 15px;font-size:11px;border-radius:10px;box-shadow:none;flex-shrink:0;">+ ДОБАВИТЬ</button></div></div>`;
            const { modal, close } = this.buildModal('x-binder-modal', '650px', 'display:flex;flex-direction:column;border:1px solid #fff2;border-top:1px solid #fff3;max-height:85dvh', hH, `<div id="x-bind-wrapper" style="display:flex;flex-direction:column;flex:1;min-height:0;position:relative"></div>`);
            const wrap = modal.querySelector('#x-bind-wrapper'), eH = _u.escapeHTML, isO = this.chatData?.roles?.[_u.getSafeUser()] === 'owner';
            const cTpl = (await _cch.get('km_custom_tpl')) || [], rIds = _u.safeParse(localStorage.getItem('km_recent_binds'), []);
            let c = [], cc = null;
            const rItm = rIds.map(id => {
                const isC = String(id).startsWith('c'), i = parseInt(String(id).replace('c', '')), b = { ...(isC ? cTpl[i] : BINDER_TEMPLATES[i]) };
                return (b?.title && !b.title.includes('━━')) ? Object.assign(b, { originalIndex: i, isCustom: isC }) : null;
            }).filter(Boolean);
            rItm.unshift({ title: 'Приветствие и свой текст', content: '{{ greeting }}, {{ user.mention }}!<br><br>... ВАШ ТЕКСТ ...<br>', originalIndex: -1 });
            c.push({ name: 'Недавние', items: rItm });
            BINDER_TEMPLATES.forEach((b, i) => {
                if (!b.prefix && b.title.includes('━━')) c.push(cc = { name: b.title.replace(/━|\|/g, '').trim(), items: [] });
                else if (cc) cc.items.push(Object.assign(b, { originalIndex: i }));
            });
            c = c.filter(cat => cat.name === 'Недавние' || cat.items.length > 0);
            if (c.length === 1 && c[0].name === 'Недавние') c.push({ name: 'Все шаблоны', items: BINDER_TEMPLATES.map((b, i) => Object.assign(b, { originalIndex: i })).filter(b => b.prefix) });
            if (cTpl.length) c.push({ name: 'Мои шаблоны', items: cTpl.map((b, i) => Object.assign(b, { isCustom: true, originalIndex: i })) });

            const sTO = _u.safeParse(localStorage.getItem('km_tab_order'), []), hT = _u.safeParse(localStorage.getItem('km_hidden_tabs'), []);
            c = c.filter(cat => !hT.includes(cat.name));
            if (sTO.length) c.sort((a, b) => (sTO.includes(a.name) ? sTO.indexOf(a.name) : 999) - (sTO.includes(b.name) ? sTO.indexOf(b.name) : 999));
            const sIdx = Math.max(0, c.findIndex(x => x.name === 'Недавние'));

            let cHtm = '<div class="x-content" style="padding:20px;background:transparent;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden">', r1 = '', r2 = '';
            c.forEach((cat, idx) => {
                const a = idx === sIdx ? 'active' : '', ts = `<div class="x-nav-item br-b-tab ${a}" data-tabidx="${idx}">${eH(cat.name)}</div>`;
                if (idx % 2 === 0) r1 += ts; else r2 += ts;
                cHtm += `<div class="x-tab-content br-b-content ${a}" id="x-btab-${idx}" style="display:${a ? 'flex' : 'none'};flex-wrap:wrap;gap:10px;align-content:flex-start">` + cat.items.map((btn, bIndex) => {
                    const isMy = cat.name === 'Мои шаблоны';
                    const aB = isMy ? `<div style="position:absolute;top:50%;right:8px;transform:translateY(-50%);display:flex;gap:6px;z-index:2"><span class="x-edit-ctpl br-h-gold" data-idx="${btn.originalIndex}" style="width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:12px;">✎</span><span class="x-del-ctpl br-h-red" data-idx="${btn.originalIndex}" style="width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:12px;">✕</span></div>` : '';
                    return `<div style="flex:1 1 ${btn.originalIndex === -1 ? '100%' : 'calc(50% - 10px)'};position:relative;animation:br-unfold var(--km-speed) var(--km-ease) backwards;animation-delay:${(bIndex % 15) * 0.03}s;"><button type="button" class="x-bt-item" data-bidx="${btn.originalIndex}" data-iscustom="${btn.isCustom ? 1 : 0}" style="padding:14px ${isMy ? '75px' : '10px'} 14px 10px;">${eH(btn.title.replace(/\|/g, '').trim())}</button>${aB}</div>`;
                }).join('') + '</div>';
            });
            const at = `<div class="x-nav-item br-b-tab" data-tabidx="add">+ ДОБАВИТЬ</div>`;
            if (c.length % 2 === 0) r1 += at; else r2 += at;

            const prefOpts = _ui.genOpts([['', 'Без префикса (оставить как есть)'], ['2', 'На рассмотрении'], ['8', 'Одобрено'], ['4', 'Отказано'], ['7', 'Закрыто'], ['13', 'Тех. специалисту'], ['12', 'Главному Администратору'], ['10', 'Команде Проекта']], '');
            wrap.innerHTML = `<div class="x-b-nav-wrap"><div class="x-b-nav-container"><div class="x-b-nav-row" id="x-b-nav-row-1">${r1}</div><div class="x-b-nav-row" id="x-b-nav-row-2">${r2}</div></div></div>${cHtm}<div class="x-tab-content br-b-content" id="x-btab-add" style="display:none;flex-direction:column;gap:12px;width:100%;"><input id="x-ctpl-n" class="x-input" placeholder="Название шаблона" style="font-size:12px;width:100%;"><div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;"><select id="x-ctpl-font" class="x-select" style="font-size:11px;flex:1;min-width:100px;">${_ui.genOpts([['Times New Roman', 'Шрифт: Times'], ['Arial', 'Arial'], ['Verdana', 'Verdana'], ['Georgia', 'Georgia']], 'Times New Roman')}</select><select id="x-ctpl-size" class="x-select" style="font-size:11px;flex:1;min-width:100px;">${_ui.genOpts([['3', 'Размер: 3'], ['4', 'Стандарт (4)'], ['5', 'Крупный (5)']], '4')}</select><select id="x-ctpl-pos" class="x-select" style="font-size:11px;flex:1;min-width:100px;">${_ui.genOpts([['CENTER', 'Центр'], ['LEFT', 'Слева']], 'CENTER')}</select></div><textarea id="x-ctpl-t" class="x-input" placeholder="Текст шаблона... (Enter сохраняет абзацы)" style="height:120px;resize:vertical;font-size:12px;width:100%;font-family:monospace;"></textarea><div style="display:flex;flex-direction:column;gap:4px;"><div style="font-size:10px;color:#aaa;font-weight:bold;text-transform:uppercase;">Превью текста:</div><div id="x-ctpl-prev-box" style="font-size:12px;color:#ddd;min-height:50px;max-height:120px;overflow-y:auto;word-break:break-word;background:rgba(0,0,0,0.2);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05);"></div></div><div style="display:flex;gap:15px;align-items:center;background:rgba(255,255,255,0.02);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05);flex-wrap:wrap;"><label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#ddd;cursor:pointer;"><input type="checkbox" id="x-ctpl-greet" checked> Приветствие</label><label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#ddd;cursor:pointer;margin-left:10px;"><input type="checkbox" id="x-ctpl-close" checked> Закрыть тему</label></div><select id="x-ctpl-prefix" class="x-select" style="font-size:11px;width:100%;">${prefOpts}</select><div style="display:flex;gap:10px;flex-wrap:wrap;"><button id="x-ctpl-s-local" class="x-btn-save" style="flex:1;min-width:140px;font-size:11px;height:40px;">СОХРАНИТЬ СЕБЕ</button><button id="x-ctpl-s-prop" class="x-btn-save br-btn-cyan" style="flex:1;min-width:140px;font-size:11px;height:40px;">ПРЕДЛОЖИТЬ АВТОРУ</button></div>${isO ? `<div style="display:flex;gap:10px;border-top:1px solid rgba(255,255,255,0.1);padding-top:12px;margin-top:2px;flex-wrap:wrap;"><button id="x-ctpl-s-glob" class="x-btn-save br-btn-yel" style="flex:1;min-width:140px;font-size:11px;height:40px;">В ГЛОБАЛЬНЫЕ</button><button id="x-ctpl-v-prop" class="x-btn-save br-btn-red" style="flex:1;min-width:140px;font-size:11px;height:40px;">ПРЕДЛОЖКИ</button></div>` : ''}</div></div>`;

            const q = sel => modal.querySelector(sel), ts = modal.querySelectorAll('.x-b-tab'), cs = modal.querySelectorAll('.x-b-content'), cW = q('.x-content'), nW1 = q('#x-b-nav-row-1'), nW2 = q('#x-b-nav-row-2'), bS = q('#x-bind-search');
            q('#x-bind-settings-btn').onclick = () => { this.haptic(); this.openBinderSettingsModal(); };
            q('#x-bind-add-btn').onclick = () => { this.haptic(); Array.from(ts).find(t => t.dataset.tabidx === 'add')?.click(); };
            q('#x-bind-prev-mode').onclick = e => { this.haptic(); isPrev = !isPrev; e.currentTarget.classList.toggle('active', isPrev); modal.classList.toggle('x-prev-mode-active', isPrev); };
            q('#x-bind-sync-btn').onclick = async e => { this.haptic(); e.currentTarget.querySelector('i').classList.add('bx-spin'); await _tpl.load(true); close(); this.openBinderModal(); _u.notify('Шаблоны успешно обновлены', 'check'); };

            bS.oninput = _u.debounce(() => {
                const val = bS.value.toLowerCase().trim();
                let f = false, err = q('#x-search-err');
                ts.forEach(t => t.style.display = val ? 'none' : '');
                cs.forEach(x => { if (x.id !== 'x-btab-add') x.style.display = val ? 'flex' : (x.classList.contains('active') ? 'flex' : 'none'); });
                modal.querySelectorAll('.x-bt-item').forEach(b => {
                    const show = !val || b.textContent.toLowerCase().includes(val);
                    if (b.parentElement) b.parentElement.style.display = show ? '' : 'none';
                    if (show) f = true;
                });
                if (val && !f) { if (!err) cW.insertAdjacentHTML('beforeend', `<div id="x-search-err" style="width:100%;text-align:center;padding:20px;color:#888;font-size:12px;grid-column:1/-1">Ничего не найдено</div>`); }
                else err?.remove();
            }, 200);

            const sCont = parseInt(localStorage.getItem('km_bind_cont_s')) || 0;
            requestAnimationFrame(() => { q('.x-b-tab.active')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); if (sCont > 0) cW.scrollTop = sCont; });
            [nW1, nW2].forEach(el => el && _u.enableHorizontalScroll(el));
            cW.addEventListener('scroll', _u.debounce(() => localStorage.setItem('km_bind_cont_s', cW.scrollTop), 150), { passive: true });

            let eIdx = -1;
            const handleTabClick = e => {
                const t = e.target.closest('.x-b-tab'); if (!t) return;
                e.preventDefault(); e.stopPropagation(); this.haptic();
                const ti = t.dataset.tabidx;
                if (bS.value) { bS.value = ''; bS.dispatchEvent(new Event('input')); }
                if (ti === 'add') { eIdx = -1; q('#x-ctpl-n').value = ''; q('#x-ctpl-t').value = ''; q('#x-ctpl-greet').checked = true; q('#x-ctpl-close').checked = true; q('#x-ctpl-prefix').value = ''; q('#x-ctpl-s-local').innerHTML = 'СОХРАНИТЬ СЕБЕ'; }
                ts.forEach(x => x.classList.remove('active')); cs.forEach(x => { x.classList.remove('active'); x.style.display = 'none'; });
                t.classList.add('active'); const tr = q('#x-btab-' + ti); if (tr) { tr.classList.add('active'); tr.style.display = 'flex'; }
                t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            };
            nW1.onclick = nW2.onclick = handleTabClick;

            cW.onclick = async e => {
                const b = e.target.closest('.x-bt-item');
                if (b) {
                    e.preventDefault(); e.stopPropagation(); this.haptic();
                    const iC = b.dataset.iscustom === '1', idx = parseInt(b.dataset.bidx);
                    const tpl = idx === -1 ? { title: 'Приветствие и свой текст', content: '{{ greeting }}, {{ user.mention }}!<br><br>... ВАШ ТЕКСТ ...<br>', originalIndex: -1 } : (iC ? cTpl[idx] : BINDER_TEMPLATES[idx]);
                    if (tpl) isPrev ? this.showTemplatePreview(tpl) : (this.applyTemplate(tpl), close());
                }
                const delBtn = e.target.closest('.x-del-ctpl');
                if (delBtn && confirm('Удалить?')) {
                    const arr = (await _cch.get('km_custom_tpl')) || [];
                    arr.splice(parseInt(delBtn.dataset.idx), 1);
                    _cch.set('km_custom_tpl', arr); _u.syncData('custom_tpl', arr); close(); this.openBinderModal(); return;
                }
                const editBtn = e.target.closest('.x-edit-ctpl');
                if (editBtn) {
                    eIdx = parseInt(editBtn.dataset.idx);
                    const tpl = ((await _cch.get('km_custom_tpl')) || [])[eIdx];
                    if (tpl) {
                        let txt = tpl.rawContent ?? (tpl.content || ''), hasGreet = tpl.hasGreet ?? false;
                        if (tpl.rawContent === undefined) {
                            txt = txt.replace(/^\[(CENTER|LEFT|RIGHT)\]\[FONT='?[^'\]]*'?\]\[SIZE=\d+\]/i, '').replace(/\[\/SIZE\]\[\/FONT\]\[\/(CENTER|LEFT|RIGHT)\]$/i, '');
                            const m = txt.match(/^\[I\]\{\{ greeting \}\}, \{\{ user\.mention \}\}!\[\/I\](?:<br>){1,2}/i);
                            hasGreet = !!m; if (m) txt = txt.replace(m[0], '');
                            txt = txt.replace(/<br\s*\/?>/gi, '\n');
                        }
                        Array.from(ts).find(t => t.dataset.tabidx === 'add')?.click();
                        eIdx = parseInt(editBtn.dataset.idx);
                        q('#x-ctpl-n').value = tpl.title || ''; q('#x-ctpl-greet').checked = hasGreet; q('#x-ctpl-t').value = txt;
                        if (tpl.font) q('#x-ctpl-font').value = tpl.font;
                        if (tpl.size) q('#x-ctpl-size').value = tpl.size;
                        if (tpl.pos) q('#x-ctpl-pos').value = tpl.pos;
                        q('#x-ctpl-close').checked = tpl.closeThread !== false;
                        q('#x-ctpl-prefix').value = tpl.prefix || '';
                        q('#x-ctpl-s-local').innerHTML = 'СОХРАНИТЬ ИЗМЕНЕНИЯ';
                        q('#x-ctpl-t').dispatchEvent(new Event('input'));
                    }
                }
            };

            const inN = q('#x-ctpl-n'), inT = q('#x-ctpl-t'), prevBox = q('#x-ctpl-prev-box'), selFont = q('#x-ctpl-font'), selSize = q('#x-ctpl-size'), selPos = q('#x-ctpl-pos');
            const updatePrev = () => {
                prevBox.style.fontFamily = selFont.value;
                prevBox.style.fontSize = (parseInt(selSize.value) * 3 + 4) + 'px';
                prevBox.style.textAlign = selPos.value.toLowerCase();
                prevBox.innerHTML = eH(inT.value).replace(/\n/g, '<br>');
            };
            inT.oninput = selFont.onchange = selSize.onchange = selPos.onchange = updatePrev;

            q('#x-ctpl-s-local').onclick = async () => {
                const nv = inN.value.trim(), tv = inT.value.trim(); if (!nv || !tv) return _u.notify('Заполните поля', 'error');
                const hasGreet = q('#x-ctpl-greet').checked, fmt = tv.replace(/\r\n/g, '\n').replace(/\n/g, '<br>');
                const pV = q('#x-ctpl-prefix').value, nT = { title: nv, content: hasGreet ? `[I]{{ greeting }}, {{ user.mention }}![/I]<br><br>${fmt}` : fmt, rawContent: tv, hasGreet, closeThread: q('#x-ctpl-close').checked, font: selFont.value, size: selSize.value, pos: selPos.value, ...(pV ? { prefix: parseInt(pV) } : {}) };
                const arr = (await _cch.get('km_custom_tpl')) || [];
                if (eIdx > -1) arr[eIdx] = nT; else arr.push(nT);
                _cch.set('km_custom_tpl', arr); _u.syncData('custom_tpl', arr); _u.notify('Сохранено', 'check'); close(); this.openBinderModal();
            };
            q('#x-ctpl-s-prop').onclick = () => {
                const nv = inN.value.trim(), tv = inT.value.trim(); if (!nv || !tv) return _u.notify('Заполните поля', 'error');
                _rdb.post('/proposed_templates', { title: nv, content: tv, author: _u.getUser() }).then(() => { _u.notify('Отправлено автору', 'check'); inN.value = inT.value = ''; });
            };
            if (isO) {
                q('#x-ctpl-s-glob').onclick = () => {
                    const nv = inN.value.trim(), tv = inT.value.trim(); if (!nv || !tv) return _u.notify('Заполните поля', 'error');
                    _rdb.post('/global_templates', { title: '━━ ' + nv + ' ━━', content: tv }).then(() => { _u.notify('Опубликовано всем!', 'check'); inN.value = inT.value = ''; _tpl.load(true); });
                };
                q('#x-ctpl-v-prop').onclick = () => _u.notify('Смотрите БД proposed_templates', 'check');
            }
        }

        buildTemplateBBCode(tpl, isPreview = false, targetMsgNode = null) {
            const g = (k, d = '') => localStorage.getItem('brAnswer' + k) || d;
            const curT = THEMES[g('Theme', 'default')] || THEMES.default, curF = (tpl.font || g('Font', 'Times New Roman')).replace(/['"]/g, '');
            const curPos = tpl.pos || g('Pos', 'CENTER'), curSize = tpl.size || g('Size', '4'), curWrap = g('Wrap', 'QUOTE'), curI = g('Image'), curBanTop = g('BanTop'), curBanBot = g('BanBot');

            let body = (tpl.content || '').replace(tpl.keepColors ? /\[\/?(CENTER|LEFT|RIGHT|FONT[^\]]*|SIZE[^\]]*)\]/gi : /\[\/?(CENTER|LEFT|RIGHT|COLOR[^\]]*|FONT[^\]]*|SIZE[^\]]*)\]/gi, '').replace(/\[IMG width=695px\].*?\[\/IMG\](<br>)?/gi, '');
            let authorID = '0', authorName = 'Пользователь', greet = 'Добрый день';
            if (!isPreview) {
                const h = new Date().getHours();
                greet = (h >= 5 && h <= 11) ? 'Доброе утро' : (h >= 17 && h <= 21) ? 'Добрый вечер' : (h >= 22 || h <= 4) ? 'Доброй ночи' : 'Добрый день';
                const node = (targetMsgNode || document).querySelector(targetMsgNode ? '.message-inner .username, .message-name .username' : '.p-description .username, .message-inner .username, .message-name .username');
                if (node) {
                    authorID = node.getAttribute('data-user-id') || '0'; authorName = node.textContent.trim();
                    if (!targetMsgNode) { localStorage.setItem('km_author_id', authorID); localStorage.setItem('km_author_name', authorName); }
                } else { authorID = localStorage.getItem('km_author_id') || '0'; authorName = localStorage.getItem('km_author_name') || 'Пользователь'; }
            }
            const mention = isPreview ? `[B][COLOR=${curT.nick}]Пользователь[/COLOR][/B]` : `[URL='https://forum.blackrussia.online/members/${authorID}/'][B][COLOR=${curT.nick}]${authorName}[/COLOR][/B][/URL]`;
            body = body.replace(/{{ greeting }}/g, greet).replace(/{{ user\.mention }}/g, mention);

            let greeting = '', verdict = '';
            const gM = body.match(/^(\[I\].*?\[\/I\])(?:<br>|\s)*/i);
            if (gM) { greeting = gM[1]; body = body.replace(gM[0], '').replace(/^(?:<br>|\s)+/, ''); }
            const vM = body.match(/(?:<br>|\s)*(\[I\](?:Одобрено|Отказано|На рассмотрении|Закрыто).*?\[\/I\])$/i);
            if (vM) { verdict = vM[1]; body = body.replace(vM[0], '').replace(/(?:<br>|\s)+$/, ''); }

            if (curWrap === 'none') body = body.replace(/\[QUOTE\]([\s\S]*?)\[\/QUOTE\]/gi, '$1');
            else if (curWrap === 'SPOILER') body = body.replace(/\[QUOTE\]([\s\S]*?)\[\/QUOTE\]/gi, '[SPOILER="Пункт правил"]$1[/SPOILER]');

            if (verdict) {
                const vL = verdict.toLowerCase();
                const col = vL.includes('одобрено') ? curT.success : (vL.includes('отказано') || vL.includes('закрыто')) ? curT.error : vL.includes('рассмотрении') ? curT.warn : curT.text;
                verdict = `[COLOR=${col}][B]${verdict.replace(/\[\/?I\]/gi, '')}[/B][/COLOR]`;
            }

            const sep = '<br><br>';
            let res = '';
            if (greeting) res += `[CENTER][I]${greeting.replace(/\[\/?I\]/gi, '')}[/I][/CENTER]` + sep;
            if (body) res += curPos !== 'LEFT' ? `[${curPos}]${body}[/${curPos}]` : body;
            if (verdict) res += sep + `[CENTER]${verdict}[/CENTER]`;
            return `[COLOR=${curT.text}][FONT=${curF}][SIZE=${curSize}]${res}[/SIZE][/FONT][/COLOR]`;
        }

        showTemplatePreview(tpl) {
            let pContent = _u.escapeHTML(this.buildTemplateBBCode(tpl, true)).replace(/&lt;br\s*\/?&gt;/gi, '<br>');
            [['b', 'b'], ['i', 'i'], ['u', 'u'], ['s', 's'], ['center', 'div style="text-align:center"'], ['left', 'div style="text-align:left"'], ['right', 'div style="text-align:right"']].forEach(([t, r]) => {
                pContent = pContent.replace(new RegExp(`\\[${t}\\]([\\s\\S]*?)\\[\\/${t}\\]`, 'gi'), `<${r}>$1</${r.split(' ')[0]}>`);
            });
            pContent = pContent.replace(/\[color=([#a-zA-Z0-9]+)\]([\s\S]*?)\[\/color\]/gi, '<span style="color:$1">$2</span>')
                .replace(/\[size=(\d+)\]([\s\S]*?)\[\/size\]/gi, '<span style="font-size:calc($1 * 4px + 3px)">$2</span>')
                .replace(/\[font=([a-zA-Z0-9\s\-]+)\]([\s\S]*?)\[\/font\]/gi, '<span style="font-family:$1">$2</span>')
                .replace(/\[url=(.*?)\]([\s\S]*?)\[\/url\]/gi, (m, p1, p2) => { const u = p1.replace(/(&quot;|&#39;|["'])/g, '').trim(); return `<a href="${/^https?:\/\//i.test(u) ? u : '#'}" target="_blank" style="color:var(--km-primary)">${p2}</a>`; })
                .replace(/\[img[^\]]*\](https?:\/\/[^\s<>"']+)\[\/img\]/gi, '<img src="$1" style="max-width:100%;border-radius:8px;margin:5px 0;">')
                .replace(/\[quote\]([\s\S]*?)\[\/quote\]/gi, '<div style="border-left:3px solid var(--km-primary);background:rgba(255,255,255,0.05);padding:10px;margin:10px 0;">$1</div>')
                .replace(/\[spoiler=(.*?)\]([\s\S]*?)\[\/spoiler\]/gi, '<div style="border:1px solid rgba(255,255,255,0.1);background:rgba(0,0,0,0.2);padding:10px;margin:10px 0;"><div style="font-weight:bold;margin-bottom:5px;">СПОЙЛЕР: $1</div>$2</div>');

            const title = tpl.title || 'Предпросмотр', isOwner = this.chatData?.roles?.[_u.getSafeUser()] === 'owner';
            const adminBtn = (isOwner && !tpl.isCustom) ? `<button id="x-tpl-edit-admin" style="width:100%;height:40px;margin-top:15px;background:rgba(255,204,0,0.15);color:#ffcc00;border:1px dashed #ffcc00;border-radius:12px;font-size:11px;font-weight:900;cursor:pointer;transition:0.2s;text-transform:uppercase;letter-spacing:1px;">✏️ РЕДАКТИРОВАТЬ ШАБЛОН</button>` : '';
            const { close, modal } = this.buildModal('x-tpl-preview-modal', '700px', 'z-index:100020;', _ui.hModalHead('Предпросмотр: ' + title.replace(/\||━/g, '').trim()), `<div class="x-content" id="x-tpl-prev-body" style="padding:20px;line-height:1.5;background:#1a1a1e;border-radius:0 0 24px 24px;">${pContent}${adminBtn}</div>`);

            const editBtn = modal.querySelector('#x-tpl-edit-admin');
            if (editBtn) {
                editBtn.onclick = () => {
                    this.haptic();
                    const isCat = tpl.title?.includes('━━') && !tpl.prefix, rawTitle = title.replace(/\||━/g, '').trim(), pVal = String(tpl.prefix || '');
                    const prefOpts = _ui.genOpts([['', 'Без префикса (Оставить как есть)'], ['2', 'На рассмотрении'], ['8', 'Одобрено'], ['4', 'Отказано'], ['7', 'Закрыто'], ['13', 'Тех. специалисту'], ['12', 'Главному Администратору'], ['10', 'Команде Проекта']], pVal);
                    modal.querySelector('#x-tpl-prev-body').innerHTML = `<div style="display:flex;flex-direction:column;gap:12px;animation:br-unfold 0.3s ease;"><div style="font-size:12px;color:#ffcc00;font-weight:bold;margin-bottom:5px;display:flex;align-items:center;gap:8px;"><i class="bx bx-edit"></i> РЕДАКТОР ГЛОБАЛЬНОГО ШАБЛОНА</div><input type="text" id="x-tpl-ed-title" class="x-input" value="${_u.escapeHTML(rawTitle)}" placeholder="Название шаблона"><textarea id="x-tpl-ed-text" class="x-input" style="height:250px;resize:vertical;font-size:12px;font-family:monospace;white-space:pre-wrap;" placeholder="BB-Code шаблона">${_u.escapeHTML(tpl.content || '')}</textarea><div style="display:flex;gap:10px;background:rgba(255,255,255,0.02);padding:10px;border-radius:10px;border:1px solid rgba(255,255,255,0.05);align-items:center;"><select id="x-tpl-ed-pref" class="x-select" style="flex:1;font-size:11px;">${prefOpts}</select><label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#ddd;cursor:pointer;"><input type="checkbox" id="x-tpl-ed-close" ${tpl.closeThread !== false ? 'checked' : ''}> Закрыть тему</label></div><div style="display:flex;gap:10px;margin-top:10px;"><button id="x-tpl-ed-save" class="x-btn-save" style="flex:2;background:rgba(74,222,128,0.2);color:#4ade80;border:1px solid #4ade80;"><i class="bx bx-cloud-upload" style="font-size:16px;margin-right:6px;"></i> СОХРАНИТЬ ДЛЯ ВСЕХ</button><button id="x-tpl-ed-cancel" class="x-btn-reset" style="flex:1;height:45px;border-radius:14px;background:rgba(255,50,50,0.1);color:#ff5555;font-weight:bold;font-size:11px;">ОТМЕНА</button></div></div>`;
                    modal.querySelector('#x-tpl-ed-cancel').onclick = () => { this.haptic(); close(); this.showTemplatePreview(tpl); };
                    const saveBtn = modal.querySelector('#x-tpl-ed-save');
                    saveBtn.onclick = () => {
                        this.haptic();
                        const newTitle = modal.querySelector('#x-tpl-ed-title').value.trim(), newText = modal.querySelector('#x-tpl-ed-text').value.trim(), newPref = modal.querySelector('#x-tpl-ed-pref').value, newClose = modal.querySelector('#x-tpl-ed-close').checked;
                        if (!newTitle || !newText) return _u.notify('Название и текст обязательны', 'error');
                        if (!confirm('Внимание!\nЭто мгновенно изменит шаблон у ВСЕХ пользователей скрипта.\n\nВы уверены, что хотите обновить базу?')) return;
                        saveBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> ОБНОВЛЕНИЕ...'; saveBtn.style.pointerEvents = 'none';
                        const updated = { title: isCat ? '━━ ' + newTitle + ' ━━' : newTitle, content: newText, closeThread: newClose, ...(newPref ? { prefix: parseInt(newPref) } : {}) };
                        const req = tpl.firebaseKey ? _rdb.patch(`/global_templates/${tpl.firebaseKey}`, updated) : _rdb.get('/global_templates').then(d => {
                            const k = Object.keys(d || {}).find(key => d[key]?.title === tpl.title);
                            return k ? _rdb.patch(`/global_templates/${k}`, updated) : _rdb.post('/global_templates', updated);
                        });
                        req.then(() => {
                            _u.notify('Шаблон успешно обновлен!', 'check');
                            _tpl.load(true).then(() => { close(); const bm = $('x-binder-modal'); if (bm) { bm.querySelector('.x-btn-close').click(); setTimeout(() => this.openBinderModal(), 100); } });
                        }).catch(() => {
                            _u.notify('Ошибка при сохранении', 'error'); saveBtn.innerHTML = 'ОШИБКА';
                            setTimeout(() => { saveBtn.innerHTML = '<i class="bx bx-cloud-upload"></i> СОХРАНИТЬ ДЛЯ ВСЕХ'; saveBtn.style.pointerEvents = 'auto'; }, 2000);
                        });
                    };
                };
            }
        }

        async openBinderSettingsModal() {
            const g = (k, d = '') => localStorage.getItem('brAnswer' + k) || d;
            const cats = ['Недавние', ...BINDER_TEMPLATES.filter(b => !b.prefix && b.title.includes('━━')).map(b => b.title.replace(/━|\|/g, '').trim())];
            if (((await _cch.get('km_custom_tpl')) || []).length) cats.push('Мои шаблоны');
            const savedOrder = _u.safeParse(localStorage.getItem('km_tab_order'), []), hiddenTabs = _u.safeParse(localStorage.getItem('km_hidden_tabs'), []);
            const finalOrder = savedOrder.length ? [...new Set([...savedOrder, ...cats])].filter(x => cats.includes(x)) : cats;

            const orderItems = finalOrder.map(catName => {
                const isH = hiddenTabs.includes(catName), esc = _u.escapeHTML(catName);
                return `<div class="x-tab-order-item br-ord-item" data-name="${esc}" style="opacity:${isH ? '0.5' : '1'};transition:opacity 0.2s;"><div style="display:flex;align-items:center;gap:8px;"><button class="x-tab-vis-btn" data-hidden="${isH}" style="background:rgba(255,255,255,0.05);border:none;border-radius:6px;width:24px;height:24px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:12px;transition:0.2s;" title="Скрыть/Показать">${isH ? '🚫' : '👁️'}</button><span style="font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px;">${esc}</span></div><div style="display:flex;gap:4px;"><button class="x-tab-btn br-tab-up" style="background:var(--km-primary);">▲</button><button class="x-tab-btn br-tab-down" style="background:rgba(255,255,255,0.1);">▼</button></div></div>`;
            }).join('');

            const rowSel = (lbl, id, opts, val, mt = ' br-mt-10') => `<div class="x-row${mt}"><span class="x-txt">${lbl}</span><select id="x-ans-${id}" class="x-select br-sm-sel">${_ui.genOpts(opts, val)}</select></div>`;
            const c = `<div class="x-content" style="padding:20px;display:flex;flex-direction:column;gap:15px;max-height:75vh;overflow-y:auto;scrollbar-width:thin;"><div class="x-ord-wrap"><div id="x-tab-order-toggle" class="x-ord-head"><span>Порядок и видимость вкладок</span><span id="x-tab-order-icon" style="transition:0.3s;font-size:10px;">▼</span></div><div id="x-tab-order-wrap" class="x-ord-body"><div class="x-ord-inner"><div style="font-size:10px;color:#888;">Стрелочки - перемещение, иконка глаза - скрыть.</div><div id="x-tab-order-list" style="display:flex;flex-direction:column;gap:6px;">${orderItems}</div></div></div></div><div class="x-group br-set-group"><div class="x-set-title">Стиль и Текст</div>${rowSel('Цветовая тема', 'theme', [['default', 'Лёд'], ['coffee', 'Кофе'], ['led', 'Лед-Неон'], ['toxic', 'Токсик'], ['cherry', 'Вишня'], ['ocean', 'Океан'], ['midnight', 'Полночь'], ['gold', 'Золото'], ['forest', 'Лес'], ['lavender', 'Лаванда'], ['blood', 'Кровь'], ['cyberpunk', 'Киберпанк'], ['sunset', 'Закат'], ['matrix', 'Матрица'], ['synthwave', 'Синтвейв'], ['gothic', 'Готика'], ['space', 'Космос'], ['hacker', 'Хакер'], ['anime', 'Аниме']], g('Theme', 'default'), '')}${rowSel('Шрифт', 'font', [['Times New Roman', 'Times'], ['Courier New', 'Courier'], ['Arial', 'Arial'], ['Verdana', 'Verdana'], ['Georgia', 'Georgia'], ['Trebuchet MS', 'Trebuchet']], g('Font', 'Times New Roman'))}${rowSel('Выравнивание', 'pos', [['CENTER', 'По центру'], ['LEFT', 'Слева'], ['RIGHT', 'Справа']], g('Pos', 'CENTER'))}${rowSel('Размер', 'size', [['3', 'Маленький (3)'], ['4', 'Стандарт (4)'], ['5', 'Большой (5)'], ['6', 'Огромный (6)']], g('Size', '4'))}${rowSel('Обертка правил', 'wrap', [['QUOTE', 'Цитата [QUOTE]'], ['SPOILER', 'Спойлер [SPOILER]'], ['none', 'Без обертки']], g('Wrap', 'none'))}</div><div class="x-group br-set-group"><div class="x-set-title">Баннеры и Картинки</div><span class="x-txt br-lbl-sm">Верхний баннер (до приветствия)</span><input type="text" id="x-ans-bantop" class="x-input" value="${g('BanTop')}" placeholder="URL картинки..." style="height:34px;font-size:11px;"><span class="x-txt br-lbl-sm">Картинка-разделитель (между текстом)</span><input type="text" id="x-ans-img" class="x-input" value="${g('Image', 'https://i.postimg.cc/tTBC7jyP/IMG-9588.png')}" placeholder="URL разделителя..." style="height:34px;font-size:11px;"><span class="x-txt br-lbl-sm">Нижний баннер (в самом конце)</span><input type="text" id="x-ans-banbot" class="x-input" value="${g('BanBot')}" placeholder="URL картинки..." style="height:34px;font-size:11px;"></div><button id="x-ans-save" class="x-btn-save br-mt-10" style="height:40px;font-size:12px;flex-shrink:0;">СОХРАНИТЬ НАСТРОЙКИ</button></div>`;

            const { close, modal } = this.buildModal('x-ans-settings-modal', '420px', 'border:1px solid rgba(0,229,255,0.3);box-shadow:0 10px 40px rgba(0,0,0,0.8);z-index:100030;', _ui.hModalHead('Параметры ответов'), c);
            const tWrap = modal.querySelector('#x-tab-order-wrap'), tIcon = modal.querySelector('#x-tab-order-icon');
            modal.querySelector('#x-tab-order-toggle').onclick = () => {
                this.haptic();
                const open = !tWrap.style.maxHeight || tWrap.style.maxHeight === '0px';
                tWrap.style.maxHeight = open ? (tWrap.scrollHeight + 50) + 'px' : '0px';
                tWrap.style.opacity = open ? '1' : '0';
                tIcon.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
            };
            modal.querySelector('#x-tab-order-list').onclick = e => {
                const up = e.target.closest('.x-tab-up'), down = e.target.closest('.x-tab-down'), vis = e.target.closest('.x-tab-vis-btn'), item = e.target.closest('.x-tab-order-item');
                if (!item || (!up && !down && !vis)) return;
                this.haptic();
                if (up && item.previousElementSibling) item.parentNode.insertBefore(item, item.previousElementSibling);
                else if (down && item.nextElementSibling) item.parentNode.insertBefore(item.nextElementSibling, item);
                else if (vis) {
                    const h = vis.dataset.hidden !== 'true';
                    vis.dataset.hidden = h; vis.innerHTML = h ? '🚫' : '👁️'; item.style.opacity = h ? '0.5' : '1';
                }
            };
            modal.querySelector('#x-ans-save').onclick = () => {
                this.haptic();
                const newOrder = [], newHidden = [];
                modal.querySelectorAll('.x-tab-order-item').forEach(el => {
                    newOrder.push(el.dataset.name);
                    if (el.querySelector('.x-tab-vis-btn')?.dataset.hidden === 'true') newHidden.push(el.dataset.name);
                });
                localStorage.setItem('km_tab_order', JSON.stringify(newOrder));
                localStorage.setItem('km_hidden_tabs', JSON.stringify(newHidden));
                [['Theme', 'theme'], ['Font', 'font'], ['Pos', 'pos'], ['Size', 'size'], ['Wrap', 'wrap'], ['Image', 'img'], ['BanTop', 'bantop'], ['BanBot', 'banbot']].forEach(([k, id]) => {
                    const el = modal.querySelector('#x-ans-' + id); if (el) localStorage.setItem('brAnswer' + k, el.value.trim());
                });
                _u.notify('Параметры ответов сохранены', 'check'); close(); setTimeout(() => this.openBinderModal(), 100);
            };
        }

        async applyTemplate(btn) {
            if (_sec._verifyPromise) await _sec._verifyPromise;
            if (!_sec._isValid) return _sec.renderLockScreen('Сессия заблокирована.');
            if (this._isActionLocked) return;
            this._isActionLocked = true;

            if (btn.originalIndex !== undefined && btn.originalIndex !== -1) {
                const idStr = (btn.isCustom ? 'c' : '') + btn.originalIndex;
                const recent = [idStr, ..._u.safeParse(localStorage.getItem('km_recent_binds'), []).filter(id => String(id) !== idStr && id !== btn.originalIndex)].slice(0, 40);
                localStorage.setItem('km_recent_binds', JSON.stringify(recent));
                const su = _u.getSafeUser();
                if (su !== 'Guest') _rdb.put(`/cloud_sync/${su}/recent_binds`, recent).catch(() => {});
            }

            const contentText = this.buildTemplateBBCode(btn, false);
            if (btn.originalIndex === -1 || contentText.includes('... ВАШ ТЕКСТ ...')) {
                this._isActionLocked = false;
                let ok = false;
                try {
                    const eds = Object.values(pageWin.XF?.cache?.editors || {});
                    const ed = (eds.find(x => x?.$target?.is(':visible')) || eds[eds.length - 1])?.ed;
                    if (ed?.html) { ed.html.insert(contentText); ok = true; }
                } catch {}
                if (!ok && pageWin.XF?.insertIntoEditor) {
                    const edC = Array.from(document.querySelectorAll('.js-editor')).filter(e => e.offsetParent !== null).pop();
                    if (edC) { pageWin.XF.insertIntoEditor(edC, contentText, contentText); ok = true; }
                }
                if (!ok) {
                    const edD = Array.from(document.querySelectorAll('.fr-element.fr-view')).filter(e => e.offsetParent !== null).pop();
                    if (edD) { edD.focus(); document.execCommand('insertHTML', false, contentText); }
                }
                return _u.notify?.('Отредактируйте и отправьте.', 'check');
            }

            _u.progress('Публикация...', 'wait');
            try {
                const { titleEl, title, prefixId, baseThreadUrl, tId } = _ui.getThreadInfo();
                const res = await _ui.xfReq(`${baseThreadUrl}/add-reply`, { message: contentText.replace(/<br\s*\/?>/gi, '\n') });
                if (res.errors || res.status === 'error' || (!res.status && !res.redirect)) throw new Error(Array.isArray(res.errors) ? res.errors[0] : 'Ошибка публикации');
                if (titleEl && (btn.prefix !== undefined || btn.closeThread !== undefined)) {
                    const pref = btn.prefix ?? prefixId;
                    await _ui.xfReq(`${baseThreadUrl}/edit`, { title, discussion_open: btn.closeThread !== undefined ? (btn.closeThread ? 0 : 1) : 0, sticky: 0, ...(pref ? { prefix_id: pref } : {}) });
                    if (btn.prefix !== undefined) await this.updateCuratorLog(tId, btn.prefix);
                }
                _u.updateStat(this.state, 'replies'); _rdb.forceSync(); location.reload();
            } catch (err) {
                this._isActionLocked = false;
                _u.progress(err.message || 'Ошибка публикации', 'error');
            }
        }

        initCuratorMenu() {
            window.__kmOpenCurator = () => this.openCuratorMenu();
            if (!this.state.get().curatorMenu || !location.pathname.includes('/forums/') || location.pathname.includes('/threads/')) return;
            if (document.querySelector('.p-breadcrumbs')?.textContent.toLowerCase().includes('жалобы')) _ui.addPageAction('x-cur-btn', 'Отчеты КФ', () => this.openCuratorMenu());
            this.initPrefixButtons();
        }
        initPrefixButtons() {
            if (!location.pathname.includes('/threads/')) return;
            var prefixes = [
              { id: 8, name: "Одобрено", color: "#4ade80" },
              { id: 4, name: "Отказано", color: "#ff5555" },
              { id: 7, name: "Закрыто", color: "#888" },
              { id: 9, name: "На рассм.", color: "#facc15" }
            ];
            prefixes.forEach(function(p) {
              _ui.addPageAction('x-pfx-' + p.id, p.name, function() {
                editThreadData(p.id, false);
                alert(p.name + " установлен");
              });
            });
        }

        async openCuratorMenu() {
            const td = new Date().toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }), qt = parseInt(this.state.get().curatorQuota) || 50, nT = Date.now();
            let q = [];
            try { q = await Promise.race([_cch.get('km_curator_log'), new Promise(r => setTimeout(() => r([]), 1500))]) || []; } catch(e) { q = []; }
            const allTime = q.length;

            const dts = [...new Set([...q.map(x => x.date || td), td])].sort((a, b) => b.split('.').reverse().join('').localeCompare(a.split('.').reverse().join('')));
            const wDts = Array.from({ length: 7 }, (_, i) => new Date(nT - i * 86400000).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit' }));
            const sCs = [['all', '#00e5ff', 'Всего', '<i class="bx bx-bar-chart-alt-2"></i>'], ['ok', '#4ade80', 'Одобрено', '<i class="bx bx-check-circle"></i>'], ['no', '#ff5555', 'Отказано', '<i class="bx bx-x-circle"></i>'], ['tech', '#c084fc', 'Тех. спец', '<i class="bx bx-cog"></i>']].map(([id, c, t, ic]) => `<div class="x-stat-card" style="background:color-mix(in srgb,${c} 8%,transparent);border:1px solid color-mix(in srgb,${c} 20%,transparent)"><div style="font-size:16px;margin-bottom:2px;color:${c};filter:drop-shadow(0 2px 4px #0008)">${ic}</div><div id="x-cur-t-${id}" class="x-stat-val" style="color:${c};text-shadow:0 0 10px color-mix(in srgb,${c} 50%,transparent)">0</div><div style="font-size:8px;color:#aaa;text-transform:uppercase;font-weight:800;letter-spacing:.5px;text-align:center">${t}</div></div>`).join('');
            const c = `<div class="x-content" style="padding:0"><div id="x-cur-my-view" class="x-col br-gap-15 br-p-20"><div class="x-flex br-gap-10"><div class="x-inp-wrap"><span class="x-inp-lbl">НИКНЕЙМ</span><input type="text" id="x-cur-nick" class="x-input br-inp-tall" value="${_u.getUser()}"></div><div class="x-inp-wrap"><span class="x-inp-lbl">ДАТА</span><select id="x-cur-date-sel" class="x-select br-inp-tall">${dts.map(d => `<option value="${d}">${d === td ? 'Сегодня (' + d + ')' : d}</option>`).join('')}</select></div></div><div style="text-align:center;padding:8px;background:rgba(0,229,255,.1);border-radius:8px;margin-bottom:10px;color:#00e5ff;font-weight:bold">Всего за карьеру: ${allTime} тем</div><div class="x-glass br-p-15" style="box-shadow:inset 0 0 10px #0003"><div id="x-cur-progress-wrap" style="margin-bottom:12px"></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${sCs}</div></div><div class="x-col br-gap-8"><span class="x-text-xs br-muted br-bold" style="text-transform:uppercase;letter-spacing:1px;margin-left:4px">📜 Лог за день</span><div id="x-cur-list" class="x-col br-gap-6" style="max-height:160px;overflow-y:auto;scrollbar-width:thin;padding-right:4px"></div></div><div class="x-flex br-gap-10"><button id="x-cur-copy" class="x-btn-save br-btn-cur" style="flex:2;background:linear-gradient(135deg,var(--km-primary),var(--km-accent))">📋СКОПИРОВАТЬ ОТЧЕТ</button><button id="x-cur-week" class="x-btn-save br-btn-cur br-btn-cyan" style="box-shadow:none">НЕДЕЛЯ</button><button id="x-cur-all" class="x-btn-save br-btn-cur" style="background:#c084fc;box-shadow:none">ВСЁ ВРЕМЯ</button></div><button id="x-cur-open-ctrl" class="x-btn-save br-btn-cur" style="display:none;background:rgba(192,132,252,.1);color:#c084fc;border:1px solid #c084fc;box-shadow:none;margin-top:-5px">👑 ПАНЕЛЬ РУКОВОДСТВА</button></div><div id="x-cur-ctrl-view" class="x-col br-gap-15 br-p-20" style="display:none;"><div class="x-flex br-gap-10"><button id="x-ctrl-back" class="x-btn-reset" style="width:42px;height:42px;border-radius:12px;color:#fff;background:#fff1;border:1px solid #fff1">◀</button><button id="x-ctrl-show-list-btn" class="x-btn-save br-btn-cur br-btn-cyan">+ ДОБАВИТЬ КУРАТОРА</button></div><div id="x-ctrl-staff-dropdown" class="x-dark-glass br-col br-gap-6 br-p-10" style="display:none;border-color:rgba(0,229,255,.3);max-height:220px;overflow-y:auto;scrollbar-width:thin;backdrop-filter:blur(10px)"></div><div class="x-inp-wrap"><span class="x-inp-lbl">ДАТА ПРОВЕРКИ</span><select id="x-ctrl-date-sel" class="x-select br-inp-tall">${wDts.map(d => `<option value="${d}">${d === td ? 'Сегодня (' + d + ')' : d}</option>`).join('')}</select></div><div id="x-ctrl-grid" class="x-col br-gap-10" style="max-height:400px;overflow-y:auto;scrollbar-width:thin;padding-right:4px"></div></div></div>`;

            const { modal } = this.buildModal('x-curator-modal', '440px', '', _ui.hModalHead('Отчет КФ'), c);
            const pN = { 13: 'Тех. спецу', 2: 'На рассмотрении', 8: 'Одобрено', 4: 'Отказано', 7: 'Закрыто', 10: 'Команде Проекта', 12: 'Гл. Администратору', 14: 'Ожидание', 9: 'Ожидание', 1: 'Важно' };
            let cD = [];
            const rD = sD => {
                cD = q.filter(x => (x.date || td) === sD);
                const cTot = cD.length, cT = cD.filter(x => x.prefix == 13).length, cO = cD.filter(x => x.prefix == 8).length, cDn = cD.filter(x => x.prefix == 4 || x.prefix == 7).length;
                ['all', 'ok', 'no', 'tech'].forEach((id, i) => modal.querySelector('#x-cur-t-' + id).innerText = [cTot, cO, cDn, cT][i]);
                const pC = cTot >= qt ? '#4ade80' : (cTot > qt / 2 ? '#facc15' : '#ff5555');
                modal.querySelector('#x-cur-progress-wrap').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;color:#888;margin-bottom:8px;font-weight:800;text-transform:uppercase;letter-spacing:.5px"><span>Норма за день</span><span style="color:${pC};font-weight:900;font-size:14px;text-shadow:0 0 10px ${pC}80">${cTot} <span style="font-size:10px;color:#666">/ ${qt}</span></span></div><div style="height:6px;background:#0008;border-radius:6px;overflow:hidden;box-shadow:inset 0 1px 3px #0008;position:relative"><div style="position:absolute;left:0;top:0;height:100%;width:${Math.min(100, cTot / qt * 100)}%;background:${pC};transition:.6s ease;box-shadow:0 0 10px ${pC};border-radius:6px"></div></div>`;
                modal.querySelector('#x-cur-list').innerHTML = cD.length ? cD.map(x => {
                    const pc = x.prefix == 8 ? '#4ade80' : (x.prefix == 4 || x.prefix == 7 ? '#ff5555' : (x.prefix == 13 ? '#c084fc' : '#00e5ff'));
                    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.05);border-radius:10px;font-size:11px;color:#ccc"><div style="display:flex;align-items:center;gap:10px"><span style="color:#666;font-size:10px;font-weight:700">${x.time.slice(0, 5)}</span><a href="https://forum.blackrussia.online/threads/${x.id}/" target="_blank" style="color:#fff;text-decoration:none;font-weight:800">#${x.id}</a></div><span style="background:color-mix(in srgb,${pc} 15%,transparent);color:${pc};padding:3px 8px;border-radius:6px;font-size:9px;font-weight:800;letter-spacing:.5px;text-transform:uppercase">${pN[x.prefix] || 'Префикс ' + x.prefix}</span></div>`;
                }).join('') : '<div style="color:#666;text-align:center;padding:20px;font-size:11px;background:#0003;border-radius:12px;border:1px dashed #fff1">Нет проверок</div>';
            };
            const sel = modal.querySelector('#x-cur-date-sel'); sel.onchange = () => rD(sel.value); rD(sel.value);

            const copyRep = (arr, period) => {
                const n = modal.querySelector('#x-cur-nick').value.trim(), tech = arr.filter(x => x.prefix == 13), tL = tech.map(x => x.url || `https://forum.blackrussia.online/threads/${x.id}/`).join('\n');
                navigator.clipboard?.writeText(`1. Ваш NickName: ${n}\n2. Количество рассмотренных тем ${period}: ${arr.length}\n3. Количество тем, переданных Техническому специалисту: ${tech.length}${tL ? '\n\nСсылки на переданные темы:\n' + tL : ''}`);
                _u.notify('Отчет скопирован', 'check');
            };
            modal.querySelector('#x-cur-copy').onclick = () => copyRep(cD, sel.value === td ? 'за сегодня' : `за ${sel.value}`);
            modal.querySelector('#x-cur-week').onclick = () => copyRep(q, 'за неделю');
            modal.querySelector('#x-cur-all').onclick = () => copyRep(q, 'за всё время');

            _rdb.get(`/chat/roles/${_u.getSafeUser()}`).then(r => { if (r === 'owner' || r === 'mod') modal.querySelector('#x-cur-open-ctrl').style.display = 'block'; });

            const mV = modal.querySelector('#x-cur-my-view'), cV = modal.querySelector('#x-cur-ctrl-view'), cG = modal.querySelector('#x-ctrl-grid'), cS = modal.querySelector('#x-ctrl-date-sel');
            const rCG = () => {
                const tr = _u.safeParse(localStorage.getItem('km_tracked_staff'), []);
                if (!tr.length) return (cG.innerHTML = '<div style="text-align:center;color:#666;font-size:11px;padding:30px;background:#0003;border-radius:16px;border:1px dashed #fff1">Добавьте кураторов для отслеживания.</div>');
                cG.innerHTML = `<div style="text-align:center;color:#00e5ff;font-size:12px;padding:20px">${_ui.loader(16)} Загрузка...</div>`;
                Promise.all(tr.map(n => _rdb.get(`/cloud_sync/${n}/curator_log`).then(d => ({ n, d })).catch(() => ({ n, d: null })))).then(R => {
                    cG.innerHTML = R.map(({ n, d }) => {
                        let t = 0, o = 0, no = 0, tc = 0, wt = 0, lA = 'Нет актива';
                        (d ? (Array.isArray(d) ? d : Object.values(d)).filter(Boolean) : []).forEach(x => {
                            if ((x.date || td) === cS.value) {
                                t++; if (x.prefix == 8) o++; else if (x.prefix == 4 || x.prefix == 7) no++; else if (x.prefix == 13) tc++; else if (x.prefix == 14 || x.prefix == 2) wt++;
                                if (lA === 'Нет актива' || x.time > lA) lA = x.time;
                            }
                        });
                        if (lA !== 'Нет актива') lA = lA.slice(0, 5);
                        const pC = t >= qt ? '#4ade80' : (t > 0 ? '#00e5ff' : '#666');
                        return `<div class="x-col br-gap-10 br-p-15" style="background:rgba(20,20,25,.6);border:1px solid #fff1;border-top:1px solid #fff2;border-radius:16px;box-shadow:0 8px 20px #0005;animation:br-unfold .3s ease"><div class="x-flex-cb" style="align-items:flex-start"><div class="x-flex-cc br-gap-10"><div class="x-flex-cc" style="width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#fff1,#0008);border:1px solid #fff2;font-size:16px;color:#fff;font-weight:900;box-shadow:0 4px 10px #0005">${n[0].toUpperCase()}</div><div class="x-col"><span class="x-text-white br-bold" style="font-size:14px;letter-spacing:.5px">${n}</span><span class="x-text-xs br-bold" style="color:#aaa;margin-top:2px">Актив: <b style="color:${lA === 'Нет актива' ? '#ff5555' : '#ddd'}">${lA}</b></span></div></div><div class="x-col" style="align-items:flex-end"><span class="x-muted br-bold" style="font-size:9px;text-transform:uppercase;letter-spacing:.5px">Норма</span><span style="color:${pC};font-size:22px;font-weight:900;line-height:1;text-shadow:0 0 10px ${pC}66">${t}</span></div></div><div class="x-flex-cb br-mt-5"><div class="x-flex br-gap-6">${[['Одоб', o, '#4ade80'], ['Отк', no, '#ff5555'], ['Тех', tc, '#c084fc'], ['Ожид', wt, '#facc15']].map(([tx, v, c]) => `<div class="x-col br-flex-cc" style="background:color-mix(in srgb,${c} 10%,transparent);padding:6px;border-radius:8px;min-width:40px;border:1px solid color-mix(in srgb,${c} 15%,transparent)"><span style="color:${c};font-size:14px;font-weight:900;line-height:1.2">${v}</span><span style="color:${c};font-size:8px;opacity:.8;text-transform:uppercase;font-weight:800;letter-spacing:.5px">${tx}</span></div>`).join('')}</div><button class="x-ctrl-del br-flex-cc br-h-red" data-nick="${n}" style="border:1px solid rgba(255,50,50,.1);width:34px;height:34px;border-radius:10px;cursor:pointer;">✕</button></div><div style="width:100%;height:4px;background:#0006;border-radius:4px;overflow:hidden;margin-top:4px;box-shadow:inset 0 1px 2px #0008"><div style="width:${Math.min(100, t / qt * 100)}%;height:100%;background:${pC};box-shadow:0 0 8px ${pC};transition:.4s ease"></div></div></div>`;
                    }).join('');
                });
                cG.onclick = e => {
                    const btn = e.target.closest('.x-ctrl-del');
                    if (btn && (this.haptic(), confirm(`Удалить ${btn.dataset.nick}?`))) {
                        localStorage.setItem('km_tracked_staff', JSON.stringify(_u.safeParse(localStorage.getItem('km_tracked_staff'), []).filter(x => x !== btn.dataset.nick)));
                        rCG();
                    }
                };
            };
            cS.onchange = rCG;
            modal.querySelector('#x-cur-open-ctrl').onclick = () => { mV.style.display = 'none'; cV.style.display = 'flex'; rCG(); };
            modal.querySelector('#x-ctrl-back').onclick = () => { cV.style.display = 'none'; mV.style.display = 'flex'; };

            const sD = modal.querySelector('#x-ctrl-staff-dropdown');
            modal.querySelector('#x-ctrl-show-list-btn').onclick = () => {
                this.haptic();
                if (sD.style.display === 'flex') return (sD.style.display = 'none');
                sD.style.display = 'flex'; sD.innerHTML = '<div style="color:#aaa;font-size:11px;text-align:center;padding:10px">Загрузка...</div>';
                _rdb.get('/active_curators').then(d => {
                    if (!d) return (sD.innerHTML = '<div style="color:#888;font-size:11px;text-align:center;padding:10px">Нет кураторов</div>');
                    const tr = _u.safeParse(localStorage.getItem('km_tracked_staff'), []), av = Object.keys(d).filter(n => !tr.includes(n)).sort();
                    if (!av.length) return (sD.innerHTML = '<div style="color:#4ade80;font-size:11px;text-align:center;font-weight:bold;padding:10px">Все отслеживаются</div>');
                    sD.innerHTML = av.map(n => `<div class="x-add-cur-item" data-nick="${n}" style="background:#fff1;border:1px solid #fff1;color:#fff;padding:10px 14px;border-radius:10px;font-size:12px;font-weight:800;cursor:pointer;transition:.2s;display:flex;justify-content:space-between;align-items:center"><span>${n}</span><span style="background:rgba(0,229,255,.15);color:#00e5ff;padding:4px 10px;border-radius:8px;font-size:9px;text-transform:uppercase">Добавить</span></div>`).join('');
                    sD.onclick = e => {
                        const b = e.target.closest('.x-add-cur-item'); if (!b) return;
                        this.haptic();
                        const n = b.dataset.nick, ct = _u.safeParse(localStorage.getItem('km_tracked_staff'), []);
                        if (!ct.includes(n)) { ct.unshift(n); localStorage.setItem('km_tracked_staff', JSON.stringify(ct)); rCG(); _u.notify(`${n} добавлен`, 'check'); }
                        b.remove(); if (!sD.children.length) sD.style.display = 'none';
                    };
                }).catch(() => sD.innerHTML = '<div style="color:#ff5555;font-size:11px;text-align:center;padding:10px">Ошибка</div>');
            };
        }

        initFastMove() {
            const m = this.state.get().fastMove && location.href.match(/threads\/(?:.*?\.)?(\d+)\/?/);
            if (m) _ui.addPageAction('x-fast-move-btn', 'Перенос', () => this.openMoveModal(m[1]));
        }

        openMoveModal(threadId) {
            const moves = _u.safeParse(this.state.get().moveButtons, []);
            const listHtml = !moves.length
                ? '<div style="padding:20px;text-align:center;color:#888;font-size:13px;font-weight:600;">Пусто. Настройте кнопки в меню.</div>'
                : `<div style="display:flex;flex-direction:column;gap:8px;">${moves.map((m, i) => `<button class="x-move-item-btn" data-idx="${i}"><span class="x-mv-txt">${_u.escapeHTML(m.name)}</span><svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></button>`).join('')}</div>`;
            const { close, modal } = this.buildModal('x-move-modal', '320px', '', _ui.hModalHead('Перенести тему'), `<div class="x-content" style="padding:16px 20px;">${listHtml}</div>`);
            modal.querySelector('.x-content').onclick = e => {
                const b = e.target.closest('.x-move-item-btn'); if (!b) return;
                const u = moves[b.dataset.idx].url.trim();
                const nodeId = u.match(/(?:forums|categories)\/(?:[^\/]+\.)?(\d+)(?:\/|$)/i)?.[1] || (/^\d+$/.test(u) ? u : null);
                if (!nodeId) return alert('Неверная ссылка раздела');
                this.moveThread(threadId, nodeId, b, close);
            };
        }

        moveThread(tId, nodeId, btn, onSuccessClose) {
            const orig = btn.innerHTML;
            btn.innerHTML = _ui.loader(18); btn.style.pointerEvents = 'none'; btn.style.justifyContent = 'center';
            const { title, prefixId, baseThreadUrl } = _ui.getThreadInfo();
            _ui.xfReq(`${baseThreadUrl}/move`, { target_node_id: nodeId, redirect_type: 'none', notify_watchers: 0, starter_alert: 0, ...(title ? { title } : {}), ...(prefixId ? { prefix_id: prefixId } : {}) }).then(d => {
                if (d.status === 'ok' || d.redirect) {
                    _u.updateStat(this.state, 'moves'); _rdb.forceSync?.();
                    _u.notify('Тема успешно перенесена', 'check'); onSuccessClose?.();
                    setTimeout(() => location.reload(), 800);
                } else throw new Error(Array.isArray(d.errors) ? d.errors[0] : (d.errors ? Object.values(d.errors)[0] : (d.error || 'Ошибка переноса')));
            }).catch(e => {
                _u.notify(e.message || 'Ошибка сети', 'error');
                btn.innerHTML = orig; btn.style.pointerEvents = 'auto'; btn.style.justifyContent = 'space-between';
            });
        }

        checkAdminMessages() {
            const isO = this.chatData.roles?.[_u.getSafeUser()] === 'owner', g = $('ui-dev-messages-group'), t =$('ui-dev-message-text'), msg = this.chatData.global_msg;
            if (g && t) {
                if (isO) {
                    g.style.display = 'block';
                    t.innerHTML = `<textarea id="x-global-edit" class="x-input" style="width:100%;height:80px;resize:none;margin-bottom:8px;font-size:12px" placeholder="Глобальное сообщение всем юзерам...">${_u.escapeHTML(msg || '')}</textarea><button id="x-global-save" class="x-btn-save" style="width:100%;height:32px;font-size:10px">СОХРАНИТЬ</button>`;
                    $('x-global-save').onclick = () => { const nT =$('x-global-edit').value.trim(); nT ? _rdb.put('/chat/global_msg', nT) : _rdb.delete('/chat/global_msg'); _u.notify('Обновлено', 'check'); };
                } else if (msg) { t.innerHTML = `<div>${_u.escapeHTML(msg).replace(/\n/g, '<br>')}</div>`; g.style.display = 'block'; }
                else g.style.display = 'none';
                if (msg && msg !== GM_getValue('km_last_read_global', '')) ['x-gear', 'x-gear-btn'].map($).concat(document.querySelector('.x-nav-item[data-tab="6"]')).forEach(el => el?.classList.add('x-has-notify'));
            }
            const tab6 = $('x-tab-6');
            if (tab6 && isO && !$('x-owner-panic-btn')) {
                tab6.insertBefore(_u.createEl('button', {
                    id: 'x-owner-panic-btn', className: 'x-btn-reset br-h-red',
                    style: 'width:100%;height:40px;border-radius:12px;font-size:11px;font-weight:900;border:1px dashed rgba(255,50,50,0.4);margin-bottom:15px;text-transform:uppercase;letter-spacing:1px;cursor:pointer;',
                    text: 'АВАРИЙНЫЙ СБРОС КЭШЕЙ СКРИПТА',
                    onclick: () => {
                        this.haptic?.();
                        if (confirm('Сбросить ВСЕ локальные кэши баз данных, чата, галереи и шаблонов?\n\nЭто принудительно стянет свежие данные с Firebase.')) {
                            ['km_chat_meta_cache', 'km_gallery_cache', 'km_tpl_cache_CF', 'km_custom_tpl'].forEach(k => _cch.delete(k));
                            localStorage.removeItem('km_b_c'); _u.notify?.('Кэши сброшены. Перезагрузка...', 'check');
                            setTimeout(() => location.reload(), 800);
                        }
                    }
                }), tab6.lastElementChild);
            }
        }

        buildModal(id, w, s, h, c, onCloseCb = null) {
            const ex = $(id); if (ex) { ex._brCleanup?.(); ex.remove(); }
            const m = _u.createEl('div', { id, className: 'x-ui', style: 'z-index:100010;', html: `<div class="x-box" style="width:clamp(280px,95vw,${w});max-height:90dvh;${s}">${h}${c}</div>` });
            (document.body || document.documentElement).appendChild(m);
            requestAnimationFrame(() => { m.classList.add('active'); if (id !== 'x-chat-modal') document.body.style.overflow = 'hidden'; });

            const controller = new AbortController(), cleanupTasks = [];
            m._abortSignal = controller.signal;
            m._addCleanup = task => typeof task === 'function' && cleanupTasks.push(task);

            const x = () => {
                if (m._isClosing) return;
                m._isClosing = true; m.classList.remove('active'); m.removeAttribute('id');
                const box = m.querySelector('.x-box'); if (box) { box.style.transform = 'scale(0.9) translateY(20px)'; box.style.opacity = '0'; }
                Object.assign(m.style, { opacity: '0', backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)' });
                controller.abort(); cleanupTasks.forEach(t => { try { t(); } catch {} });
                onCloseCb?.();
                if (id !== 'x-chat-modal' && !this.chatOpen && !document.querySelectorAll('.x-ui.active').length) document.body.style.overflow = '';
                setTimeout(() => m.remove(), (parseFloat(this.state.get().smooth) || 0.3) * 1000);
            };
            m._brCleanup = x;
            const b = m.querySelector('.x-btn-close'); if (b) b.onclick = x;
            const isTop = () => Array.from(document.querySelectorAll('.x-ui')).pop() === m;
            m.onclick = e => e.target === m && isTop() && x();
            const esc = e => { if (e.key === 'Escape' && isTop()) { e.preventDefault(); e.stopPropagation(); x(); } };
            document.addEventListener('keydown', esc);
            cleanupTasks.push(() => document.removeEventListener('keydown', esc));
            return { modal: m, close: x, addCleanup: m._addCleanup };
        }

        initAdaptiveDock() {
            ['focusin', 'focusout'].forEach((ev, i) => document.addEventListener(ev, e => {
                if (e.target.closest('input, textarea, [contenteditable="true"]') && this.dockElement) this.dockElement.classList.toggle('hide', !i);
            }));
        }

        initSLA() {
            if (this.slaInterval) { clearInterval(this.slaInterval); this.slaInterval = null; }
            if (this._slaVisHandler) { document.removeEventListener('visibilitychange', this._slaVisHandler); this._slaVisHandler = null; }
            document.querySelectorAll('.x-sla-item').forEach(el => el.remove());
            if (!this.state.get().slaTimer || location.pathname.includes('/threads/')) return;

            const run = () => {
                const limit = this.state.get().slaLength * 3600000, now = Date.now(), wh = window.innerHeight || document.documentElement.clientHeight, updates = [];
                document.querySelectorAll('.structItem:not(.structItem--note):not(.is-deleted)').forEach(row => {
                    const rect = row.getBoundingClientRect();
                    if (rect.bottom < -300 || rect.top > wh + 300 || (row.querySelector('.structItem-status--locked') && !row.querySelector('.structItem-status--sticky'))) return;
                    const timeEl = row.querySelector('.structItem-startDate time'), partsList = row.querySelector('.structItem-parts');
                    if (!timeEl || !partsList) return;
                    const diff = now - Number(timeEl.dataset.brTime || (timeEl.dataset.brTime = parseInt(timeEl.getAttribute('data-time')) * 1000));
                    if (diff > 4320000000) return;
                    let slaLi = partsList.querySelector('.x-sla-item'), isNew = !slaLi;
                    if (isNew) slaLi = _u.createEl('li', { className: 'x-sla-item' });
                    const percent = Math.min(100, (diff / limit) * 100), color = percent > 85 ? '#f87171' : percent > 50 ? '#facc15' : '#4ade80';
                    const timeStr = diff > 86400000 ? `${Math.floor(diff / 86400000)}д ${Math.floor((diff % 86400000) / 3600000)}ч` : `${Math.floor(diff / 3600000)}ч ${Math.floor((diff % 3600000) / 60000)}м`;
                    if (isNew || slaLi.dataset.time !== timeStr) updates.push({ partsList, slaLi, isNew, timeStr, color, percent });
                });
                updates.forEach(u => {
                    if (u.isNew) u.partsList.appendChild(u.slaLi);
                    u.slaLi.dataset.time = u.timeStr; u.slaLi.style.color = u.color;
                    u.slaLi.style.setProperty('--sla-perc', `${100 - u.percent}%`);
                    u.slaLi.innerHTML = `<i class="bx bx-time" style="font-size:12px;margin-right:3px;transform:translateY(1px);"></i><span>${u.timeStr}</span>`;
                });
            };
            const start = () => { if (!this.slaInterval) this.slaInterval = setInterval(() => document.querySelector('.structItem') && run(), 60000); };
            this._slaVisHandler = () => document.hidden ? (clearInterval(this.slaInterval), this.slaInterval = null) : (run(), start());
            document.addEventListener('visibilitychange', this._slaVisHandler);
            run(); if (!document.hidden) start();
        }

        initLeaderPanel() {
            if (!this.state.get().leaderEnabled || !location.pathname.includes('/threads/')) return;
            const bTxt = document.querySelector('.p-breadcrumbs')?.textContent.toLowerCase() || '';
            if (!['государственные организации', 'криминальные организации', 'архив'].some(s => bTxt.includes(s))) return;
            document.querySelectorAll('.message:not(.message--deleted)').forEach(msg => {
                const actionBar = !msg.querySelector('.x-leader-reply-btn') && msg.querySelector('.actionBar-action--reply, .js-replyNewMessage');
                if (actionBar) actionBar.parentNode.insertBefore(_u.createEl('a', { href: '#', className: 'actionBar-action br-leader-reply-btn br-action-btn-new br-btn-purple', style: 'margin-left:8px;', html: '<i class="bx bx-message-rounded-dots" style="font-size:16px;margin-right:4px;"></i> ОТВЕТЫ', onclick: e => { e.preventDefault(); this.openLeaderModal(msg); } }), actionBar);
            });
        }

        openLeaderModal(msgNode) {
            this.haptic();
            let binds = _u.safeParse(localStorage.getItem('km_leader_binds'), []);
            if (!binds.length) localStorage.setItem('km_leader_binds', JSON.stringify(binds = [{ name: 'Одобрено', text: '[CENTER][B][COLOR=#00FF00]Одобрено.[/COLOR][/B][/CENTER]' }, { name: 'Отказано', text: '[CENTER][B][COLOR=#FF0000]Отказано.[/COLOR][/B][/CENTER]' }]));
            let editIdx = -1;
            const renderBinds = () => `<div class="x-col br-gap-8">${binds.map((b, i) => `<div style="display:flex;gap:6px;align-items:center;"><button class="x-ld-send br-sig-item sig-item-btn" data-idx="${i}" style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;">${_u.escapeHTML(b.name)}</button><button class="x-ld-edit br-btn-icon-yellow" data-idx="${i}"><i class="bx bx-edit-alt"></i></button><button class="x-ld-del br-btn-icon-red" style="width:36px;height:36px;flex-shrink:0;" data-idx="${i}">✕</button></div>`).join('')}</div>`;
            const c = `<div class="x-content br-p-20"><div id="x-ld-list" style="max-height:250px;overflow-y:auto;scrollbar-width:thin;padding-right:4px;">${renderBinds()}</div><div class="x-col br-gap-10 br-mt-15" style="padding-top:15px;border-top:1px dashed #fff3;"><input type="text" id="x-ld-new-name" class="x-input br-text-md" placeholder="Название (напр. Одобрено)"><textarea id="x-ld-new-txt" class="x-input br-text-md" placeholder="BB-код ответа..." style="height:70px;resize:none;"></textarea><button id="x-ld-add" class="x-btn-save br-text-sm" style="background:color-mix(in srgb,var(--km-primary) 15%,transparent);color:var(--km-primary);border:1px dashed var(--km-primary);height:38px;box-shadow:none;transition:0.2s;">+ ДОБАВИТЬ ШАБЛОН</button></div></div>`;
            const { modal, close } = this.buildModal('x-leader-modal', '400px', 'width:clamp(280px,95vw,400px);', _ui.hModalHead('Панель лидера'), c);
            const inN = modal.querySelector('#x-ld-new-name'), inT = modal.querySelector('#x-ld-new-txt'), addBtn = modal.querySelector('#x-ld-add');
            const reset = () => { editIdx = -1; inN.value = inT.value = ''; addBtn.innerHTML = '+ ДОБАВИТЬ ШАБЛОН'; addBtn.style.background = 'color-mix(in srgb,var(--km-primary) 15%,transparent)'; addBtn.style.color = addBtn.style.borderColor = 'var(--km-primary)'; };

            modal.querySelector('.x-content').onclick = e => {
                const sB = e.target.closest('.x-ld-send'), eB = e.target.closest('.x-ld-edit'), dB = e.target.closest('.x-ld-del');
                if (sB) { this.haptic(); this.sendLeaderReply(msgNode, this.buildTemplateBBCode({ content: binds[sB.dataset.idx].text, keepColors: true }, false, msgNode), close); }
                else if (eB) { this.haptic(); editIdx = eB.dataset.idx; inN.value = binds[editIdx].name; inT.value = binds[editIdx].text; addBtn.innerHTML = 'СОХРАНИТЬ ИЗМЕНЕНИЯ'; addBtn.style.background = 'rgba(255,204,0,0.15)'; addBtn.style.color = addBtn.style.borderColor = '#ffcc00'; }
                else if (dB) { this.haptic(); binds.splice(dB.dataset.idx, 1); localStorage.setItem('km_leader_binds', JSON.stringify(binds)); modal.querySelector('#x-ld-list').innerHTML = renderBinds(); if (editIdx !== -1) reset(); }
            };
            addBtn.onclick = () => {
                this.haptic(); const n = inN.value.trim(), t = inT.value.trim(); if (!n || !t) return _u.notify('Заполните поля', 'error');
                if (editIdx > -1) binds[editIdx] = { name: n, text: t }; else binds.push({ name: n, text: t });
                localStorage.setItem('km_leader_binds', JSON.stringify(binds)); modal.querySelector('#x-ld-list').innerHTML = renderBinds(); reset();
            };
        }

        sendLeaderReply(msgNode, text, closeCb) {
            const replyBtn = msgNode.querySelector('.actionBar-action--reply');
            if (!replyBtn?.href) return _u.notify('Кнопка ответа не найдена', 'error');
            closeCb(); _u.notify('Получение цитаты...', 'wait');
            const postId = msgNode.getAttribute('data-content')?.match(/\d+/)?.[0] || replyBtn.href.match(/quote=(\d+)/)?.[1] || '';
            _ui.xfReq(postId ? `/posts/${postId}/quote` : replyBtn.href).then(data => {
                const quote = data.quote || data.quoteHtml || (postId ? `[QUOTE="${msgNode.querySelector('.message-inner .username')?.textContent.trim() || 'Пользователь'}, post: ${postId}"]\n...\n[/QUOTE]` : '');
                _u.notify('Отправка...', 'wait');
                return _ui.xfReq(`${_ui.getThreadInfo().baseThreadUrl}/add-reply`, { message: (quote ? quote + '\n\n' : '') + text }).then(res => {
                    if (res.status === 'ok' || res.redirect) {
                        _u.updateStat(this.state, 'replies'); _rdb.forceSync?.();
                        _u.notify('Ответ отправлен', 'check'); setTimeout(() => location.reload(), 600);
                    } else throw new Error(res.errors?.[0] || 'Ошибка публикации');
                });
            }).catch(e => _u.notify(e.message || 'Ошибка сети', 'error'));
        }

        initScroll() {
            let lastY = window.scrollY;
            let ticking = false;
            window.addEventListener('scroll', () => {
                if (!ticking) {
                    window.requestAnimationFrame(() => {
                        const st = window.scrollY;
                        if (this.dockElement && Math.abs(st - lastY) > 10) {
                            this.dockElement.classList.toggle('hide', st > lastY && st > 100);
                            lastY = st;
                        }
                        ticking = false;
                    });
                    ticking = true;
                }
            }, { passive: true });
        }

        createDock() {
            return; // disabled K.Mansory
            document.querySelector('.x-dock')?.remove();
            document.getElementById('x-gear-btn')?.remove();
            document.querySelector('.x-floating-dock')?.remove();

            const s = this.state.get();
            const icon = `<img src="https://i.postimg.cc/NMRnHJ7b/IMG-9347.jpg" style="width:100%;height:100%;border-radius:inherit;object-fit:cover;pointer-events:none;">`;

            if(s.dockEnabled) {
                const d = document.createElement('div'); d.className = 'x-dock';
                this.dockElement = d;
                let l = []; try { l = JSON.parse(s.dockLinks); } catch(e){}
                const cp = window.location.pathname;
                d.innerHTML = `<div class="x-dock-gear" id="x-gear">${icon}</div>` + l.map(x => {
                    if(!x.name || !x.url) return '';
                    let u;
                    try { u = new URL(x.url, window.location.origin).pathname; } catch(e) { u = x.url; }
                    const isA = (u === '/' && cp === '/') || (u !== '/' && cp.startsWith(u));
                    const activeClass = isA ? 'x-active-dock' : '';
if (isA) {
    setTimeout(() => {
        const activeItem = d.querySelector('.x-active-dock');
        if (activeItem) {
            activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, 100);
}
return `<a href="${x.url}" class="x-dock-item ${activeClass}"><span class="x-dock-txt">${x.name}</span></a>`;
                }).join('');
                (document.body||document.documentElement).appendChild(d);
                const savedScroll = GM_getValue('km_dock_scroll', 0);
                if (savedScroll > 0) requestAnimationFrame(() => d.scrollLeft = savedScroll);
                _u.enableHorizontalScroll(d);
                d.addEventListener('scroll', _u.debounce(() => GM_setValue('km_dock_scroll', d.scrollLeft), 150), {passive: true});
                document.getElementById('x-gear').onclick = () => { this.haptic(); this.toggle(); };
            } else {
                const d = document.createElement('div');
                d.className = 'x-floating-dock';
                d.style.cssText = 'position:fixed; z-index:99999; display:flex; gap:8px; align-items:center; touch-action:none; cursor:grab;';
                let [x, y] = [Math.max(0, Math.min(s.gearLeft||20, window.innerWidth-100)), s.gearTop||-1];
                if(y !== -1) {
                    d.style.top = Math.max(0, Math.min(y, window.innerHeight-50)) + 'px';
                    d.style.left = x + 'px';
                } else {
                    d.style.bottom = '20px';
                    d.style.left = x + 'px';
                }
                const b = document.createElement('div');
                b.id = 'x-gear-btn';
                b.className = 'x-dock-gear';
                b.innerHTML = icon;
                b.style.cssText = `background:rgba(20,20,25,0.8); border:1px solid rgba(255,255,255,0.1); width:42px; height:42px; border-radius:12px; backdrop-filter:blur(10px); box-shadow:0 5px 15px rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; cursor:pointer; color:var(--km-primary); transition:transform 0.2s, background 0.2s;`;
                b.onmouseover = () => { if(d.getAttribute('data-drag')!=='1') { b.style.transform = 'scale(1.1)'; b.style.background = '#fff'; } };
                b.onmouseout = () => { if(d.getAttribute('data-drag')!=='1') { b.style.transform = 'scale(1)'; b.style.background = 'rgba(20,20,25,0.8)'; } };
                d.appendChild(b);
                (document.body||document.documentElement).appendChild(d);
                this.dockElement = d;

                let isDrg = false, sX, sY, iX, iY, maxW, maxH;
                const ev = e => e.touches ? e.touches[0] : e;

                const move = e => {
                    let c = ev(e), dx = c.clientX - sX, dy = c.clientY - sY;
                    if(Math.abs(dx) > 15 || Math.abs(dy) > 15) {
                        isDrg = true;
                        d.setAttribute('data-drag', '1');
                    }
                    if(isDrg) {
                        if(e.cancelable && e.type !== 'pointermove') e.preventDefault();
                        d.style.left = Math.max(0, Math.min(iX + dx, maxW)) + 'px';
                        d.style.top = Math.max(0, Math.min(iY + dy, maxH)) + 'px';
                        d.style.bottom = d.style.right = 'auto';
                    }
                };
                const up = () => {
                    d.style.cursor = 'grab';
                    ['mousemove','touchmove','mouseup','touchend'].forEach(E => document.removeEventListener(E, moveUp[E]));
                    if(isDrg) {
                        d.style.transition = 'left var(--km-speed) cubic-bezier(0.2, 0.8, 0.2, 1), top var(--km-speed) cubic-bezier(0.2, 0.8, 0.2, 1)';
                        const r = d.getBoundingClientRect();
                        const cX = r.left + (r.width / 2);
                        const nL = cX < window.innerWidth / 2 ? 10 : window.innerWidth - r.width - 10;
                        d.style.left = nL + 'px';
                        setTimeout(() => {
                            this.state.save('gearLeft', nL);
                            this.state.save('gearTop', r.top);
                        }, 400);
                    }
                    setTimeout(() => { isDrg = false; d.removeAttribute('data-drag'); }, 50);
                };
                const moveUp = { 'mousemove': move, 'touchmove': move, 'mouseup': up, 'touchend': up };
                const down = e => {
                    isDrg = false;
                    d.removeAttribute('data-drag');
                    let c = ev(e), r = d.getBoundingClientRect();
                    sX = c.clientX; sY = c.clientY; iX = r.left; iY = r.top;
                    maxW = window.innerWidth - d.offsetWidth; maxH = window.innerHeight - d.offsetHeight;
                    d.style.transition = 'none';
                    d.style.cursor = 'grabbing';
                    ['mousemove','touchmove','mouseup','touchend'].forEach(E => document.addEventListener(E, moveUp[E], {passive:false}));
                };

                d.addEventListener('mousedown', down);
                d.addEventListener('touchstart', down, {passive:true});

                b.onclick = (e) => {
                    if (d.getAttribute('data-drag') === '1') { e.preventDefault(); e.stopPropagation(); return; }
                    this.haptic();
                    if (this.panel) this.toggle();
                };            }        }
        haptic() { if(this.state.get().vibration && navigator.vibrate) navigator.vibrate(this.state.get().vibDur || 3); }

        createPanel() {
            return; // disabled K.Mansory — стиль только через ⚡ меню
            this.galleryLoaded = false;
            const d=this.state.get(), pR=UIHelpers;
            this.panel=document.createElement('div');this.panel.className='x-ui';

            const styles=`<style>@keyframes brPrevPulse{0%,100%{box-shadow:0 0 0 rgba(0,229,255,0)}50%{box-shadow:0 0 6px rgba(0,229,255,.4)}}.x-prev-toggle{margin-left:12px;font-size:9px;color:#00e5ff;border:1px solid rgba(0,229,255,.4);padding:3px 8px;border-radius:6px;cursor:pointer;text-transform:uppercase;font-weight:800;display:inline-block;transition:transform .2s, box-shadow .2s;animation:brPrevPulse 2s infinite;background:rgba(0,229,255,.05)}.x-prev-toggle:hover{background:rgba(0,229,255,.15);border-color:#00e5ff;color:#fff;box-shadow:0 0 10px rgba(0,229,255,.6);transform:scale(1.05)}.x-prev-box{max-height:0;overflow:hidden;transition:max-height .5s cubic-bezier(.4,0,.2,1),opacity .3s ease;border-radius:8px;opacity:0}.x-prev-box.open{max-height:600px;opacity:1}.x-prev-img{width:100%;height:auto;display:block;border-radius:8px;border:1px solid rgba(255,255,255,.1);object-fit:contain;margin-top:12px}.x-faq-item{border-bottom:1px solid rgba(255,255,255,.05);margin-bottom:5px}.x-faq-head{padding:12px 10px;font-weight:700;font-size:12px;color:#ddd;cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:.2s;border-radius:8px}.x-faq-head:hover{background:rgba(255,255,255,.03);color:#fff}.x-faq-body{font-size:12px;color:#999;margin-top:5px;display:none;line-height:1.5;padding:12px;background:rgba(0,0,0,.2);border-radius:8px;border:1px solid rgba(255,255,255,.02);word-break:break-word}.x-faq-item.open .x-faq-body{display:block;animation:br-unfold .3s var(--km-ease)}.x-arrow{font-size:10px;transition:.3s;opacity:.5}.x-faq-item.open .x-arrow{transform:rotate(180deg);opacity:1}.x-nav-item .x-tab-icon{display:flex;align-items:center;justify-content:center;margin-bottom:6px;height:28px;transition:transform .2s}.x-nav-item .x-tab-icon svg{width:20px;height:20px;min-width:20px;flex-shrink:0;stroke:currentColor;fill:none;stroke-width:2;transition:.3s;stroke-linecap:round;stroke-linejoin:round;opacity:.5}.x-nav-item.active .x-tab-icon svg{opacity:1;stroke:var(--km-primary);filter:drop-shadow(0 2px 5px color-mix(in srgb, var(--km-primary) 40%, transparent))}.x-nav-item.active .x-tab-icon{transform:scale(1.1)}.x-search-wrap{position:relative;flex:1;margin:0 15px;max-width:200px}.x-search-inp{width:100%;height:32px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:0 12px 0 30px;color:#fff;font-size:11px;outline:none;transition:.3s;box-sizing:border-box!important;min-width:0}.x-search-inp:focus{background:rgba(255,255,255,.1);border-color:var(--km-primary);box-shadow:0 0 10px rgba(var(--km-tint),.2)}.x-search-icon{position:absolute;left:10px;top:50%;transform:translateY(-50%);width:14px;height:14px;stroke:#666;fill:none;stroke-width:2.5}.x-prof-card{background:linear-gradient(135deg,rgba(255,255,255,.05),transparent);border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:20px;position:relative;overflow:hidden;margin-bottom:20px}.x-prof-card::before{content:"";position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:radial-gradient(circle at center,var(--km-primary) 0%,transparent 70%);opacity:.05;pointer-events:none}.x-prof-avatar{width:60px;height:60px;border-radius:18px;border:2px solid var(--km-primary);box-shadow:0 0 15px rgba(var(--km-tint),.3);object-fit:cover}.x-s-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:15px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.05)}.x-s-head-l{display:flex;align-items:center;gap:8px}.x-s-bar{width:4px;height:16px;border-radius:4px}.x-s-title{font-size:13px;font-weight:900;text-transform:uppercase;letter-spacing:1px;word-break:break-word}</style>`;
            const header=`<div class="x-header" style="align-items:center;flex-shrink:0;padding:12px 16px;gap:12px;"><div class="x-title" style="flex-shrink:0;display:flex;align-items:center;gap:8px;"><img src="https://i.postimg.cc/NMRnHJ7b/IMG-9347.jpg" style="width:20px;height:20px;border-radius:50%;object-fit:contain;box-shadow:0 0 8px color-mix(in srgb,var(--km-primary) 50%,transparent);"><span style="background:linear-gradient(90deg,#fff,var(--km-primary));-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-size:13px;font-weight:900;letter-spacing:1px">BR STYLE</span></div><div style="flex:1;max-width:240px;position:relative;"><div class="x-search-wrap" style="margin:0;max-width:100%;"><svg class="x-search-icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg><input type="text" id="x-search" class="x-search-inp" placeholder="Поиск настроек..." style="height:32px;font-size:11px;"></div></div><button class="x-btn-close" id="ui-close" style="width:30px;height:30px;font-size:12px;">✕</button></div>`;
            const navIcons=[{n:'Дизайн',p:'bx-palette'},{n:'Элементы',p:'bx-layer'},{n:'Модули',p:'bx-cube-alt'},{n:'Система',p:'bx-cog'},{n:'Темы',p:'bx-window-alt'},{n:'Инфо',p:'bx-user'}];
            const nav = `<div class="x-nav">${navIcons.map((i,idx)=>`<div class="x-nav-item ${idx===0?'active':''}" data-tab="${idx+1}" style="min-width:auto;flex:1;padding:6px 4px;border-radius:8px;"><div class="x-tab-icon" style="margin-bottom:2px;height:20px;"><i class="bx ${i.p}" style="font-size:18px;"></i></div><span style="font-size:9px;">${i.n}</span></div>`).join('')}</div>`;

            const opt=pR.genOpts([['def','Классика'],['glass','Стекло'],['gradient','Градиент'],['glare','Блик'],['anime','Аниме'],['sphere','Сфера'],['galaxy','Галактика'],['holo','Голограмма'],['glow','Свечение']]);
            const pnlOpt=pR.genOpts([['atmos','Atmos'],['bloodred','Bloodred'],['vanilla','Vanilla'],['drab','Drab'],['cinereous','Cinereous'],['blackbean','Blackbean'],['stealth','Stealth'],['sage','Sage'],['desert','Desert'],['nebula','Nebula'],['obsidian','Obsidian']]);
            const fntOpt=pR.genOpts([['Inter','Inter'],['Manrope','Manrope'],['Roboto','Roboto'],['Open Sans','Open Sans'],['Montserrat','Montserrat'],['Exo 2','Exo 2'],['Ubuntu','Ubuntu'],['Comfortaa','Comfortaa'],['Jura','Jura'],['Orbitron','Orbitron'],['Russo One','Russo One']]);

            const t1=`<div id="x-tab-1" class="x-tab-content active"><div class="x-group">${pR.hTitle('Фоны','<div style="display:flex;gap:8px;"><div id="ui-undo-rand" class="x-undo-btn">↩️ Откат</div><div id="ui-rand-btn" class="x-rand-btn"><div class="x-rand-icon-3d"><div class="x-dice-cube"><div class="x-dice-face df-1"><svg class="x-keep-fill" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.5"/></svg></div><div class="x-dice-face df-2"><svg class="x-keep-fill" viewBox="0 0 24 24"><circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="16" r="2.5"/></svg></div><div class="x-dice-face df-3"><svg class="x-keep-fill" viewBox="0 0 24 24"><circle cx="8" cy="8" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="16" cy="16" r="2.5"/></svg></div><div class="x-dice-face df-4"><svg class="x-keep-fill" viewBox="0 0 24 24"><circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/><circle cx="16" cy="16" r="2.5"/></svg></div><div class="x-dice-face df-5"><svg class="x-keep-fill" viewBox="0 0 24 24"><circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="8" cy="16" r="2.5"/><circle cx="16" cy="16" r="2.5"/></svg></div><div class="x-dice-face df-6"><svg class="x-keep-fill" viewBox="0 0 24 24"><circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="8" cy="16" r="2.5"/><circle cx="16" cy="16" r="2.5"/></svg></div></div></div>Рандом</div></div>')}<div class="x-gal-cats" id="x-gal-cats" style="display:flex;flex-wrap:wrap;gap:6px;"></div><div class="x-gal-grid" id="x-gal-grid" style="margin-bottom:15px;max-height:350px;overflow-y:auto;padding-right:5px;"></div><div class="x-input-wrap"><label class="x-upload-btn" style="background:linear-gradient(135deg,color-mix(in srgb,var(--km-primary) 30%,transparent),rgba(0,0,0,.5));border:1px solid var(--km-primary);color:#fff;font-weight:900;text-transform:uppercase;letter-spacing:1px;box-shadow:0 5px 15px color-mix(in srgb,var(--km-primary) 30%,transparent);border-radius:12px;height:45px;transition:.3s;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 20px color-mix(in srgb,var(--km-primary) 50%,transparent)';" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 5px 15px color-mix(in srgb,var(--km-primary) 30%,transparent)';"><i class="bx bx-image-add" style="font-size:20px;"></i> ЗАГРУЗИТЬ СВОИ ОБОИ <input type="file" id="ui-upl" accept="image/*" style="display:none"></label><input type="text" id="ui-bg" value="${d.bg}" class="x-input" placeholder="Ссылка на изображение..."></div></div><div class="x-group">${pR.hTitle('Цвета')}<div class="x-row"><span class="x-txt">Цвет кнопок и меню</span><input type="color" id="ui-p" value="${d.primary}" class="x-color-circle"></div><div class="x-row"><span class="x-txt">Цвет фона и блоков</span><input type="color" id="ui-a" value="${d.accent}" class="x-color-circle"></div><div class="x-row"><span class="x-txt">Цвет границ (Обводка)</span><input type="color" id="ui-b-col" value="${d.border}" class="x-color-circle"></div><div style="margin-top:15px;border-top:1px solid rgba(255,255,255,.05);padding-top:15px"></div>${pR.hToggle('Основной текст','ui-text-on',d.customText)}<div id="set-text-group" style="display:${d.customText?'flex':'none'};justify-content:space-between;margin-top:10px;align-items:center"><span class="x-txt">Цвет основы</span><input type="color" id="ui-f-col" value="${d.fontColor}" class="x-color-circle" style="width:25px;height:25px"></div>${pR.hToggle('Второстепенный текст','ui-sec-text-on',d.customSecText)}<div id="set-sec-text-group" style="display:${d.customSecText?'flex':'none'};justify-content:space-between;margin-top:10px;align-items:center"><span class="x-txt">Цвет деталей</span><input type="color" id="ui-sec-f-col" value="${d.secFontColor}" class="x-color-circle" style="width:25px;height:25px"></div><div class="x-row" style="margin-top:15px;border-top:1px solid rgba(255,255,255,.05);padding-top:15px"><span class="x-txt" style="background:linear-gradient(90deg,#f00,#0f0,#00f);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:800">RGB Mode</span><label class="x-toggle"><input type="checkbox" id="ui-rgb-mode" ${d.rgbMode?'checked':''}><span class="x-slider"></span></label></div></div><div class="x-group">${pR.hTitle('Эффекты')}${pR.hToggle('Подсветка текста','ui-glow-on',d.textGlow)}<div id="set-glow-group" style="display:${d.textGlow?'block':'none'};margin-top:10px;"><div class="x-row" style="margin-bottom:10px"><span class="x-txt">Цвет свечения основы</span><input type="color" id="ui-glow-col" value="${d.textGlowCol}" class="x-color-circle" style="width:25px;height:25px"></div>${pR.hRange('Яркость свечения','ui-glow-rad',d.textGlowRad,1,20,1)}</div><div style="margin-top:15px;border-top:1px solid rgba(255,255,255,.05);padding-top:15px"></div>${pR.hToggle('Размытие (Blur)','ui-blur-on',d.blurEnabled)}<div id="set-blur-group" style="display:${d.blurEnabled?'block':'none'};margin-top:10px;"><input type="range" id="ui-blur" value="${d.blur}" min="0" max="50" class="x-range"></div>${pR.hToggle('Шум (Noise)','ui-noise',d.noise)}${pR.hRange('Прозрачность общего фона','ui-l1',d.l1,0,1,.05)}${pR.hRange('Прозрачность блоков форума','ui-l2',d.l2,0,1,.05)}${pR.hRange('Прозрачность меню и окон','ui-l3',d.l3,0,1,.05)}</div></div>`;
            const t2=`<div id="x-tab-2" class="x-tab-content"><div class="x-group" style="border-color:var(--km-primary);box-shadow:0 0 15px rgba(var(--km-tint),.1);">${pR.hTitle('Глобальный пресет')}${pR.hSel('Стиль всех элементов','ui-s-global','<option value="custom">Пользовательский</option>'+opt,'140px')}</div><div class="x-group">${pR.hTitle('Структура страницы')}${pR.hSel('Верхняя шапка','ui-s-head',opt)}${pR.hSel('Стиль меню настроек','ui-s-panel',pnlOpt)}${pR.hSel('Стиль док-панели','ui-s-dock',opt)}${pR.hSel('Скроллбар','ui-s-scroll',opt)}${pR.hRange('Отступ док-панели','ui-dock-bot',d.dockPos,0,100)}</div><div class="x-group">${pR.hTitle('Оформление блоков')}${pR.hSel('Обводка окон','ui-s-bord',opt)}${pR.hRange('Радиус углов','ui-rad',d.radius,0,30)}${pR.hRange('Толщина границ','ui-b-w',d.bWidth,0,5,.5)}</div><div class="x-group">${pR.hTitle('Компоненты')}${pR.hSel('Вид кнопок','ui-s-btn',opt)}${pR.hSel('Поля ввода','ui-s-inp',opt)}${pR.hSel('Аватарки','ui-s-ava',opt)}${pR.hSel('Префиксы тем','ui-s-prf',opt)}</div><div class="x-group">${pR.hTitle('Шрифт')}${pR.hToggle('Кастомный шрифт','ui-font-on',d.fontEnabled)}<div id="set-font-group" style="display:${d.fontEnabled?'block':'none'};margin-top:10px;"><select id="ui-font" class="x-select" style="margin-bottom:10px">${fntOpt}</select></div></div><div class="x-group">${pR.hTitle('Масштаб интерфейса')}${pR.hToggle('Включить масштабирование','ui-scale-on',d.uiScaleEnabled)}<div id="set-scale-group" style="display:${d.uiScaleEnabled?'block':'none'};margin-top:10px;"><div class="x-row"><span class="x-txt" style="font-size:12px;opacity:.6">Размер: <span id="ui-scale-val">${d.uiScale}%</span></span></div><input type="range" id="ui-scale" value="${d.uiScale}" min="60" max="140" step="5" class="x-range"></div></div></div>`;
            const t3=`<div id="x-tab-3" class="x-tab-content"><div class="x-group">${pR.hTitle('Быстрые ответы "Шаблоны"','<span class="x-prev-toggle" data-prev="x-prev-bind" style="margin:0">Превью</span>')}${pR.hToggle('Отображать кнопки шаблонов','ui-binder-on',d.binderEnabled)}<div id="set-binder-group" style="display:${d.binderEnabled?'block':'none'};margin-top:10px;border-top:1px solid rgba(255,255,255,.05);padding-top:10px;"><div class="x-row"><span class="x-txt" style="font-size:11px;color:#888;">Параметры ответов теперь в самом меню "Шаблоны" (кнопка ОТВЕТЫ -> НАСТРОЙКИ).</span></div></div><div id="x-prev-bind" class="x-prev-box"><img src="https://i.postimg.cc/pT7rfRWb/Screenshot-20260316-125711-Firefox.jpg" class="x-prev-img"></div></div><div class="x-group">${pR.hTitle('Быстрый перенос','<span class="x-prev-toggle" data-prev="x-prev-move" style="margin:0">Превью</span>')}${pR.hToggle('Включить функцию','ui-fast-move',d.fastMove)}<div id="set-move-group" style="display:${d.fastMove?'block':'none'};margin-top:10px;"><div id="x-moves-container"></div><button class="x-upload-btn" id="x-add-move" style="margin-top:10px">+ Кнопка переноса</button></div><div id="x-prev-move" class="x-prev-box"><img src="https://i.postimg.cc/wxCQXsTS/20260316-125343.jpg" class="x-prev-img"></div></div><div class="x-group">${pR.hTitle('Отчеты КФ')}${pR.hToggle('Включить сбор статистики и меню','ui-curator-on',d.curatorMenu)}<div id="set-curator-group" style="display:${d.curatorMenu?'block':'none'};margin-top:10px;border-top:1px solid rgba(255,255,255,.05);padding-top:10px;"><div class="x-row"><span class="x-txt">Дневная норма тем</span></div><input type="number" id="ui-curator-quota" value="${d.curatorQuota}" class="x-input" style="width:100%;margin-top:8px;"></div></div><div class="x-group">${pR.hTitle('Таймер (SLA)','<span class="x-prev-toggle" data-prev="x-prev-sla" style="margin:0">Превью</span>')}${pR.hToggle('Включить','ui-sla',d.slaTimer)}<div id="set-sla-group" style="display:${d.slaTimer?'block':'none'};margin-top:10px;">${pR.hSel('Стиль таймера','ui-sla-style',pR.genOpts([['glass','Стекло'],['line','Линия'],['text','Текст'],['ribbon','Лента']], d.slaStyle))}<div class="x-row" style="margin-top:10px;"><span class="x-txt" style="font-size:12px;opacity:.6">Лимит времени: <span id="ui-sla-val">${d.slaLength} ч.</span></span></div><input type="range" id="ui-sla-len" value="${d.slaLength}" min="12" max="72" step="1" class="x-range"></div><div id="x-prev-sla" class="x-prev-box"><img src="https://i.postimg.cc/NF3ycYS6/Screenshot-20260316-130205-Firefox.jpg" class="x-prev-img"></div></div><div class="x-group">${pR.hTitle('Быстрые росписи','<span class="x-prev-toggle" data-prev="x-prev-sig" style="margin:0">Превью</span>')}${pR.hToggle('Включить функцию','ui-sigs-on',d.sigsEnabled)}<div id="x-prev-sig" class="x-prev-box"><img src="https://i.postimg.cc/L6kfpg4X/Screenshot-20260316-115139-Firefox.jpg" class="x-prev-img"></div></div><div class="x-group">${pR.hTitle('Анализ RP Биографий')}${pR.hToggle('Включить кнопку анализа','ui-bio-on',d.bioCheckEnabled)}</div><div class="x-group">${pR.hTitle('Панель лидера (Госс/ОПГ)')}${pR.hToggle('Включить ответ лидера','ui-leader-on',d.leaderEnabled)}</div><div class="x-group">${pR.hTitle('Нижнее меню (Dock)')}${pR.hToggle('Отображать панель','ui-dock-on',d.dockEnabled)}<div id="set-dock-group" style="display:${d.dockEnabled?'block':'none'};margin-top:10px;border-top:1px solid rgba(255,255,255,.05);padding-top:10px"><span class="x-lbl" style="margin-bottom:10px">🔗 Ссылки панели</span><div id="x-links-container"></div><button class="x-upload-btn" id="x-add-link" style="margin-top:10px">+ Добавить ссылку</button></div></div><div class="x-group">${pR.hTitle('Общий чат')}${pR.hToggle('Отображать иконку чата','ui-chat-on',d.chatEnabled)}</div></div>`;
            const t4=`<div id="x-tab-4" class="x-tab-content"><div class="x-group">${pR.hTitle('Производительность')}${pR.hRange('Глобальная скорость','ui-smooth',d.smooth,.1,2,.1)}${pR.hRange('Скорость док-панели','ui-gear-speed',d.gearSpeed,1,20,.5,'style="direction:rtl"')}<div style="margin-top:15px"></div>${pR.hToggle('Вибрация (Haptic)','ui-vib',d.vibration)}<div id="set-vib-group" style="display:${d.vibration?'block':'none'};margin-top:10px;">${pR.hRange('Сила вибрации (мс)','ui-vib-dur',d.vibDur,1,15,1)}</div><div style="margin-top:15px"></div>${pR.hToggle('Анимация окон','ui-anim-on',d.animEnabled)}<div id="set-anim-group" style="display:${d.animEnabled?'block':'none'};margin-top:10px;">${pR.hSel('Характер анимации','ui-anim-style','<option value="def">Плавная (Слайд)</option><option value="spring">Пружина (Bounce)</option><option value="zoom">Масштаб (Zoom)</option><option value="flip">3D Разворот</option><option value="glitch">Кибер-рывок</option>')}${pR.hRange('Скорость анимации окон','ui-anim-spd-blur',d.animBlurSpeed,.1,1,.1)}</div></div><div class="x-group">${pR.hTitle('Облачное сохранение')}<div style="margin-bottom:10px;">${pR.hToggle('Автосинхронизация','ui-auto-sync',d.autoSync!==false)}</div><div style="display:flex;gap:10px;margin-top:10px"><button id="ui-cloud-save" class="x-btn-save" style="flex:1;height:40px;font-size:11px;background:rgba(0,229,255,.2);color:#00e5ff;border:1px solid #00e5ff;">В ОБЛАКО</button><button id="ui-cloud-load" class="x-btn-save" style="flex:1;height:40px;font-size:11px;background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);">ИЗ ОБЛАКА</button></div><div style="display:flex;gap:10px;margin-top:10px"><button id="ui-exp" class="x-btn-save" style="flex:1;height:35px;font-size:10px;background:transparent;border:1px dashed #666;color:#888;box-shadow:none;">В ФАЙЛ</button><label class="x-btn-save" style="flex:1;height:35px;font-size:10px;background:transparent;border:1px dashed #666;color:#888;box-shadow:none;cursor:pointer;display:flex;align-items:center;justify-content:center;margin:0">ИЗ ФАЙЛА<input type="file" id="ui-imp" accept=".json" style="display:none"></label></div></div></div>`;
            const t5=`<div id="x-tab-5" class="x-tab-content"><div class="x-group">${pR.hTitle('Опубликовать свою тему')}<div class="x-input-wrap" style="margin-bottom:10px;"><input type="text" id="ui-theme-name" class="x-input" placeholder="Название вашей темы..." maxlength="25"></div><button id="ui-theme-pub" class="x-btn-save" style="width:100%;height:40px;font-size:11px;background:rgba(0,229,255,.2);color:#00e5ff;border:1px solid #00e5ff;box-shadow:0 5px 15px rgba(0,229,255,.2);">ОПУБЛИКОВАТЬ В КАТАЛОГ</button></div><div class="x-group">${pR.hTitle('Каталог сообщества','<button id="ui-theme-ref" class="x-btn-reset" style="width:28px;height:28px;font-size:14px;background:rgba(255,255,255,.05);color:#fff;">↺</button>')}<div id="x-themes-list" style="display:flex;flex-direction:column;gap:10px;max-height:400px;overflow-y:auto;padding-right:5px;scrollbar-width:none;"></div></div></div>`;

            const dI=Math.floor((Date.now()-(d.stats.installDate||Date.now()))/86400000);
            const icB = `<div class="x-group" id="ui-req-ico-btn" style="border-color:${dI>=5?'#ffcc00':'#888'};cursor:pointer;background:rgba(255,204,0,0.05);"><div style="display:flex;justify-content:space-between;align-items:center;"><span class="x-lbl" style="color:${dI>=5?'#ffcc00':'#888'};margin:0;">КАСТОМНАЯ ИКОНКА ПРОФИЛЯ</span><span style="background:${dI>=5?'#ffcc00':'#444'};color:#000;padding:4px 8px;border-radius:8px;font-size:10px;font-weight:900;">${dI>=5?'ОТКРЫТЬ':'ЧЕРЕЗ ' + (5-dI) + ' ДН.'}</span></div></div>`;
            const t6=`<div id="x-tab-6" class="x-tab-content"><div class="x-prof-card"><div style="display:flex;align-items:center;gap:20px;position:relative;z-index:1;"><img src="${document.querySelector('.avatar img')?.src||'https://i.postimg.cc/hjv9D92m/image.png'}" class="x-prof-avatar"><div><div style="font-size:16px;font-weight:900;color:#fff;margin-bottom:2px;">${_u.getUser()}</div><div style="font-size:10px;color:var(--km-primary);font-weight:800;text-transform:uppercase;letter-spacing:1px;">ID: ${_u.getUid()==='Guest'?'ГОСТЬ':'#'+_u.getUid()}</div><div style="font-size:10px;color:#666;margin-top:4px;">Активен: ${dI} дн.</div></div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:20px;position:relative;z-index:1;">${[{v:d.stats.replies,t:'ОТВЕТЫ'},{v:d.stats.moves,t:'ПЕРЕНОСЫ'},{v:d.stats.saves,t:'СЕЙВЫ'},{v:d.stats.errors,t:'КРАШИ',c:'#ff5555'}].map(x=>`<div style="background:rgba(0,0,0,.3);padding:10px 5px;border-radius:12px;text-align:center;border:1px solid rgba(255,255,255,.03)"><div style="font-size:16px;font-weight:900;color:${x.c||'#fff'}">${x.v||0}</div><div style="font-size:7px;color:#666;font-weight:800;margin-top:3px;">${x.t}</div></div>`).join('')}</div></div>${icB}<div class="x-group">${pR.hTitle('Руководство пользователя')}${pR.hFaq('Дизайн и тормоза','Если у тебя слабый телефон и форум начал подлагивать при скролле — просто выключи <b>Размытие (Blur)</b> в первой вкладке. Это самый тяжелый эффект для браузера.<br><br>Если текст на фоне красивой картинки плохо читается, покрути ползунки <b>L1, L2, L3</b> — они затемняют фон, блоки и поля ввода соответственно.')}${pR.hFaq('Быстрый перенос (Fast Move)','Это киллер-фича для модераторов. Надоело переносить жалобы через кучу стандартных меню?<br><br>Во вкладке "Модули" добавь кнопки: впиши название (например, "В архив") и вставь ссылку на нужный раздел форума. Теперь внутри любой темы в самом верху появится кнопка <b>Move</b>. Нажал, выбрал нужный архив — тема моментально улетела туда.')}${pR.hFaq('Док-панель (Нижнее меню)','Внизу экрана висит удобная панель с быстрыми ссылками. Чтобы добавить свою — жми "+ Добавить ссылку". Чтобы <b>удалить кнопку</b>, просто сотри её название и сохрани.<br><br>Если панель тебе мешает, выключи тумблер "Отображать панель". Она исчезнет, и останется только плавающая шестеренка настроек, которую можно перетаскивать пальцем по экрану.')}${pR.hFaq('Общий чат','Для открытия чата нажмите на плавающую иконку или кнопку в док-панели. Вы можете общаться с другими пользователями скрипта в реальном времени, прикреплять картинки (нужен ключ от ImgBB), пересылать сообщения и отвечать на них. В чате работает система модерации.')}${pR.hFaq('Быстрые росписи','Включите эту функцию во вкладке «Модули» и добавьте свои любимые фразы для подписей (поддерживаются BB-коды). На форуме при наведении на аватар или ник любого пользователя появится специальная кнопка «Роспись». Нажмите её, выберите нужную заготовку, и скрипт сам оставит сообщение в профиле игрока!')}${pR.hFaq('<span style="color:#00e5ff">Че по безопасности?</span>','<div style="border-left:2px solid #00e5ff;padding-left:10px;">Скрипт полностью безопасен. Он работает <b>только на твоем устройстве</b>. Никакие пароли, логины или куки никуда не передаются и не собираются.<br><br>Вся твоя статистика (кол-во ответов, переносов) лежит строго в локальном кэше твоего браузера. Создателю скрипта автоматически приходят только логи технических ошибок, чтобы можно было оперативно выкатить фикс.</div>')}</div><div class="x-group" style="border-color:var(--km-primary)">${pR.hTitle('Предложение или Баг')}<textarea id="ui-suggest-text" class="x-input" style="height:60px;resize:none;margin-bottom:10px;font-size:12px;" placeholder="Текст сообщения..."></textarea><button id="ui-suggest-send" class="x-btn-save" style="height:35px;font-size:11px;">ОТПРАВИТЬ</button></div><div style="text-align:center;padding:10px 0 20px;"><div style="font-size:20px;font-weight:900;background:linear-gradient(to right,#fff,#888);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">КУРАТОР ФОРУМА</div><div style="font-size:10px;color:#666;font-weight:600;margin-top:8px;">by <a href="${APP_CONFIG.vk_link}" target="_blank" style="background:linear-gradient(90deg,#fff,var(--km-primary));-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-decoration:none;font-weight:800;transition:.2s">${APP_CONFIG.author}</a> • <a href="${APP_CONFIG.vk_link}" target="_blank" style="color:var(--km-primary);text-decoration:none;transition:.2s">Баги? Напиши сюда</a></div></div></div>`;

            this.panel.innerHTML = `<div class="x-box" style="display:flex;flex-direction:column;height:85dvh;min-height:min(550px, 85dvh);max-height:800px;padding:0;">${styles}${header}${nav}<div class="x-content" style="flex:1;overflow-y:auto;padding:24px;box-sizing:border-box;scrollbar-gutter:stable;">${t1}${t2}${t3}${t4}${t5}${t6}</div><div class="x-footer"><button class="x-btn-reset" id="ui-reset">↺</button><button class="x-btn-save" id="ui-save">СОХРАНИТЬ</button></div></div>`;

            (document.body||document.documentElement).appendChild(this.panel);

            Object.entries({animStyle:'ui-anim-style',font:'ui-font',stylePanel:'ui-s-panel',styleBorder:'ui-s-bord',styleHeader:'ui-s-head',styleDock:'ui-s-dock',styleBtn:'ui-s-btn',styleInp:'ui-s-inp',stylePrf:'ui-s-prf',styleAva:'ui-s-ava',styleScroll:'ui-s-scroll',slaStyle:'ui-sla-style'}).forEach(([k,id])=>{const e=document.getElementById(id);if(e)e.value=d[k]});

            const styleSelects = ['ui-s-head', 'ui-s-scroll', 'ui-s-bord', 'ui-s-btn', 'ui-s-inp', 'ui-s-ava', 'ui-s-prf', 'ui-s-dock'];
            const globalSel = document.getElementById('ui-s-global');
            const checkGlobalState = () => {
                const firstVal = document.getElementById(styleSelects[0])?.value;
                const isAllSame = styleSelects.every(id => {
                    const el = document.getElementById(id);
                    return el && el.value === firstVal;
                });
                if (globalSel) globalSel.value = isAllSame ? firstVal : 'custom';
            };
            if (globalSel) {
                globalSel.addEventListener('change', () => {
                    if (globalSel.value !== 'custom') {
                        styleSelects.forEach(id => {
                            const el = document.getElementById(id);
                            if (el) el.value = globalSel.value;
                        });
                    }
                });
            }
            styleSelects.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.addEventListener('change', checkGlobalState);
            });
            checkGlobalState();

            this.renderListEdit('links');
            this.renderListEdit('moves');
            this.bindEvents();
        }

        initSignatures() {
            if (!this.state.get().sigsEnabled) {
                document.querySelectorAll('.x-sig-btn-msg, .x-sig-btn-prof, .x-sig-btn-tooltip').forEach(e => e.remove());
                return;
            }

            const myId = pageWin.XF?.config ? String(pageWin.XF.config.userId) : null;
            const myName = _u.getSafeUser().toLowerCase().trim();
            const isMe = (id, name) => (myId && id && myId === id) || (myName !== 'guest' && name === myName);

            const injectBtn = (container, cls, getUrl) => {
                if (!container || container.querySelector('.' + cls)) return;
                const b = document.createElement('a');
                b.href = '#';
                b.className = `button button--link ${cls}`;
                b.style.cssText = 'text-transform:none !important; letter-spacing:normal !important; font-weight:inherit !important; cursor:pointer; vertical-align:middle;';
                b.innerHTML = '<span class="button-text">Роспись</span>';
                b.onclick = e => { e.preventDefault(); this.openSigModal(getUrl()); };
                const groups = container.querySelectorAll('.buttonGroup');
                const target = groups.length > 0 ? groups[0] : container;
                target.appendChild(b);
            };

            const ph = document.querySelector('.memberHeader-buttons');
            if (ph) {
                const profUser = document.querySelector('.memberHeader-name .username, .memberHeader-name');
                const profId = profUser?.getAttribute('data-user-id');
                const profName = profUser ? profUser.textContent.replace(/[.#$\[\]]/g, '').toLowerCase().trim() : '';
                if (!isMe(profId, profName)) {
                    injectBtn(ph, 'x-sig-btn-prof', () => window.location.href.replace(/\/?$/, '/'));
                }
            }

            document.querySelectorAll('.memberTooltip').forEach(tt => {
                if (tt.querySelector('.x-sig-btn-tooltip')) return;
                const userLink = tt.querySelector('.memberTooltip-name a.username, .memberTooltip-name a[href*="/members/"]');
                if (!userLink?.href) return;
                const cardId = tt.getAttribute('data-user-id') || userLink.getAttribute('data-user-id');
                const cardName = userLink.textContent.replace(/[.#$\[\]]/g, '').toLowerCase().trim();
                if (!isMe(cardId, cardName)) {
                    let ab = tt.querySelector('.memberTooltip-actions');
                    if (!ab) {
                        ab = document.createElement('div');
                        ab.className = 'memberTooltip-actions';
                        const bg = document.createElement('span');
                        bg.className = 'buttonGroup';
                        ab.appendChild(bg);
                        (tt.querySelector('.memberTooltip-body') || tt).appendChild(ab);
                    }
                    injectBtn(ab, 'x-sig-btn-tooltip', () => userLink.href);
                }
            });

            // динамические tooltip / сообщения — подставляем кнопку снова
            if (!this._sigObs) {
                this._sigObs = new MutationObserver(() => {
                    if (!this.state.get().sigsEnabled) return;
                    try { this.initSignatures(); } catch (e) {}
                });
                this._sigObs.observe(document.body, { childList: true, subtree: true });
            }
        }

    initChat() {
        this.chatData = {messages:{},mutes:{},roles:{},users:{},bans:{},regDates:{},levels:{},custom_badges:{},custom_icons:{}};
        this.chatLastRead = Number(GM_getValue('km_chat_last_t', Date.now()));
        this.chatOpen = false;

        this.getBadge = (r, b, l) => {
            const t = r === 'owner' ? 'own' : (r === 'mod' || b === 'mod' ? 'mod' : `l${Math.max(1, Math.min(5, b || l || 1))}`);
            return `<svg class="x-user-badge bg-${t}" viewBox="0 0 100 100"><use href="#b-${t}"></use></svg>`;
        };

        this.renderBadges = () => {
            if (!this.chatData || !this.chatData.users || Object.keys(this.chatData.users).length === 0) return;
            if (!this._badgeCache) this._badgeCache = {};

            document.querySelectorAll('.username:not(.x-badge-done)').forEach(el => {
                el.classList.add('x-badge-done');

                const rN = Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() || el.textContent.trim();
                const sN = _u.getSafeUser() === rN ? _u.getSafeUser() : rN.replace(/[.#$\[\]]/g, '');

                if (this.chatData.users[sN]) {
                    if (el.querySelector('.x-user-badge')) return;

                    if (this._badgeCache[sN]) {
                        el.insertAdjacentHTML('beforeend', this._badgeCache[sN]);
                        return;
                    }

                    const isMe = sN === _u.getSafeUser();
                    const r = (this.chatData.roles || {})[sN], cb = (this.chatData.custom_badges || {})[sN], lvl = (this.chatData.levels || {})[sN] || 1, cIco = (this.chatData.custom_icons || {})[sN];
                    const ls = (this.chatData.last_seen || {})[sN];

                    if (!isMe && r !== 'owner' && (!ls || Date.now() - ls > 259200000)) return;
                    let ic = '';
                    const dInst = Math.floor((Date.now() - (this.state.get().stats.installDate || Date.now())) / 86400000);

                    if (cIco) {
                        ic = `<img src="${_u.escapeHTML(cIco)}" class="x-user-badge br-c-ico-btn" style="width:1.05em;height:1.05em;margin-left:4px;border-radius:4px;vertical-align:middle;box-shadow:0 0 5px rgba(0,0,0,0.4);object-fit:cover;${isMe ? 'cursor:pointer;transition:0.2s;' : ''}">`;
                    } else {
                        ic = this.getBadge(r, cb, lvl);
                        if (isMe && dInst >= 5) ic += `<span class="x-user-badge br-c-ico-btn" style="width:1.05em;height:1.05em;margin-left:4px;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.1);border-radius:4px;vertical-align:middle;cursor:pointer;font-size:0.9em;transition:0.2s;font-weight:bold;">+</span>`;
                    }

                    this._badgeCache[sN] = ic;
                    el.insertAdjacentHTML('beforeend', ic);

                    if (isMe && !window._brIcoListenerBound) {
                        document.addEventListener('click', ev => {
                            if (ev.target.closest('.x-c-ico-btn')) { ev.preventDefault(); ev.stopPropagation(); this.openCustomIconModal(); }
                        });
                        window._brIcoListenerBound = true;
                    }
                }
            });
        };

        this.injectChatBtn=()=>{this.renderBadges();if(!this.state.get().chatEnabled){const t=document.getElementById('x-chat-toggle');if(t)t.remove();return;}if(document.getElementById('x-chat-toggle'))return;
            const d = document.querySelector('.x-dock'), fd = document.querySelector('.x-floating-dock');
            const chatIcon = `<i class="bx bx-message-square-dots" style="font-size:24px;filter:drop-shadow(0 0 5px color-mix(in srgb, var(--km-primary) 40%, transparent));"></i>`;
            const h = `<div class="x-dock-gear" id="x-chat-toggle" style="color:var(--km-primary);position:relative;">${chatIcon}</div>`;
            if (d) { const g = d.querySelector('#x-gear'); if (g) { g.insertAdjacentHTML('afterend', h); document.getElementById('x-chat-toggle').style.marginLeft = '4px'; } else d.insertAdjacentHTML('beforeend', h); }
            else if (fd) { const w = document.createElement('div'); w.innerHTML = h; const b = w.firstElementChild; b.style.cssText = 'background:rgba(20,20,25,0.8);border:1px solid rgba(0,229,255,0.2);width:42px;height:42px;border-radius:12px;backdrop-filter:blur(10px);box-shadow:0 5px 15px rgba(0,229,255,0.2);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform 0.2s, background 0.2s;'; b.onmouseover = () => { if(fd.getAttribute('data-drag')!=='1') { b.style.transform = 'scale(1.1)'; b.style.background = '#00e5ff'; b.style.color = '#fff'; } }; b.onmouseout = () => { if(fd.getAttribute('data-drag')!=='1') { b.style.transform = 'scale(1)'; b.style.background = 'rgba(20,20,25,0.8)'; b.style.color = '#00e5ff'; } }; fd.appendChild(b); }
            else { const w = document.createElement('div'); w.innerHTML = h; const b = w.firstElementChild; b.style.cssText = 'position:fixed;top:80px;right:20px;z-index:99999;background:rgba(20,20,25,0.8);border:1px solid rgba(0,229,255,0.2);width:42px;height:42px;border-radius:12px;backdrop-filter:blur(10px);box-shadow:0 5px 15px rgba(0,229,255,0.2);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform 0.2s, background 0.2s;'; (document.body||document.documentElement).appendChild(b); }
            const t = document.getElementById('x-chat-toggle');
            if (t) t.onclick = (e) => { const f = document.querySelector('.x-floating-dock'); if (f && f.getAttribute('data-drag') === '1') { e.preventDefault(); e.stopPropagation(); return; } this.haptic(); this.openChatModal(); };
        };

        this.injectChatBtn();

        const dbUrl = API_ENDPOINTS.mainDB;

        const fetchMetadata = async () => {
            const cacheKey = 'km_chat_meta_cache';
            const cached = await _cch.get(cacheKey) || {time:0, data:{}};

            const chatNodes = ['users', 'regDates', 'levels', 'global_msg', 'min_version', 'rules', 'global_bg', 'global_bg_data', 'locked', 'slowmode', 'last_seen'];
            const newData = {};
            let hasErrors = false;

            const modPromise = _mdb.get('/')
                .then(modData => {
                    if (modData === null) {
                        ['bans', 'mutes', 'roles', 'custom_badges', 'custom_icons', 'avatars'].forEach(k => {
                            this.chatData[k] = {};
                            newData[k] = {};
                        });
                    } else if (typeof modData === 'object') {
                        ['bans', 'mutes', 'roles', 'custom_badges', 'custom_icons', 'avatars'].forEach(k => {
                            this.chatData[k] = modData[k] || {};
                            newData[k] = modData[k] || {};
                        });
                    } else { hasErrors = true; }
                })
                .catch(() => { hasErrors = true; });

            if (Date.now() - cached.time < 1500000 && Object.keys(cached.data).length > 0) {
                Object.assign(this.chatData, cached.data);
                modPromise.then(() => {
                    this.checkAndRegisterId();
                    this.renderBadges();
                    if (this.checkAdminMessages) this.checkAdminMessages();
                });
                return;
            }

            const chatPromise = _rdb.get('/chat')
                .then(d => {
                    if (d && typeof d === 'object') {
                        chatNodes.forEach(node => {
                            if (d[node] !== undefined && d[node] !== null) {
                                this.chatData[node] = d[node];
                                newData[node] = d[node];
                            } else {
                                delete this.chatData[node];
                            }
                        });
                    } else { hasErrors = true; }
                })
                .catch(() => { hasErrors = true; });

            Promise.all([modPromise, chatPromise]).then(() => {
                if (hasErrors && Object.keys(cached.data).length > 0) {
                    Object.assign(this.chatData, cached.data);
                } else if (!hasErrors) {
                    _cch.set(cacheKey, { time: Date.now(), data: newData });
                }
                this.checkAndRegisterId();
                this.renderBadges();
                if (this.checkAdminMessages) this.checkAdminMessages();
            });
        };

        if (window.requestIdleCallback) {
            window.requestIdleCallback(() => fetchMetadata(), { timeout: 3000 });
        } else {
            setTimeout(fetchMetadata, 1500);
        }
    }

    checkAndRegisterId() {
        const u = _u.getUser(), su = _u.getSafeUser();
        if (u === 'Guest') return;

        const savedNick = localStorage.getItem('km_saved_nick');
        if (savedNick && savedNick !== 'Guest' && savedNick !== su) {
            _u.notify('Смена ника: перенос данных в облаке...', 'wait');

            const mv = (db, k1, k2) => db.get(k1).then(v => { if (v !== null) { db.put(k2, v); } return v; });
            mv(DB, `/cloud_sync/${savedNick}`, `/cloud_sync/${su}`);
            mv(DB, `/chat/users/${savedNick}`, `/chat/users/${su}`).then(id => {
                if (id) ['levels', 'roles', 'mutes', 'last_seen', 'regDates'].forEach(n => mv(DB, `/chat/${n}/${savedNick}`, `/chat/${n}/${su}`));
            });
            ['custom_icons', 'avatars'].forEach(n => mv(ModDB, `/${n}/${savedNick}`, `/${n}/${su}`));

            setTimeout(() => _u.notify('Данные успешно перенесены на новый ник!', 'check'), 3000);
        }
        localStorage.setItem('km_saved_nick', su);

        if (!this.chatData.users) this.chatData.users = {};
        const r = (this.chatData.roles || {})[su];

        const st = this.state.get().stats || {};
        const inst = st.installDate || Date.now();
        const dy = Math.floor((Date.now() - inst) / 86400000);
        let lv = 1;
        if(dy >= 50) lv = 5;
        else if(dy >= 30) lv = 4;
        else if(dy >= 20) lv = 3;
        else if(dy >= 10) lv = 2;

        if(r !== 'owner' && (this.chatData.levels || {})[su] !== lv) {
            _rdb.put(`/chat/levels/${su}`, lv);
            if(!this.chatData.levels) this.chatData.levels = {};
            this.chatData.levels[su] = lv;
        }

        if (r === 'owner') {
            if (this.chatData.users[su] !== 1000) {
                _rdb.put(`/chat/users/${su}`, 1000);
                _rdb.put(`/chat/regDates/${su}`, Date.now());
                this.chatData.users[su] = 1000;
                localStorage.setItem('km_chat_id', '1000');
            }
        } else if (!this.chatData.users[su]) {
            const localId = localStorage.getItem('km_chat_id');
            if (localId && localId !== 'Guest' && localId !== '1000') {
                this.chatData.users[su] = Number(localId);
                _rdb.put(`/chat/users/${su}`, Number(localId));
            } else {
                const regL = Number(localStorage.getItem('km_reg_lock') || 0);
                if (this._isRegistering || (regL > 0 && Date.now() - regL < 30000)) return;

                localStorage.setItem('km_reg_lock', Date.now().toString());
                this._isRegistering = true;

                _rdb.get('/chat/users').then(serverUsers => {
                    if (serverUsers && serverUsers[su]) {
                        this.chatData.users[su] = serverUsers[su];
                        localStorage.setItem('km_chat_id', serverUsers[su].toString());
                        this._isRegistering = false;
                        return;
                    }

                    let allIds = Object.values(serverUsers || {}).map(Number).filter(id => !isNaN(id));
                    let n = Math.floor(Math.random() * 99000) + 1000;
                    let attempts = 0;

                    while ((allIds.includes(n) || n === 1000) && attempts < 200) {
                        n = Math.floor(Math.random() * 99000) + 1000;
                        attempts++;
                    }
                    if (attempts >= 200) n = (Date.now() % 900000) + 100000;

                    this.chatData.users[su] = n;
                    localStorage.setItem('km_chat_id', n.toString());

                    _rdb.put(`/chat/users/${su}`, n);
                    _rdb.put(`/chat/regDates/${su}`, Date.now());

                    const rT = this.chatData.rules ? `<br><br>📜 <b>ПРАВИЛА:</b> ${this.chatData.rules}` : '';
                    _rdb.post('/chat/messages', { name: 'SYSTEM', text: `[WELCOME]🚀 Добро пожаловать, <b>${u}</b> (#${n})! Мы рады тебя видеть.${rT}`, time: Date.now() });

                    setTimeout(() => { this._isRegistering = false; }, 2000);
                }).catch(() => {
                    this._isRegistering = false;
                    localStorage.removeItem('km_reg_lock');
                });
            }
        } else if (this.chatData.users[su]) {
            localStorage.setItem('km_chat_id', this.chatData.users[su].toString());
        }

        if (!this.hBeatDone) {
            this.hBeatDone = true;
            const mH = () => {
                if (document.hidden) return;
                const now = Date.now();
                if (now - GM_getValue('km_last_ping', 0) > 1800000) {
                    _rdb.put(`/chat/last_seen/${su}`, now);
                    GM_setValue('km_last_ping', now);
                }
                if (now - GM_getValue('km_last_av_sync', 0) > 3600000) {
                    const myAv = document.querySelector('.avatar img')?.src;
                    if (myAv && (!this.chatData.avatars || this.chatData.avatars[su] !== myAv)) {
                        _mdb.put(`/avatars/${su}`, myAv);
                        if (!this.chatData.avatars) this.chatData.avatars = {};
                        this.chatData.avatars[su] = myAv;
                        GM_setValue('km_last_av_sync', now);
                    }
                }
            };
            document.addEventListener('visibilitychange', mH); setInterval(mH, 1800000); mH();
        }

        let tot = Object.keys(this.chatData.users || {}).length;
        const uBtnBadge = document.querySelector('#x-users-panel-btn span:last-child');
        if (uBtnBadge) uBtnBadge.innerText = `ВСЕГО: ${tot}`;
    }

    openCustomIconModal() {
            document.getElementById('x-c-ico-modal')?.remove();
            const su = _u.getSafeUser();
            const cIco = (this.chatData.custom_icons || {})[su];
            const dInst = Math.floor((Date.now() - (this.state.get().stats.installDate || Date.now())) / 86400000);
            const r = (this.chatData.roles || {})[su];
            const hasAccess = dInst >= 5 || r === 'owner' || cIco;
            const h = _ui.hModalHead('Кастомная иконка');
            let c = '';

            if (!hasAccess) {
                c = `<div class="x-content" style="padding:20px;text-align:center;"><div style="font-size:40px;margin-bottom:10px;">⏳</div><div style="font-size:13px;color:#fff;font-weight:bold;margin-bottom:10px;">Функция недоступна</div><div style="font-size:11px;color:#aaa;line-height:1.5;">Требуется 5 дней активного использования.<br>Осталось: <b style="color:var(--km-primary);">${5 - dInst} дн.</b>.</div></div>`;
            } else {
                c = `<div class="x-content" style="padding:20px;display:flex;flex-direction:column;gap:15px;"><div style="display:flex;align-items:center;gap:15px;background:rgba(255,255,255,0.05);padding:15px;border-radius:12px;border:1px solid rgba(255,255,255,0.1);"><img id="x-c-ico-prev" src="${cIco || 'https://i.postimg.cc/hjv9D92m/image.png'}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;border:1px solid var(--km-primary);"><div style="display:flex;flex-direction:column;gap:4px;"><span style="font-size:12px;color:#fff;font-weight:bold;">Ваша иконка</span><span style="font-size:10px;color:#888;">${cIco ? 'Установлена' : 'Не установлена'}</span></div></div><input type="text" id="x-c-ico-inp" class="x-input" placeholder="Прямая ссылка на картинку" value="${cIco || ''}" style="font-size:12px;"><div style="display:flex;gap:10px;"><button id="x-c-ico-send" class="x-btn-save" style="flex:1;height:40px;font-size:11px;">${cIco ? 'ОБНОВИТЬ ИКОНКУ' : 'СОХРАНИТЬ ИКОНКУ'}</button>${cIco ? `<button id="x-c-ico-del" class="x-btn-reset" style="width:40px;height:40px;border-radius:14px;background:rgba(255,50,50,0.1);color:#ff5555;font-weight:bold;" title="Сбросить иконку">✕</button>` : ''}</div></div>`;
            }

            const { close, modal } = this.buildModal('x-c-ico-modal', '400px', 'min-width:300px;max-width:90vw;min-height:200px;max-height:90vh;display:flex;flex-direction:column;', h, c);

            if (hasAccess) {
                const inp = modal.querySelector('#x-c-ico-inp'), prev = modal.querySelector('#x-c-ico-prev');
                const sendBtn = modal.querySelector('#x-c-ico-send'), delBtn = modal.querySelector('#x-c-ico-del');

                inp.oninput = () => { if (inp.value.trim().startsWith('http')) prev.src = inp.value.trim(); };

                const updIco = (url) => {
                    if (url) { if(!this.chatData.custom_icons) this.chatData.custom_icons = {}; this.chatData.custom_icons[su] = url; }
                    else if (this.chatData.custom_icons) delete this.chatData.custom_icons[su];
                    if (this._badgeCache) delete this._badgeCache[su];
                    _cch.delete('km_chat_meta_cache');
                    document.querySelectorAll('.username.x-badge-done').forEach(el => {
                        el.classList.remove('x-badge-done');
                        el.querySelectorAll('.x-user-badge').forEach(b => b.remove());
                    });
                    this.renderBadges();
                    close();
                };

                if (delBtn) delBtn.onclick = () => {
                    this.haptic(); delBtn.style.pointerEvents = 'none';
                    _mdb.delete(`/custom_icons/${su}`).then(() => { _u.notify('Иконка удалена', 'check'); updIco(null); });
                };

                sendBtn.onclick = () => {
                    this.haptic(); const url = inp.value.trim(); if (!url) return _u.notify('Введите ссылку', 'error');
                    sendBtn.innerHTML = 'ОБРАБОТКА...'; sendBtn.style.pointerEvents = 'none';
                    _mdb.put(`/custom_icons/${su}`, url).then(() => { _u.notify('Иконка установлена', 'check'); updIco(url); })
                    .catch(() => { _u.notify('Ошибка сети', 'error'); sendBtn.innerHTML = 'ПОВТОРИТЬ'; sendBtn.style.pointerEvents = 'auto'; });
                };
            }
        }

        openBansModal() {
            const su = _u.getSafeUser();
            if ((this.chatData.roles || {})[su] !== 'owner' && su !== 'Maras_Kalashnikov') return;

            const h = _ui.hModalHead('УПРАВЛЕНИЕ БАНАМИ');

            const renderBans = () => {
                const bans = this.chatData.bans || {};
                const users = this.chatData.users || {};
                const bKeys = Object.keys(bans).filter(k => bans[k]).sort();

                const wrapperStart = '<div style="display:flex;flex-direction:column;gap:8px;max-height:350px;overflow-y:auto;padding-right:5px;scrollbar-width:thin;">';
                const wrapperEnd = '</div>';

                if (bKeys.length === 0) {
                    return `${wrapperStart}<div style="color:#888;font-size:12px;text-align:center;padding:20px;background:rgba(0,0,0,0.2);border-radius:12px;border:1px dashed rgba(255,255,255,0.1);">Бан-лист пуст.</div>${wrapperEnd}`;
                }

                return wrapperStart + bKeys.map(nick => `<div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.03);padding:10px 12px;border-radius:10px;border:1px solid rgba(255,50,50,0.2);"><div><span style="color:#888;margin-right:8px;font-size:10px;">#${users[nick] || '----'}</span><b style="color:#fff;font-size:12px;">${nick}</b></div><button class="x-unban-btn br-btn-save" data-nick="${_u.escapeHTML(nick)}" data-id="${users[nick] || '----'}" style="height:28px;padding:0 12px;font-size:10px;background:rgba(74,222,128,0.15);color:#4ade80;border:1px solid #4ade80;border-radius:8px;width:auto;box-shadow:none;">РАЗБАНИТЬ</button></div>`).join('') + wrapperEnd;
            };

            const c = `<div class="x-content" style="padding:20px;display:flex;flex-direction:column;gap:15px;">
                <div style="display:flex;gap:10px;">
                    <input type="text" id="x-ban-inp" class="x-input" placeholder="Никнейм нарушителя..." style="flex:1;height:40px;font-size:12px;">
                    <button id="x-ban-add-btn" class="x-btn-save" style="height:40px;padding:0 15px;font-size:11px;background:rgba(255,50,50,0.2);color:#ff5555;border:1px solid #ff5555;width:auto;box-shadow:none;">ЗАБАНИТЬ</button>
                </div>
                <div id="x-bans-list-wrap">${renderBans()}</div>
            </div>`;

            const { modal } = this.buildModal('x-bans-modal', '400px', 'border:1px solid rgba(255,50,50,0.3);box-shadow:0 20px 80px rgba(0,0,0,0.9);z-index:100030;', h, c);

            const updBans = () => setTimeout(() => { modal.querySelector('#x-bans-list-wrap').innerHTML = renderBans(); }, 200);

            modal.querySelector('#x-bans-list-wrap').onclick = (e) => {
                const b = e.target.closest('.x-unban-btn');
                if (!b) return;
                this.haptic();
                this.performChatAction('unban', b.dataset.nick, b.dataset.id);
                updBans();
            };

            modal.querySelector('#x-ban-add-btn').onclick = () => {
                this.haptic(); const i = modal.querySelector('#x-ban-inp'), n = i.value.trim().replace(/[.#$\[\]]/g, '');
                if (!n) return _u.notify('Введите никнейм', 'error');
                this.performChatAction('ban', n, (this.chatData.users || {})[n] || '----');
                i.value = ''; updBans();
            };
        }

        openUsersListModal() {
            if (document.getElementById('x-users-modal')) return;

            const su = _u.getSafeUser();
            const isOwner = (this.chatData.roles || {})[su] === 'owner' || su === 'Maras_Kalashnikov';

            const renderList = (uO, lsD) => {
                const nw = Date.now();
                const act = [], ded = [];
                Object.keys(uO).forEach(k => { (nw - (lsD[k] || 0) < 259200000 ? act : ded).push(k); });

                const renderU = (arr, t) => {
                    if(!arr.length) return '';
                    return `<div style="font-size:10px;color:#666;margin:10px 0 5px;font-weight:800;text-transform:uppercase;letter-spacing:1px;">${t} — ${arr.length}</div>` +
                    arr.sort((x,y)=>uO[x]-uO[y]).map(nk => {
                        const id=uO[nk],rl=(this.chatData.roles||{})[nk],cb=(this.chatData.custom_badges||{})[nk],lvl=(this.chatData.levels||{})[nk]||1,cIco=(this.chatData.custom_icons||{})[nk];
                        let ic='';if(cIco)ic=`<img src="${_u.escapeHTML(cIco)}" style="width:18px;height:18px;border-radius:4px;object-fit:cover;box-shadow:0 0 5px rgba(0,0,0,0.5);">`;else ic=this.getBadge(rl,cb,lvl).replace(/width:[^;]+;height:[^;]+;margin-left:[^;]+;?/g,'width:18px;height:18px;margin-left:0;');
                        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:rgba(255,255,255,0.03);border-radius:8px;font-size:12px;color:#ddd;"><div><span style="color:#888;margin-right:6px">#${_u.escapeHTML(String(id))}</span><b>${_u.escapeHTML(nk)}</b></div><div style="display:flex;align-items:center;">${ic}</div></div>`;
                    }).join('');
                };

                return `<div style="background:rgba(0,0,0,0.2);border:1px solid rgba(255,255,255,0.05);border-radius:14px;padding:15px;"><div style="max-height:400px;overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:6px;">${renderU(act, 'Активные (3 дня)')}${renderU(ded, 'Неактивные (Мертвые)')}</div></div>`;
            };

            const h = _ui.hModalHead('👥 ПОЛЬЗОВАТЕЛИ СКРИПТА');

            let adminBtn = isOwner ? `<div style="${_ui.fxC}gap:8px;margin-top:10px;flex-wrap:wrap;"><button id="x-force-ping-btn" class="x-btn-save br-btn-cyan" style="flex:1;min-width:130px;font-size:10px;height:35px;padding:0;">🔄 ОБНОВИТЬ БАЗУ</button><button id="x-clean-db-btn" class="x-btn-save br-btn-red" style="flex:1;min-width:130px;font-size:10px;height:35px;padding:0;">ОЧИСТИТЬ (14 ДН)</button><button id="x-bans-btn" class="x-btn-save" style="flex:1;min-width:130px;font-size:10px;height:35px;padding:0;background:rgba(255,204,0,0.15);color:#ffcc00;border:1px solid #ffcc00;box-shadow:none;">БАН-ЛИСТ</button></div>` : '';

            const c = `<div class="x-content" style="padding:20px;display:flex;flex-direction:column;gap:15px;max-height:70dvh;overflow-y:auto;"><div id="x-users-dynamic-list">${renderList(this.chatData.users || {}, this.chatData.last_seen || {})}</div>${adminBtn}</div>`;
            const { close, modal } = this.buildModal('x-users-modal', '460px', 'border:1px solid rgba(0,229,255,0.3);box-shadow:0 20px 80px rgba(0,0,0,0.9);border-radius:24px;margin:10px;', h, c);

            const pingBtn = modal.querySelector('#x-force-ping-btn');
            if (pingBtn) {
                pingBtn.onclick = () => {
                    if (!confirm('Обновить базу статусов активности и загрузить актуальные данные?')) return;
                    pingBtn.innerText = 'ОБНОВЛЕНИЕ...';
                    pingBtn.style.pointerEvents = 'none';
                    Promise.all([
                        _rdb.get('/chat/last_seen').catch(() => ({})),
                        _rdb.get('/chat/users').catch(() => ({})),
                        _mdb.get('/').catch(() => null)
                    ]).then(([freshLastSeen, freshUsers, freshMod]) => {
                        this.chatData.last_seen = freshLastSeen || {};
                        this.chatData.users = freshUsers || {};
                        if (freshMod && typeof freshMod === 'object') {
                            ['bans', 'mutes', 'roles', 'custom_badges', 'custom_icons', 'avatars'].forEach(k => {
                                this.chatData[k] = freshMod[k] || {};
                            });
                        }
                        _cch.delete('km_chat_meta_cache');
                        GM_setValue('km_last_ping', Date.now());
                        modal.querySelector('#x-users-dynamic-list').innerHTML = renderList(this.chatData.users, this.chatData.last_seen);
                        pingBtn.innerText = '🔄 ОБНОВИТЬ БАЗУ';
                        pingBtn.style.pointerEvents = 'auto';
                        _u.notify('База успешно обновлена', 'check');
                    }).catch(() => {
                        pingBtn.innerText = 'ОШИБКА!';
                        setTimeout(() => { pingBtn.innerText = '🔄 ОБНОВИТЬ БАЗУ'; pingBtn.style.pointerEvents = 'auto'; }, 2000);
                    });
                };
            }

            const cleanBtn = modal.querySelector('#x-clean-db-btn');
            if (cleanBtn) {
                cleanBtn.onclick = () => {
                    if (!confirm('Удалить из базы всех, кого не было больше 14 дней? (Очистятся иконки, уровни, модерки)')) return;
                    cleanBtn.innerText = 'ОЧИСТКА...';
                    cleanBtn.style.pointerEvents = 'none';
                    const now = Date.now();
                    const limit = 14 * 24 * 3600 * 1000;
                    _rdb.get('/chat').then(data => {
                        const toDelete = {};
                        const lastSeen = data.last_seen || {};
                        const users = data.users || {};
                        const roles = data.roles || {};
                        let count = 0;
                        Object.keys(users).forEach(nick => {
                            if (roles[nick] === 'owner') return;
                            if (!lastSeen[nick] || (now - lastSeen[nick] > limit)) {
                                toDelete[`users/${nick}`] = null;
                                toDelete[`last_seen/${nick}`] = null;
                                toDelete[`levels/${nick}`] = null;
                                toDelete[`roles/${nick}`] = null;
                                toDelete[`regDates/${nick}`] = null;
                                count++;
                            }
                        });
                        if (Object.keys(toDelete).length > 0) {
                            return _rdb.patch('/chat', toDelete).then(() => _mdb.get('/')).then(modData => {
                                if (!modData) return;
                                const modDel = {};
                                Object.keys(modData.custom_icons || {}).forEach(nick => { if (!lastSeen[nick] || (now - lastSeen[nick] > limit)) modDel[`custom_icons/${nick}`] = null; });
                                Object.keys(modData.avatars || {}).forEach(nick => { if (!lastSeen[nick] || (now - lastSeen[nick] > limit)) modDel[`avatars/${nick}`] = null; });
                                if (Object.keys(modDel).length > 0) return _mdb.patch('/', modDel);
                            }).then(() => count);
                        }
                        return 0;
                    }).then((count) => {
                        _u.notify(`Очищено профилей: ${count}`, 'check');
                        cleanBtn.innerText = '🗑 ОЧИСТИТЬ (14 ДН)';
                        cleanBtn.style.pointerEvents = 'auto';
                        if (pingBtn) pingBtn.click();
                    }).catch(() => {
                        _u.notify('Ошибка очистки', 'error');
                        cleanBtn.innerText = 'ОШИБКА!';
                        setTimeout(() => { cleanBtn.innerText = '🗑 ОЧИСТИТЬ (14 ДН)'; cleanBtn.style.pointerEvents = 'auto'; }, 2000);
                    });
                };
            }

            const bansBtn = modal.querySelector('#x-bans-btn');
            if (bansBtn) {
                bansBtn.onclick = () => {
                    this.haptic();
                    close();
                    this.openBansModal();
                };
            }
        }

    cleanupMessages() {
        const m = this.chatData.messages || {}, k = Object.keys(m);
        if (k.length > 2500) {
            const sk = k.sort((a, b) => m[a].time - m[b].time);
            sk.slice(0, sk.length - 2500).forEach(key => delete this.chatData.messages[key]);
        }
    }

    async performChatAction(action, nick, id, extra = null) {
            const sendSys = (t) => _rdb.post('/chat/messages', {name:'SYSTEM', text:t, time:Date.now()});

            if (action === 'mute') {
                const v = parseInt(extra) || 30;
                const until = Date.now() + v * 60000;
                _mdb.put(`/mutes/${nick}`, until);
                if(!this.chatData.mutes) this.chatData.mutes = {};
                this.chatData.mutes[nick] = until;
                _cch.delete('km_chat_meta_cache');
                sendSys(`Пользователь #${id} в муте на ${v} мин.`);
            } else if (action === 'unmute') {
                _mdb.delete(`/mutes/${nick}`);
                if(this.chatData.mutes) delete this.chatData.mutes[nick];
                _cch.delete('km_chat_meta_cache');
                sendSys(`Мут #${id} снят.`);
            } else if (action === 'delall') {
                const upd = {};
                Object.keys(this.chatData.messages || {}).forEach(k => {
                    if (this.chatData.messages[k].name.replace(/[.#$\[\]]/g, '') === nick) upd[k] = null;
                });
                if (Object.keys(upd).length > 0) {
                    _rdb.patch('/chat/messages', upd).then(() => _u.notify('Очищено', 'check'));
                    sendSys(`Все СМС #${id} удалены.`);
                } else _u.notify('Сообщений не найдено', 'error');
            } else if (action === 'ban' || action === 'unban') {
                const state = action === 'ban';
                if (state) {
                    _mdb.put(`/bans/${nick}`, true);
                    if(!this.chatData.bans) this.chatData.bans = {};
                    this.chatData.bans[nick] = true;
                } else {
                    _mdb.delete(`/bans/${nick}`);
                    if(this.chatData.bans) delete this.chatData.bans[nick];
                }
                _cch.delete('km_chat_meta_cache');
                sendSys(state ? `Пользователь #${id} забанен.` : `Пользователь #${id} разбанен.`);
                _u.notify(state ? 'Забанен' : 'Разбанен', 'check');
            } else if (action === 'mod' || action === 'unmod') {
                const state = action === 'mod';
                if (state) {
                    _mdb.put(`/roles/${nick}`, 'mod');
                    if(!this.chatData.roles) this.chatData.roles = {};
                    this.chatData.roles[nick] = 'mod';
                } else {
                    _mdb.delete(`/roles/${nick}`);
                    if(this.chatData.roles) delete this.chatData.roles[nick];
                }
                _cch.delete('km_chat_meta_cache');
                sendSys(state ? `#${id} теперь модератор.` : `#${id} больше не модератор.`);
                _u.notify(state ? 'Назначен' : 'Снят', 'check');
            }
        }

    openUserCard(n, id) {
        document.getElementById('x-ucard-modal')?.remove();
        const su = _u.getSafeUser(), r = (this.chatData.roles || {})[su];
        if (r !== 'owner' && r !== 'mod') return;

        const tgR = (this.chatData.roles || {})[n], cb = (this.chatData.custom_badges || {})[n], lvl = (this.chatData.levels || {})[n] || 1, cIco = (this.chatData.custom_icons || {})[n];
        let ic = cIco ? `<img src="${_u.escapeHTML(cIco)}" style="width:20px;height:20px;margin-left:8px;border-radius:4px;object-fit:cover;vertical-align:middle;box-shadow:0 0 5px rgba(0,0,0,0.5);">` : this.getBadge(tgR, cb, lvl).replace(/width:[^;]+;height:[^;]+;margin-left:[^;]+;?/g, 'width:20px;height:20px;margin-left:8px;');

        const h = `<div class="x-header" style="padding:15px;background:rgba(0,0,0,0.6);border-bottom:1px solid rgba(0,229,255,0.2);"><div class="x-title" style="font-size:13px;color:#fff;display:flex;align-items:center;">${n} <span style="color:#888;margin-left:6px;font-size:11px;">#${id}</span>${ic}</div><button class="x-btn-close" style="width:24px;height:24px;font-size:10px;">✕</button></div>`;

        let a = '';
        if ((this.chatData.roles || {})[n] === 'owner') {
            a = `<div style="padding:15px;text-align:center;color:#ffcc00;font-weight:bold;background:rgba(255,204,0,0.05);border-radius:12px;">Управление ограничено</div>`;
        } else {
            const btnS = (c) => `height:35px;font-size:11px;background:rgba(${c},0.15);color:rgb(${c});border:1px solid rgb(${c});cursor:pointer;border-radius:10px;font-weight:800;`;
            a = `<div style="display:flex;flex-direction:column;gap:8px;">
                <button class="x-btn-save u-stats" style="${btnS('0,229,255')}">СТАТИСТИКА ИГРОКА</button>
                <div style="display:flex;gap:8px;"><input type="number" id="mute-time-${id}" value="30" class="x-input" style="width:60px;height:35px;text-align:center;font-size:12px;"><button class="x-btn-save u-mute" style="flex:1;${btnS('251,191,36')}">МУТ</button></div>
                <button class="x-btn-save u-unmute" style="${btnS('74,222,128')}">СНЯТЬ МУТ</button>
                <button class="x-btn-save u-delall" style="${btnS('248,113,113')}">УДАЛИТЬ ВСЕ СМС</button>`;
            if (r === 'owner') {
                const isB = (this.chatData.bans || {})[n];
                a += `<button class="x-btn-save u-ban" style="${btnS('255,50,50')}">${isB ? 'РАЗБАНИТЬ' : 'ЗАБАНИТЬ (ВЕЗДЕ)'}</button>
                      <button class="x-btn-save u-mod-toggle" style="${btnS('56,189,248')}">${(this.chatData.roles||{})[n]==='mod' ? 'СНЯТЬ МОДЕРАТОРА' : 'ВЫДАТЬ МОДЕРАТОРА'}</button>`;
            }
            a += `</div>`;
        }

        const { close, modal } = this.buildModal('x-ucard-modal', '280px', 'border:1px solid rgba(0,229,255,0.4);box-shadow:0 10px 40px rgba(0,0,0,0.9);z-index:100020;', h, `<div class="x-content" style="padding:15px;">${a}</div>`);

        modal.addEventListener('click', e => {
            const t = e.target;
            if(t.classList.contains('u-stats')){ const inF = document.getElementById('x-chat-inp'); if(inF){ inF.value = '/stats ' + id; document.getElementById('x-chat-send').click(); } close(); }
            if(t.classList.contains('u-delall')){ if(!confirm('Удалить все?'))return; this.performChatAction('delall', n, id); close(); }
            if(t.classList.contains('u-ban')){ const isB = (this.chatData.bans || {})[n]; this.performChatAction(isB ? 'unban' : 'ban', n, id); close(); }
            if(t.classList.contains('u-mod-toggle')){ const isM = (this.chatData.roles || {})[n] === 'mod'; this.performChatAction(isM ? 'unmod' : 'mod', n, id); close(); }
            if(t.classList.contains('u-mute')){ const v = modal.querySelector(`#mute-time-${id}`).value; this.performChatAction('mute', n, id, v); close(); }
            if(t.classList.contains('u-unmute')){ this.performChatAction('unmute', n, id); close(); }
        });
    }

    openChatModal() {
        if (document.getElementById('x-chat-modal')) return;
        this.chatOpen = true; this.chatLastRead = Date.now(); GM_setValue('km_chat_last_t', this.chatLastRead);
        this.chatScrollY = window.scrollY; this.chatRenderLimit = 50;
        if(!GM_getValue('km_chat_welcomed')) GM_setValue('km_chat_welcomed', '1');

        this.chatOrigBodyCss = document.body.style.cssText;
        this.chatOrigHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.cssText += `position:fixed;top:-${this.chatScrollY}px;width:100%;overflow:hidden;padding-right:${window.innerWidth - document.documentElement.clientWidth}px;`;
        document.documentElement.style.overflow = 'hidden';

        const dbUrl = API_ENDPOINTS.mainDB;
        this._chatAllLoaded = false;
        this._chatIsLoadingOlder = false;
        let isFirstLoad = true;

        const forceScroll = () => { const b = document.getElementById('x-chat-msgs'); if (b) { b.style.scrollBehavior='auto'; b.scrollTop = b.scrollHeight+9999; setTimeout(()=>b.style.scrollBehavior='smooth', 50); } };

        const connectSSE = () => {
            if (this.cES) { this.cES.close(); }
            this.cES = new EventSource(`${dbUrl}/chat/messages.json?orderBy="$key"&limitToLast=50`);

            this.cES.addEventListener('put', e => {
                const d = JSON.parse(e.data);
                if (d) {
                    if (d.path === '/') this.chatData.messages = d.data || {};
                    else { const key = d.path.replace('/', ''); if (d.data === null) delete this.chatData.messages[key]; else this.chatData.messages[key] = d.data; }
                    if (this.renderChatMsgs) {
                        this.renderChatMsgs();
                        if (isFirstLoad) { [50, 300, 800].forEach(t => setTimeout(forceScroll, t)); isFirstLoad = false; }
                    }
                }
            });
            this.cES.addEventListener('patch', e => {
                const d = JSON.parse(e.data);
                if (d && d.data) {
                    for (let k in d.data) { const key = k.replace('/', ''); if (d.data[k] === null) delete this.chatData.messages[key]; else this.chatData.messages[key] = d.data[k]; }
                    if (this.renderChatMsgs) this.renderChatMsgs();
                }
            });

            this.cES.onerror = () => {
                if (this.cES.readyState === EventSource.CLOSED && !this._sseRetry) {
                    this._sseRetry = setTimeout(() => { this._sseRetry = null; if (this.chatOpen) connectSSE(); }, 3000);
                }
            };
        };
        connectSSE();

        const u = _u.getUser(), su = _u.getSafeUser();
        const fC = _ui.fxC, fB = _ui.fxB;
        const btnS=`background:#fff1;border:1px solid #fff2;border-radius:6px;padding:4px 8px;font-size:10px;font-weight:bold;cursor:pointer;transition:0.2s;`;
        const lstS=`display:none;position:absolute;top:25px;left:0;background:rgba(20,20,25,0.95);backdrop-filter:blur(10px);border:1px solid #fff2;border-radius:8px;box-shadow:0 10px 25px #000c;width:max-content;max-width:280px;max-height:40vh;overflow-y:auto;font-size:11px;z-index:100;`;
        const hH=`<div style="padding:15px 20px;background:#0006;border-bottom:1px solid #fff1;${fB}border-radius:18px 18px 0 0;"><div style="font-size:14px;font-weight:800;color:#fff;${fC}gap:10px;">🌌 ЧАТ<div id="x-chat-rules-wrap" style="position:relative;display:none;"><button id="x-chat-rules-btn" style="${btnS}color:#fbbf24;">Правила</button><div id="x-chat-rules-list" style="${lstS}padding:12px;color:#fbbf24;line-height:1.4;"></div></div><div id="x-chat-cmds-wrap" style="position:relative;display:none;"><button id="x-chat-cmds-btn" style="${btnS}color:var(--km-primary);">Команды</button><div id="x-chat-cmds-list" style="${lstS}"></div></div><div id="x-chat-style-wrap" style="position:relative;display:none;"><button id="x-chat-style-btn" style="background:linear-gradient(135deg,var(--km-primary),var(--km-accent));border:none;color:#fff;border-radius:6px;padding:5px 10px;font-size:10px;font-weight:bold;cursor:pointer;transition:0.2s;box-shadow:0 2px 8px color-mix(in srgb,var(--km-primary) 30%,transparent);">🎨 Стиль</button><div id="x-chat-style-list" style="${lstS}border-radius:12px;box-shadow:0 15px 35px #000e;width:260px;padding:15px;flex-direction:column;gap:12px;"><div style="font-size:11px;color:#aaa;font-weight:800;text-transform:uppercase;">Адаптивные обои:</div><input type="text" id="x-chat-bg-inp" placeholder="Ссылка..." style="width:100%;height:32px;background:#0005;border:1px solid #fff2;color:#fff;border-radius:8px;padding:0 10px;font-size:11px;outline:none;"><div style="${fC}gap:8px;"><button id="x-c-bg-save" style="flex:1;height:32px;background:var(--km-primary);color:#fff;border:none;border-radius:8px;font-size:10px;font-weight:bold;cursor:pointer;transition:0.2s;">АДАПТИРОВАТЬ</button><button id="x-c-bg-del" style="width:32px;height:32px;background:rgba(255,50,50,0.1);color:#ff5555;border:none;border-radius:8px;font-size:12px;font-weight:bold;cursor:pointer;">✕</button></div></div></div></div><button class="x-btn-close" style="width:28px;height:28px;font-size:12px;background:rgba(255,50,50,0.1);color:#ff5555;border:none;border-radius:8px;cursor:pointer;">✕</button></div>`;
        const cH=`<div id="x-chat-content-wrap" style="padding:0;display:flex;flex-direction:column;height:65vh;min-height:min(450px, 60vh);background:transparent;border-radius:0 0 18px 18px;position:relative;"><div id="x-chat-bg-layer" style="position:absolute;inset:0;border-radius:0 0 18px 18px;background-position:center;background-size:cover;opacity:0.3;pointer-events:none;z-index:0;"></div><div id="x-chat-msgs" style="flex:1;padding:15px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:12px;scrollbar-width:none;min-height:0;scroll-behavior:smooth;z-index:1;"></div><div style="padding:10px 15px;background:rgba(0,0,0,0.4);border-top:1px solid rgba(255,255,255,0.05);border-radius:0 0 18px 18px;display:flex;gap:8px;align-items:center;z-index:1;"><button id="x-chat-share" style="width:40px;height:40px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:var(--km-primary);padding:0;border-radius:10px;flex-shrink:0;font-size:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;">🎨</button><input type="text" id="x-chat-inp" placeholder="Сообщение..." style="flex:1;height:40px;background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.1);color:#fff;border-radius:10px;padding:0 12px;font-size:13px;outline:none;min-width:0;"><button id="x-chat-send" style="width:40px;height:40px;padding:0;flex-shrink:0;background:linear-gradient(135deg, var(--km-primary), var(--km-accent));border:none;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px color-mix(in srgb, var(--km-primary) 30%, transparent);"><span style="color:#fff;font-size:18px;transform:translateY(1px);">➤</span></button></div></div>`;
        const { close, modal } = this.buildModal('x-chat-modal', '500px', 'background:#0b0d14;border:1px solid #232736;box-shadow:0 25px 60px rgba(0,0,0,0.95);border-radius:18px;overflow:visible;margin:10px;align-self:flex-start;margin-top:env(safe-area-inset-top, 20px);', hH, cH, () => {
            this.chatOpen = false;
            if (this._sseRetry) { clearTimeout(this._sseRetry); this._sseRetry = null; }
            if (this.cES) { this.cES.close(); this.cES = null; }
            this.chatLastRead = Date.now(); GM_setValue('km_chat_last_t', this.chatLastRead);

            document.body.style.cssText = this.chatOrigBodyCss || '';
            if (document.querySelectorAll('.x-ui.active').length === 0) {
                document.body.style.overflow = '';
                document.documentElement.style.overflow = '';
            } else {
                document.documentElement.style.overflow = this.chatOrigHtmlOverflow || '';
            }
            window.scrollTo(0, this.chatScrollY || 0);
            if (window.visualViewport && this.vvResize) window.visualViewport.removeEventListener('resize', this.vvResize);
        });

        const bx=modal.querySelector('#x-chat-msgs'),inF=modal.querySelector('#x-chat-inp'),sB=modal.querySelector('#x-chat-send');

        bx.addEventListener('scroll', () => {
            if (bx.scrollTop < 50 && !this._chatIsLoadingOlder && !this._chatAllLoaded) {
                this._chatIsLoadingOlder = true;
                const oldH = bx.scrollHeight;
                const keys = Object.keys(this.chatData.messages || {}).sort();
                const oldestKey = keys[0];
                if (!oldestKey) {
                    this._chatIsLoadingOlder = false;
                    return;
                }
                fetch(`${dbUrl}/chat/messages.json?orderBy="$key"&endAt="${encodeURIComponent(oldestKey)}"&limitToLast=51`)
                .then(r => r.json())
                .then(data => {
                    if (data && typeof data === 'object') {
                        const entries = Object.entries(data);
                        if (entries.length > 1) {
                            entries.forEach(([k, v]) => {
                                if (k !== oldestKey) this.chatData.messages[k] = v;
                            });
                            this.chatRenderLimit += 50;
                            this.renderChatMsgs(true);
                            bx.scrollTop = bx.scrollHeight - oldH + bx.scrollTop;
                        } else {
                            this._chatAllLoaded = true;
                        }
                    } else {
                        this._chatAllLoaded = true;
                    }
                })
                .catch(() => {})
                .finally(() => { this._chatIsLoadingOlder = false; });
            }
        }, {passive: true});

        const handleChatAction = (el) => {
            const t = el.getAttribute('data-type');
            const nick = el.getAttribute('data-nick');

            if (t === 'ico-click') return this.openCustomIconModal();
            if (t === 'delete') return _rdb.delete(`/chat/messages/${el.getAttribute('data-key')}`);
            if (t === 'reply') {
                let stxt = el.getAttribute('data-txt').replace(/\[.*?\]/g, '').trim().substring(0, 35);
                if (stxt.length >= 35) stxt += '...';
                inF.value = `[Ответ ${nick} #${el.getAttribute('data-id')} | ${stxt}]: ` + inF.value;
                inF.focus();
            }
        };

        const handleTplBulk = async (el) => {
            try {
                const tArr = JSON.parse(decodeURIComponent(atob(el.getAttribute('data-t'))));
                if (!Array.isArray(tArr)) throw new Error();

                let cArr = await _cch.get('km_custom_tpl') || [];
                let added = 0;

                tArr.forEach(newTpl => {
                    if (!cArr.find(x => x.title === newTpl.title && x.content === newTpl.content)) {
                        cArr.push(newTpl);
                        added++;
                    }
                });

                if (added > 0) {
                    _cch.set('km_custom_tpl', cArr);
                    _u.syncData('custom_tpl', cArr);
                    _u.notify(`Успешно! Скачано ${added} новых шаблонов.`, 'check');
                } else {
                    _u.notify('Эти шаблоны у вас уже есть.', 'warn');
                }
            } catch (err) {
                _u.notify('Ошибка скачивания пака', 'error');
            }
        };

        const handleStylePreview = (el) => {
            try {
                document.getElementById('x-style-pv-toast')?.remove();

                const nS = JSON.parse(decodeURIComponent(atob(el.getAttribute('data-s'))));
                const cU = this.state.get();
                const bK = JSON.parse(JSON.stringify(cU));

                Object.assign(cU, nS);
                cU.stats = bK.stats;
                this.theme.transitionUpdate(cU);

                const p = document.createElement('div');
                p.id = 'x-style-pv-toast';
                p.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.8);border:1px solid var(--km-primary);padding:10px 15px;border-radius:14px;z-index:999999;display:flex;gap:10px;align-items:center;backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(0,0,0,0.5);animation:br-unfold 0.3s var(--km-ease)';
                p.innerHTML = `<span style="color:#fff;font-size:12px;font-weight:bold">Применено для превью</span><button class="pv-btn-a" style="background:var(--km-primary);color:#fff;border:none;padding:6px 12px;border-radius:8px;font-size:11px;font-weight:bold;cursor:pointer">Оставить</button><button class="pv-btn-r" style="background:rgba(255,50,50,0.2);color:#ff5555;border:none;padding:6px 12px;border-radius:8px;font-size:11px;font-weight:bold;cursor:pointer">Отмена</button>`;
                (document.body || document.documentElement).appendChild(p);

                p.querySelector('.pv-btn-a').onclick = () => {
                    cU.lastUpdate = Date.now();
                    this.state.setAll(cU);
                    GM_setValue('km_last_local_update', cU.lastUpdate);
                    const suC = _u.getSafeUser();
                    if (suC !== 'Guest') _rdb.patch(`/cloud_sync/${suC}`, cU).catch(()=>{});
                    p.remove();
                    _u.notify('Стиль сохранен!', 'check');
                };

                p.querySelector('.pv-btn-r').onclick = () => {
                    this.theme.transitionUpdate(bK);
                    p.remove();
                };
            } catch (err) {
                _u.notify('Ошибка применения', 'error');
            }
        };

        bx.addEventListener('click', e => {
            const target = e.target;

            const userTag = target.closest('.x-chat-user-tag, .x-chat-mod-btn');
            if (userTag) return this.openUserCard(userTag.getAttribute('data-nick'), userTag.getAttribute('data-id'));

            const ping = target.closest('.x-chat-nick-ping');
            if (ping) {
                inF.value += (inF.value ? ' ' : '') + '@' + ping.getAttribute('data-nick') + ', ';
                return inF.focus();
            }

            const action = target.closest('.x-chat-act');
            if (action) return handleChatAction(action);

            const tplBulk = target.closest('.x-chat-act-tpl-bulk');
            if (tplBulk) return handleTplBulk(tplBulk);

            const styleBtn = target.closest('.x-chat-act-style');
            if (styleBtn) return handleStylePreview(styleBtn);
        });

        let sX=0, sY=0, sBbl=null;
        bx.addEventListener('touchstart', e => {
            const b = e.target.closest('.x-msg-bubble');
            if(b){ sX = e.touches[0].clientX; sY = e.touches[0].clientY; sBbl = b; b.style.transition = 'none'; }
        }, { passive: true });
        bx.addEventListener('touchmove', e => {
            if(!sBbl) return;
            const dX = sX - e.touches[0].clientX, dY = Math.abs(sY - e.touches[0].clientY);
            if(dX > 15 && dY < 30) {
                if (e.cancelable) e.preventDefault();
                sBbl.style.transform = `translateX(-${Math.min(dX,60)}px)`;
            } else { sBbl.style.transform = ''; sBbl = null; }
        }, { passive: false });
        bx.addEventListener('touchend', e => {
            if(!sBbl) return;
            sBbl.style.transition = 'transform 0.2s';
            if(sX - e.changedTouches[0].clientX > 45) {
                const p = sBbl.closest('[data-key]');
                if(p) { const rA = p.querySelector('.x-chat-act[data-type="reply"]'); if(rA) { this.haptic(); rA.click(); } }
            }
            sBbl.style.transform = ''; sBbl = null;
        }, { passive: true });

        const rW=modal.querySelector('#x-chat-rules-wrap'), rB=modal.querySelector('#x-chat-rules-btn'), rL=modal.querySelector('#x-chat-rules-list');
        const cW=modal.querySelector('#x-chat-cmds-wrap'), cB=modal.querySelector('#x-chat-cmds-btn'), cL=modal.querySelector('#x-chat-cmds-list');
        const sW=modal.querySelector('#x-chat-style-wrap'), stBtn=modal.querySelector('#x-chat-style-btn'), sL=modal.querySelector('#x-chat-style-list');

        if(window.visualViewport){
            if (this.vvResize) window.visualViewport.removeEventListener('resize', this.vvResize);
            let tck=false;
            this.vvResize=()=>{
                if(!tck){
                    requestAnimationFrame(()=>{
                        if(this.chatOpen && document.getElementById('x-chat-modal')){
                            const vH=window.visualViewport.height, b=modal.querySelector('.x-box'), c=modal.querySelector('#x-chat-content-wrap');
                            if(b && c){
                                b.style.maxHeight = (vH * 0.95) + 'px';
                                c.style.height = (vH - 60) + 'px';
                                bx.scrollTop = bx.scrollHeight;
                            }
                        }
                        tck=false;
                    });
                    tck=true;
                }
            };
            window.visualViewport.addEventListener('resize', this.vvResize);
            setTimeout(this.vvResize, 100);
        }

        const tM = a => { rL.style.display = a === rL && rL.style.display === 'none' ? 'block' : 'none'; cL.style.display = a === cL && cL.style.display === 'none' ? 'block' : 'none'; sL.style.display = a === sL && sL.style.display === 'none' ? 'flex' : 'none'; };
        rB.onclick = () => tM(rL); cB.onclick = () => tM(cL); stBtn.onclick = () => tM(sL); bx.onclick = () => tM(null);

        const bgInp = modal.querySelector('#x-chat-bg-inp'), saveBtn = modal.querySelector('#x-c-bg-save');
        bgInp.value = this.chatData.global_bg_data ? (this.chatData.global_bg_data.url || '') : (this.chatData.global_bg || '');
        saveBtn.onclick = () => {
            const nv = bgInp.value.trim(); if(!nv) return _u.notify('Введите ссылку', 'error');
            saveBtn.innerHTML = 'АНАЛИЗ...'; saveBtn.style.pointerEvents = 'none';
              this.analyzeColors(nv, (col) => {
                const data = { url: nv, h: col.hue, s: col.sat, l: 15 };
                this.chatData.global_bg_data = data; this.renderChatMsgs();
                _rdb.put('/chat/global_bg_data', data).then(() => {
                    saveBtn.innerHTML = 'АДАПТИРОВАТЬ'; saveBtn.style.pointerEvents = 'auto'; _u.notify('Обои применены', 'check');
                });
            });
        };
        modal.querySelector('#x-c-bg-del').onclick = () => {
            this.chatData.global_bg_data = null; this.chatData.global_bg = null; bgInp.value = ''; this.renderChatMsgs();
            _rdb.delete('/chat/global_bg_data'); _rdb.delete('/chat/global_bg');
            _u.notify('Обои удалены', 'check');
        };

        modal.querySelector('#x-chat-share').onclick=()=>{
            const st = this.state.get(), s = {};
            ['bg','primary','accent','border','bWidth','radius','l1','l2','l3','blur','font','fontColor','secFontColor','styleBorder','styleHeader','styleDock','styleBtn','styleInp','stylePrf','stylePanel','styleAva','styleScroll','animStyle','customText','customSecText','noise','blurEnabled','rgbMode','textGlow','textGlowRad','textGlowCol'].forEach(k => { if (st[k] !== undefined) s[k] = st[k]; });
            inF.value+=(inF.value?' ':'')+'[STYLE]'+btoa(encodeURIComponent(JSON.stringify(s)))+'[/STYLE]';inF.focus();
        };

        const updCmds = () => {
            if (this.chatData.rules) { rW.style.display = 'block'; rL.innerHTML = `<b>ПРАВИЛА ЧАТА:</b><br>${_u.escapeHTML(this.chatData.rules).replace(/\\n|\n/g, '<br>')}`; } else { rW.style.display = 'none'; rL.style.display = 'none'; }
            const r = (this.chatData.roles || {})[su];
            if (r === 'owner' || r === 'mod') {
                cW.style.display = 'block'; sW.style.display = 'block';
                const cs = 'padding:6px 12px;color:#aaa;border-bottom:1px solid rgba(255,255,255,0.05)';
                let h=`<div style="padding:8px 12px;font-weight:900;color:#00e5ff;background:rgba(0,229,255,0.05)">МОДЕР</div><div style="${cs}">/mute [ID] [Мин] | /unmute [ID]</div><div style="${cs}">/delall [ID]</div><div style="${cs}">/sys [Текст] | /slowmode [Сек]</div><div style="${cs}">/lock | /unlock</div><div style="${cs}">/stats [ID] | /gstats</div>`;
                if(r==='owner')h+=`<div style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.05);border-top:1px solid rgba(255,255,255,0.05);font-weight:900;color:#ff5555;background:rgba(255,50,50,0.05)">АВТОР</div><div style="${cs}">/ban [ID] | /unban [ID]</div><div style="${cs}">/mod [ID] | /unmod [ID]</div><div style="${cs}">/setrules [Текст]</div><div style="${cs}">/global [Текст]</div><div style="${cs}">/killswitch [Версия]</div><div style="${cs}">/sharetpl (Отправить шаблоны)</div><div id="x-cmd-clear-btn" style="padding:8px 12px;color:#ff5555;cursor:pointer;font-weight:bold;transition:0.2s">/clear (Очистить чат)</div>`;
                cL.innerHTML=h;
            } else cW.style.display='none';
        };

        inF.addEventListener('focus',()=>{setTimeout(()=>bx.scrollTop=bx.scrollHeight,300);setTimeout(()=>{if(window.visualViewport&&this.vvResize)this.vvResize()},500)});
        inF.addEventListener('blur',()=>setTimeout(()=>{if(window.visualViewport&&this.vvResize)this.vvResize()},300));

        this.renderChatMsgs = (isScroll = false) => {
            if (!isScroll) this.cleanupMessages();
            updCmds();
            const mR = (this.chatData.roles || {})[su];

            let ms = Object.keys(this.chatData.messages || {}).map(k => {
                let m = this.chatData.messages[k];
                m.key = k;
                return m;
            }).sort((a, b) => a.time - b.time);

            ms = ms.filter((m, i, a) => {
                if (m.name === 'SYSTEM') {
                    if (i > 0 && a[i-1].name === 'SYSTEM' && a[i-1].text === m.text && (m.time - a[i-1].time < 10000)) return false;
                }
                return true;
            });

            this.chatTotalMsgs = ms.length;
            if (!this.chatRenderLimit) this.chatRenderLimit = 50;
            ms = ms.slice(-this.chatRenderLimit);

            let lastSender = null;
            const nKeys = ms.map(m => m.key);
            const existingNodes = new Map();

            Array.from(bx.children).forEach(n => {
                const key = n.getAttribute('data-key');
                if (key) {
                    if (!nKeys.includes(key)) n.remove();
                    else existingNodes.set(key, n);
                }
            });

            let cBgUrl = '', h = 220, s = 50, l = 15;
            if (this.chatData.global_bg_data) { cBgUrl = this.chatData.global_bg_data.url || ''; h = this.chatData.global_bg_data.h || 220; s = this.chatData.global_bg_data.s || 50; }
            else { cBgUrl = this.chatData.global_bg || ''; }

            const hsl = (dl, ds = 0, dh = 0) => `hsl(${h + dh}, ${Math.max(0, Math.min(100, s + ds))}%, ${Math.max(0, Math.min(100, l + dl))}%)`;
            const bgMe = `linear-gradient(135deg, ${hsl(5)}, ${hsl(0)})`, bgOth = hsl(-2), brMe = `1px solid ${hsl(10)}`, brOth = `1px solid ${hsl(2)}`, cMain = hsl(45, 20), cSec = hsl(35, 20, 10), cRep = hsl(-8), mBg = hsl(-6), mHdr = hsl(-2), mFtr = hsl(-2), mBrd = hsl(2);

            const mBox = document.getElementById('x-chat-modal')?.querySelector('.x-box');
            if (mBox && mBox.dataset.bgHash !== String(cBgUrl + h)) {
                mBox.style.background = mBg; mBox.style.borderColor = mBrd; mBox.style.boxShadow = `0 25px 60px rgba(0,0,0,0.95),0 0 30px ${cSec}33`;
                const hdr = mBox.querySelector('.x-header'); if (hdr) { hdr.style.background = mHdr; hdr.style.borderBottom = `2px solid ${mBrd}`; }
                const wrp = mBox.querySelector('#x-chat-content-wrap'); if (wrp) wrp.style.background = mBg;
                const ftr = wrp?.querySelector('div:last-child'); if (ftr) { ftr.style.background = mFtr; ftr.style.borderTop = `1px solid ${mBrd}`; }
                const inp = mBox.querySelector('#x-chat-inp'); if (inp) { inp.style.background = mBg; inp.style.borderColor = mBrd; }
                const snd = mBox.querySelector('#x-chat-send'); if (snd) { snd.style.background = `linear-gradient(135deg, ${cMain}, ${cSec})`; snd.style.boxShadow = `0 4px 12px ${cSec}44`; }
                const lList = mBox.querySelector('#x-chat-style-list'); if (lList) { lList.style.background = mHdr; lList.style.borderColor = mBrd; }
                const bgInp = mBox.querySelector('#x-chat-bg-inp'); if (bgInp) { bgInp.style.background = mBg; bgInp.style.borderColor = mBrd; }
                const bLyr = mBox.querySelector('#x-chat-bg-layer'); if (bLyr) bLyr.style.backgroundImage = cBgUrl ? `url('${cBgUrl}')` : 'none';
                mBox.dataset.bgHash = String(cBgUrl + h);
            }

            let isNew = false;

            const safeU = u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pingCheckRegExp = new RegExp('(@' + safeU + ')', 'i');
            const pingReplaceRegExp = new RegExp('(@' + safeU + ')', 'gi');

            const regexImgPre = /\[IMG\](https?:\/\/[^"'\s<>]+)\[\/IMG\]/gi;
            const regexUrl = /(https?:\/\/[^\s<]+)/gi;
            const regexImgPost = /%%IMG_(https?:\/\/[^"'\s<>]+)%%/gi;
            const regexReplyFull = /^\[Ответ (.*?)\s*\|\s*(.*?)\]:\s*/gi;
            const regexReplyShort = /^\[Ответ (.*?)\]:\s*/gi;
            const regexStyle = /\[STYLE\](.*?)\[\/STYLE\]/gi;
            const regexTplBulk = /\[TPL_BULK\](.*?)\[\/TPL_BULK\]/gi;

            const cxA = `position:absolute;top:-22px;right:10px;background:rgba(30,30,35,0.95);border:1px solid #fff3;padding:8px 16px;border-radius:16px;display:flex;gap:20px;font-size:18px;opacity:0;visibility:hidden;transition:0.2s;backdrop-filter:blur(8px);box-shadow:0 4px 10px #0008`;
            const cxH = `font-weight:800;font-size:12px;letter-spacing:0.3px;margin-bottom:4px;display:flex;align-items:center;flex-wrap:wrap;word-break:break-all;`;

            ms.forEach((m, index) => {
                const isMe = m.name === u;
                const safeName = _u.escapeHTML(m.name || '');
                const dt = new Date(m.time);
                const hs = dt.getHours().toString().padStart(2, '0');
                const mn = dt.getMinutes().toString().padStart(2, '0');
                const cN = (m.name || '').replace(/[.#$\[\]]/g, '');
                const id = m.uid || (this.chatData.users || {})[cN] || '----';
                const r = (this.chatData.roles || {})[cN];
                const isGrouped = lastSender === m.name && m.name !== 'SYSTEM';
                lastSender = m.name;

                let cb = (this.chatData.custom_badges || {})[cN];
                let lvl = (this.chatData.levels || {})[cN] || 1;
                let cIco = (this.chatData.custom_icons || {})[cN];

                let rS = r === 'owner' ? '<span style="background:linear-gradient(90deg,#ffcc00,#ff5555);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:900;font-size:10px;margin-left:6px">[АВТОР]</span>' : (r === 'mod' ? '<span style="background:linear-gradient(90deg,#00e5ff,#0055ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:900;font-size:10px;margin-left:6px">[МОДЕР]</span>' : '');
                let idB = `<span class="x-chat-user-tag" data-nick="${cN}" data-id="${id}" style="color:rgba(255,255,255,0.3);font-weight:700;font-size:9px;margin-left:6px;cursor:pointer;transition:0.2s">#${id}</span>`;
                let modBtn = ((mR === 'owner' || mR === 'mod') && m.name !== 'SYSTEM') ? `<span class="x-chat-mod-btn" data-nick="${cN}" data-id="${id}" style="cursor:pointer;color:#888;margin-left:8px;font-size:11px;transition:0.2s" onmouseover="this.style.color='#00e5ff'" onmouseout="this.style.color='#888'" title="Управление">⚙️</span>` : '';
                let acts = `<div class="x-chat-acts" style="${cxA}"><span class="x-chat-act" data-type="reply" data-nick="${safeName}" data-id="${id}" data-txt="${_u.escapeHTML(m.text || '')}" style="cursor:pointer;color:#00e5ff" title="Ответить">↩️</span>`;
                if ((mR === 'owner' || mR === 'mod') && m.name !== 'SYSTEM') acts += `<span class="x-chat-act" data-type="delete" data-key="${m.key}" style="cursor:pointer;color:#ff5555" title="Удалить">🗑️</span>`;
                acts += `</div>`;

                const isPing = !isMe && pingCheckRegExp.test(m.text || '');

                let bg = isMe ? bgMe : (isPing ? 'rgba(255,204,0,0.15)' : bgOth), br = isMe ? brMe : (isPing ? '1px solid rgba(255,204,0,0.4)' : brOth), tC = '#e2e8f0', hd = '', nCol = isMe ? cMain : (r === 'owner' ? '#fbbf24' : (r === 'mod' ? cMain : '#cbd5e1'));

                let forumAv = (this.chatData.avatars || {})[cN];
                let avatarHtml = '';
                if (m.name === 'SYSTEM') {
                    let sIco = '<i class="bx bx-layer" style="font-size:18px;"></i>';
                    if (m.text.startsWith('[WELCOME]')) sIco = '<i class="bx bxs-party" style="font-size:18px;"></i>';
                    else if (/забанен|мут на|получил мут|закрыт|больше не модератор|удалены/.test(m.text)) sIco = '<i class="bx bx-error" style="font-size:18px;"></i>';
                    avatarHtml = `<div style="width:30px;height:30px;border-radius:10px;background:linear-gradient(135deg, rgba(255,255,255,0.08), rgba(0,0,0,0.6));color:${cMain};display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:inset 0 1px 1px rgba(255,255,255,0.15), 0 4px 10px rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.05);">${sIco}</div>`;
                } else if (cIco) {
                    avatarHtml = `<img src="${_u.escapeHTML(cIco)}" style="width:30px;height:30px;border-radius:10px;object-fit:cover;border:1px solid ${cMain};cursor:pointer;flex-shrink:0;box-shadow:0 4px 10px rgba(0,0,0,0.3)" class="x-chat-act" data-type="ico-click">`;
                } else if (forumAv && m.name !== '🤖 ИИ') {
                    avatarHtml = `<img src="${_u.escapeHTML(forumAv)}" style="width:30px;height:30px;border-radius:10px;object-fit:cover;border:1px solid ${cMain};cursor:pointer;flex-shrink:0;box-shadow:0 4px 10px rgba(0,0,0,0.3)" class="x-chat-act" data-type="ico-click">`;
                } else {
                    let initial = m.name !== '🤖 ИИ' ? safeName.charAt(0).toUpperCase() : '🤖';
                    avatarHtml = `<div style="width:30px;height:30px;border-radius:10px;background:linear-gradient(135deg, ${cMain}, ${cSec});color:#000;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;cursor:pointer;flex-shrink:0;box-shadow:0 4px 10px rgba(0,0,0,0.3)" class="x-chat-act" data-type="ico-click">${initial}</div>`;
                }

                if (m.name === 'SYSTEM') {
                    let s = { bg: 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(0,0,0,0.4))', br: '1px solid rgba(255,255,255,0.1)', tc: '#e2e8f0', sh: '⚡ ИНФОРМАЦИЯ' };
                    if (m.text.startsWith('[WELCOME]')) { s = { bg: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(0,0,0,0.4))', br: '1px solid rgba(16,185,129,0.3)', tc: '#a7f3d0', sh: '🎉 НОВЫЙ ПОЛЬЗОВАТЕЛЬ' }; m.text = m.text.replace('[WELCOME]', ''); }
                    else if (/разбанен|снят|открыт|теперь модератор/.test(m.text)) s = { bg: 'linear-gradient(135deg, rgba(52,211,153,0.1), rgba(0,0,0,0.4))', br: '1px solid rgba(52,211,153,0.3)', tc: '#6ee7b7', sh: '✅ ДЕЙСТВИЕ' };
                    else if (/забанен|мут на|получил мут/.test(m.text)) s = { bg: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(0,0,0,0.4))', br: '1px solid rgba(245,158,11,0.3)', tc: '#fcd34d', sh: '⚠️ ПРЕДУПРЕЖДЕНИЕ' };
                    else if (/закрыт|больше не модератор|удалены/.test(m.text)) s = { bg: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(0,0,0,0.4))', br: '1px solid rgba(239,68,68,0.4)', tc: '#fca5a5', sh: '🛑 НАКАЗАНИЕ' };

                    bg = s.bg; br = s.br; tC = s.tc;
                    hd = `<span style="color:${tC};font-weight:900;font-size:10px;margin-bottom:6px;display:flex;align-items:center;gap:6px;letter-spacing:0.5px;opacity:0.8;">${s.sh}</span>`;
                    acts = '';
                } else if (m.name === '🤖 ИИ') {
                    bg = 'rgba(139, 92, 246, 0.15)'; br = '1px solid rgba(139, 92, 246, 0.5)'; tC = '#ddd'; nCol = '#a78bfa';
                    if (!isGrouped) hd = `<span style="color:${nCol};${cxH}">${safeName}</span>`;
                } else if (!isGrouped) {
                    let ib = this.getBadge(r, cb, lvl).replace('margin-left:4px;', 'margin-left:6px;flex-shrink:0;');
                    hd = `<span style="color:${nCol};${cxH}"><span class="x-chat-nick-ping" data-nick="${safeName}" style="cursor:pointer;transition:0.2s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;" onmouseover="this.style.color='#fff'" onmouseout="this.style.color=''" title="Упомянуть">${safeName}</span>${ib}${rS}${idB}${modBtn}</span>`;
                }

                let fT = _u.escapeHTML(m.text || '');
                if (m.name === '🤖 ИИ' || m.name === 'SYSTEM') { fT = fT.replace(/&lt;b&gt;/gi, '<b>').replace(/&lt;\/b&gt;/gi, '</b>').replace(/&lt;br\s*\/?&gt;/gi, '<br>'); }

                fT = fT.replace(regexImgPre, (match, p1) => `%%IMG_${p1}%%`)
                       .replace(regexUrl, '<a href="$1" target="_blank" style="color:inherit;text-decoration:underline;">$1</a>')
                       .replace(regexImgPost, (match, p1) => `<br><img src="${p1}" style="max-width:100%;max-height:350px;border-radius:8px;margin-top:6px;cursor:pointer;border:1px solid ${mBrd}" onclick="window.open(this.src, '_blank')">`)
                       .replace(regexReplyFull, `<div style="background:linear-gradient(90deg, ${cRep}, rgba(0,0,0,0.1));padding:10px 14px;border-left:4px solid ${cMain};border-radius:0 12px 12px 0;margin-bottom:10px;font-size:11.5px;color:#cbd5e1;font-weight:600;line-height:1.5;box-shadow:inset 0 1px 0 rgba(255,255,255,0.05), 0 2px 5px rgba(0,0,0,0.2);"><div style="display:flex;align-items:center;gap:6px;color:${cMain};margin-bottom:4px;"><i class="bx bx-reply" style="font-size:14px;"></i><span style="color:#f8fafc">$1</span></div><span style="font-size:10.5px;color:#94a3b8;font-style:italic;">$2</span></div>`)
                       .replace(regexReplyShort, `<div style="background:linear-gradient(90deg, ${cRep}, rgba(0,0,0,0.1));padding:8px 14px;border-left:4px solid ${cMain};border-radius:0 12px 12px 0;margin-bottom:10px;font-size:11.5px;color:#cbd5e1;font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,0.05), 0 2px 5px rgba(0,0,0,0.2);"><div style="display:flex;align-items:center;gap:6px;color:${cMain};"><i class="bx bx-reply" style="font-size:14px;"></i><span style="color:#f8fafc">$1</span></div></div>`)
                       .replace(pingReplaceRegExp, '<b style="color:#fbbf24;background:#452803;padding:1px 6px;border-radius:4px;border:1px solid #78350f;">$1</b>')
                       .replace(regexStyle, `<br><div style="display:flex;margin-top:8px"><button class="x-chat-act-style" data-s="$1" style="height:30px;font-size:10px;padding:0 12px;background:linear-gradient(135deg, ${cMain}, ${cSec});color:#000;font-weight:bold;border:none;border-radius:8px;cursor:pointer;">🎨 Примерить</button></div>`)
                       .replace(regexTplBulk, (match, b64) => { return `<br><div style="margin-top:8px;background:linear-gradient(135deg,rgba(0,229,255,0.1),rgba(0,0,0,0.4));border:1px solid rgba(0,229,255,0.3);border-radius:12px;padding:12px;display:flex;align-items:center;gap:12px;box-shadow:0 4px 10px rgba(0,0,0,0.3);"><div style="width:36px;height:36px;background:rgba(0,229,255,0.15);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;color:#00e5ff;flex-shrink:0;">📚</div><div style="flex:1;min-width:0;"><div style="font-size:9px;color:#00e5ff;font-weight:900;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px;">ПАК ШАБЛОНОВ АВТОРА</div><div style="font-size:12px;color:#fff;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">От: ${_u.escapeHTML(m.name)}</div></div><button class="x-chat-act-tpl-bulk" data-t="${b64}" style="height:32px;padding:0 12px;background:#00e5ff;color:#000;border:none;border-radius:8px;font-size:10px;font-weight:900;cursor:pointer;flex-shrink:0;box-shadow:0 2px 8px rgba(0,229,255,0.4);transition:0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">Скачать</button></div>`; });

                const msgContent = `<div style="display:flex;flex-direction:column;max-width:calc(100% - 36px);min-width:0;"><div style="padding:0 4px;text-align:${isMe ? 'right' : 'left'}">${hd}</div><div style="position:relative;"><div style="position:absolute;top:50%;right:15px;transform:translateY(-50%);color:#00e5ff;font-size:20px;z-index:0;opacity:0.6;"><i class="bx bx-reply"></i></div><div class="x-msg-bubble" style="background:${bg};border:${br};padding:10px 14px 18px 14px;border-radius:12px;font-size:13px;color:${tC};word-break:break-word;overflow-wrap:anywhere;line-height:1.4;position:relative;z-index:1;">${fT}<span style="position:absolute;bottom:5px;right:10px;font-size:9px;color:#64748b;font-weight:600">${hs}:${mn}</span>${acts}</div></div></div>`;
                const htm = isMe ? `<div style="display:flex;gap:8px;justify-content:flex-end;width:100%;">${msgContent}${!isGrouped ? avatarHtml : '<div style="width:28px;flex-shrink:0;"></div>'}</div>` : `<div style="display:flex;gap:8px;justify-content:flex-start;width:100%;">${!isGrouped ? avatarHtml : '<div style="width:28px;flex-shrink:0;"></div>'}${msgContent}</div>`;

                let e = existingNodes.get(m.key);
                if (!e) {
                    e = document.createElement('div');
                    e.setAttribute('data-key', m.key);
                    e.setAttribute('data-h', String(htm.length));
                    e.style.cssText = `display:flex;width:100%;animation:br-unfold 0.3s ease;margin-top:${isGrouped ? '-8px' : '0'}`;
                    e.innerHTML = htm;

                    if (index >= bx.children.length) bx.appendChild(e);
                    else bx.insertBefore(e, bx.children[index]);
                    isNew = true;
                } else {
                    if (bx.children[index] !== e) bx.insertBefore(e, bx.children[index]);
                    if (e.getAttribute('data-h') !== String(htm.length)) { e.innerHTML = htm; e.setAttribute('data-h', String(htm.length)); }
                }
            });

            if (isNew && !isScroll) {
                if (bx.scrollHeight - bx.scrollTop - bx.clientHeight < 300) {
                    bx.scrollTo({ top: bx.scrollHeight, behavior: 'smooth' });
                }
            }
        };
        this.renderChatMsgs();
        setTimeout(() => bx.scrollTop = bx.scrollHeight, 350);

        const handleAICommand = (prompt, unlockUI, throwErr) => {
            const safePrompt = _u.escapeHTML(prompt);
            const el = document.createElement('div');
            el.style.cssText = `display:flex;flex-direction:column;align-self:flex-start;max-width:90%;margin-top:10px;animation:br-unfold 0.3s ease`;
            el.innerHTML = `<div class="x-msg-bubble" style="background:rgba(0,229,255,0.1);border:1px dashed #00e5ff;padding:12px 16px;border-radius:14px;font-size:12px;color:#00e5ff;">🤖 Нейросеть думает...</div>`;
            bx.appendChild(el);
            bx.scrollTop = bx.scrollHeight;

            if (/нарисуй|сгенерируй|создай картинку|фото/i.test(prompt)) {
                const cleanPrompt = prompt.replace(/нарисуй|сгенерируй|создай картинку|фото/ig, '').trim() || 'эпичный киберпанк пейзаж';
                const imgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;
                el.remove();
                _rdb.post('/chat/messages', { name: '🤖 ИИ', text: `💬 <b>Запрос:</b> ${safePrompt}<br><br>[IMG]${imgUrl}[/IMG]`, time: Date.now() }).finally(() => unlockUI(true));
                return;
            }

            GM_xmlhttpRequest({
                method: "POST", url: "https://text.pollinations.ai/", headers: { "Content-Type": "application/json" },
                data: JSON.stringify({ messages: [{ role: "system", content: "Ты полезный и краткий ассистент." }, { role: "user", content: prompt }] }),
                onload: (res) => {
                    el.remove();
                    if (res.status === 200) {
                        _rdb.post('/chat/messages', { name: '🤖 ИИ', text: `💬 <b>Запрос:</b> ${safePrompt}<br><br>${_u.escapeHTML(res.responseText).replace(/\n/g, "<br>")}`, time: Date.now() }).finally(() => unlockUI(true));
                    } else throwErr('Ошибка генерации ответа');
                },
                onerror: () => { el.remove(); throwErr('Ошибка сети'); }
            });
        };

        const processCommand = async (cmd, args, v, r, tId, tNick, unlockUI, throwErr, sendSys) => {
            if (r === 'owner') {
                if (cmd === '/migrate' && su === 'Maras_Kalashnikov') {
                    alert('Начинаем пересортировку базы. Не закрывайте страницу!');
                    try {
                        const data = await fetch(`${dbUrl}/chat.json?t=${Date.now()}`).then(res => res.json());
                        const nicks = Object.keys(data.users || {}).filter(n => n !== su).sort((a, b) => ((data.regDates || {})[a] || Infinity) - ((data.regDates || {})[b] || Infinity));
                        let newU = { [su]: 1000 }, cId = 1001;
                        nicks.forEach(n => { newU[n] = cId++; });
                        localStorage.setItem('km_chat_id', '1000'); _cch.delete('km_chat_meta_cache');
                        await Promise.all([_rdb.put('/chat/users', newU), _rdb.put(`/chat/roles/${su}`, 'owner')]);
                        alert('УСПЕШНО!'); location.reload();
                    } catch(err) { alert('Ошибка: ' + err); location.reload(); }
                    return true;
                }
                if (cmd === '/setrules') { const n = v.substring(9).trim(); n ? _rdb.put('/chat/rules', n) : _rdb.delete('/chat/rules'); sendSys(n ? 'Правила обновлены.' : 'Правила удалены.'); return true; }
                if (cmd === '/global') { const t = v.substring(7).trim(); t ? _rdb.put('/chat/global_msg', t) : _rdb.delete('/chat/global_msg'); sendSys('Глобальное ' + (t ? 'обновлено.' : 'удалено.')); return true; }
                if (cmd === '/killswitch') { const t = v.substring(11).trim(); t ? _rdb.put('/chat/min_version', t) : _rdb.delete('/chat/min_version'); sendSys('Kill-switch ' + (t ? 'на ' + t : 'отключен.')); return true; }
                if (cmd === '/sharetpl') {
                    const tpls = await _cch.get('km_custom_tpl') || [];
                    if (!tpls.length) { throwErr('Нет шаблонов'); return true; }
                    _rdb.post('/chat/messages', {name:u,uid:_u.getUid(),text:`[TPL_BULK]${btoa(encodeURIComponent(JSON.stringify(tpls)))}[/TPL_BULK]`,time:Date.now()}).then(()=>unlockUI(true)).catch(()=>throwErr('Ошибка отправки'));
                    return true;
                }
                if (cmd === '/clear') { if (confirm('Очистить чат?')) _rdb.delete('/chat/messages').then(()=>sendSys('Чат очищен.')); else unlockUI(false); return true; }
                if (tNick && ['/ban', '/unban', '/mod', '/unmod'].includes(cmd)) {
                    if ((this.chatData.roles || {})[tNick] === 'owner') { throwErr('Нельзя к автору'); return true; }
                    this.performChatAction(cmd.substring(1), tNick, tId); unlockUI(true); return true;
                }
            }

            if (r === 'owner' || r === 'mod') {
                if (cmd === '/sys') { sendSys(v.substring(4).trim() || '...'); return true; }
                if (cmd === '/lock') { _rdb.put('/chat/locked', true); sendSys('Чат закрыт.'); return true; }
                if (cmd === '/unlock') { _rdb.delete('/chat/locked'); sendSys('Чат открыт.'); return true; }
                if (cmd === '/slowmode') { const s = parseInt(tId); if(!isNaN(s) && s > 0) { _rdb.put('/chat/slowmode', s); sendSys(`Слоумод: ${s} сек.`); } else { _rdb.delete('/chat/slowmode'); sendSys(`Слоумод отключен.`); } return true; }
                if (cmd === '/gstats') {
                    const act = Object.values(this.chatData.last_seen || {}).filter(t => Date.now() - t < 259200000).length, tot = Object.keys(this.chatData.users || {}).length;
                    const el = document.createElement('div'); el.style.cssText = `display:flex;flex-direction:column;align-self:center;max-width:90%;margin-top:10px;animation:br-unfold 0.3s ease`;
                    el.innerHTML = `<div class="x-msg-bubble" style="background:rgba(255,204,0,0.05);border:1px solid rgba(255,204,0,0.3);padding:12px 16px;border-radius:14px;font-size:12px;color:#ddd;line-height:1.6"><b>🌍 Сервер:</b><br><br>👥 Установок: <b style="color:#fff">${tot}</b><br>🔥 Активных: <b style="color:#4ade80">${act}</b><br>💤 Спящих: <b style="color:#888">${tot - act}</b><br>💬 СМС: <b style="color:#00e5ff">${Object.keys(this.chatData.messages || {}).length}</b><br>🛡 Модеров: <b style="color:#fbbf24">${Object.values(this.chatData.roles || {}).filter(x => x === 'mod').length}</b><br>🔨 Банов: <b style="color:#ff5555">${Object.keys(this.chatData.bans || {}).length}</b></div>`;
                    bx.appendChild(el); bx.scrollTop = bx.scrollHeight; unlockUI(true); return true;
                }
                if (tNick && ['/mute', '/unmute', '/delall'].includes(cmd)) {
                    if ((this.chatData.roles || {})[tNick] === 'owner') { throwErr('Нельзя к автору'); return true; }
                    this.performChatAction(cmd.substring(1), tNick, tId, args[2]); unlockUI(true); return true;
                }
                if (tId && ['/mute', '/unmute', '/delall', '/ban', '/unban', '/mod', '/unmod'].includes(cmd)) { throwErr('ID не найден'); return true; }
            }

            if (cmd === '/clearcache') { _cch.delete('km_chat_meta_cache'); _u.notify('Сброшено! Перезагрузка...', 'check'); setTimeout(() => location.reload(), 1000); return true; }
            if (cmd === '/ai') {
                const p = v.substring(4).trim();
                if (!p) { throwErr('Введите запрос'); return true; }
                if (window._brAiCooldown && Date.now() - window._brAiCooldown < 5000) { throwErr('Кулдаун ИИ: подождите 5 секунд'); return true; }
                window._brAiCooldown = Date.now();
                handleAICommand(p, unlockUI, throwErr);
                return true;
            }
            if (cmd === '/stats') {
                const tN = tId ? tNick : su, tI = tId ? tId : ((this.chatData.users||{})[su] || '???');
                if (tId && r !== 'owner' && r !== 'mod') { throwErr('Только для модераторов'); return true; }
                if (tN) {
                    const uR = (this.chatData.roles || {})[tN], uM = (this.chatData.mutes || {})[tN], reg = (this.chatData.regDates || {})[tN], uLv = (this.chatData.levels || {})[tN] || 1;
                    const rN = uR === 'owner' ? 'Автор' : (uR === 'mod' ? 'Модератор' : `Пользователь (${uLv} ур.)`);
                    const el = document.createElement('div'); el.style.cssText = `display:flex;flex-direction:column;align-self:center;max-width:90%;margin-top:10px;animation:br-unfold 0.3s ease`;
                    el.innerHTML = `<div class="x-msg-bubble" style="background:rgba(0,229,255,0.05);border:1px solid rgba(0,229,255,0.2);padding:12px 16px;border-radius:14px;font-size:12px;color:#ddd;line-height:1.6"><b>${tN === su ? 'Ваша статистика:' : `Статистика #${tI}:`}</b><br><br>👤 Ник: <b style="color:#fff">${tN}</b><br>🔰 Роль: <b style="color:#00e5ff">${rN}</b><br>💬 СМС: <b style="color:#4ade80">${Object.values(this.chatData.messages || {}).filter(m => m.name.replace(/[.#$\[\]]/g, '') === tN).length}</b><br>🔇 Мут: <b style="color:${uM && uM > Date.now() ? '#ff5555' : '#aaa'}">${uM && uM > Date.now() ? `До ${new Date(uM).toLocaleTimeString()}` : 'Нет'}</b><br>📅 Регистрация: <b style="color:#aaa">${reg ? new Date(reg).toLocaleDateString('ru-RU') : 'Неизвестно'}</b></div>`;
                    bx.appendChild(el); bx.scrollTop = bx.scrollHeight;
                } else throwErr('ID не найден');
                unlockUI(true); return true;
            }

            if (cmd.startsWith('/')) { throwErr('Неизвестная команда или нет прав'); return true; }
            return false;
        };

        const sendMessage = async () => {
            const v = inF.value.trim();
            if(!v) return;

            const sBOld = sB.innerHTML;
            sB.innerHTML = '⏳'; sB.style.pointerEvents = 'none'; inF.readOnly = true;

            const unlockUI = (clear) => { sB.innerHTML = sBOld; sB.style.pointerEvents = 'auto'; inF.readOnly = false; if(clear) inF.value=''; inF.focus(); };
            const throwErr = (msg) => { _u.notify(msg, 'error'); unlockUI(false); };
            const sendSys = t => _rdb.post('/chat/messages', {name:'SYSTEM',text:t,time:Date.now()}).finally(() => unlockUI(true));

            const r = (this.chatData.roles || {})[su];
            const p = v.split(' '), cmd = p[0], tId = p[1];
            let tNick = '';

            if (tId) {
                for (let n in (this.chatData.users || {})) {
                    if (this.chatData.users[n] == tId) { tNick = n; break; }
                }
            }

            const isCommandProcessed = await processCommand(cmd, p, v, r, tId, tNick, unlockUI, throwErr, sendSys);
            if (isCommandProcessed) return;

            if (r !== 'owner' && r !== 'mod') {
                if (this.chatData.locked) return throwErr('Чат закрыт');
                const sm = parseInt(this.chatData.slowmode) || 0;
                if (sm > 0 && this.lastChatMsgTime && (Date.now() - this.lastChatMsgTime) < sm * 1000) {
                    return throwErr(`Слоумод: ${Math.ceil((sm * 1000 - (Date.now() - this.lastChatMsgTime))/1000)} сек.`);
                }
            }

            const mT = (this.chatData.mutes || {})[su];
            if (mT && mT > Date.now()) return throwErr(`Мут: ${Math.ceil((mT - Date.now()) / 60000)} мин.`);

            _rdb.post('/chat/messages', { name: u, uid: _u.getUid(), text: v, time: Date.now() })
            .then(() => {
                this.lastChatMsgTime = Date.now();
                this.cleanupMessages();
                unlockUI(true);
                setTimeout(() => bx.scrollTo({ top: bx.scrollHeight, behavior: 'smooth' }), 100);
            })
            .catch(() => throwErr('Ошибка отправки. Проверьте сеть'));
        };

        sB.onclick = sendMessage;
        inF.onkeypress = e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (!inF.readOnly) sendMessage();
            }
        };
    }

  openSigModal(userUrl) {
            let sigs = [];
            try { sigs = JSON.parse(this.state.get().signatures || '[]'); } catch(e){}
            const uName = _u.getUser();
            const syncState=()=>{const sT=JSON.stringify(sigs);this.state.save('signatures',sT);const n=Date.now();GM_setValue('km_last_local_update',n);_u.syncData('', {signatures:sT,lastUpdate:n});};

            if(sigs.length === 0 && !localStorage.getItem('km_sigs_init')) {
                sigs.push({name: 'С уважением', text: `С уважением, ${uName}`, pos: 'CENTER', size: '4', font: 'Georgia'});
                sigs.push({name: 'by Ник', text: `by ${uName}`, pos: 'RIGHT', size: '3', autoBy: false});
                localStorage.setItem('km_sigs_init', '1');
                syncState();
            }

            let editIdx = -1;
            const renderList = () => {
                const escapeHTML = _u.escapeHTML;
                let html = '<div id="x-sig-list" style="display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto;padding-right:5px;margin-bottom:15px;scrollbar-width:thin;">';
                if(sigs.length === 0) html += '<div style="color:#888;font-size:12px;text-align:center;padding:10px;">Нет сохраненных росписей. Добавьте первую ниже!</div>';
                sigs.forEach((s, i) => { html += `<div style="display:flex;gap:6px;"><button class="x-sig-item sig-item-btn" data-idx="${i}">${escapeHTML(s.name)}</button><button class="x-btn-icon-yellow sig-edit-btn" data-idx="${i}"><i class="bx bx-edit-alt"></i></button><button class="x-btn-icon-red sig-del-btn" style="width:36px;height:36px;" data-idx="${i}"><i class="bx bx-x"></i></button></div>`; });
                return html + '</div>';
            };

            const go = (arr) => arr.map(x => `<option value="${x[0]}">${x[1]}</option>`).join('');

            const addForm = `
            <div class="x-ord-wrap">
                <div id="x-sig-toggle-btn" class="x-ord-head">
                    <span id="x-sig-toggle-txt">+ ДОБАВИТЬ РОСПИСЬ</span>
                    <span id="x-sig-toggle-icon" style="transition:0.3s;font-size:10px;">▼</span>
                </div>
                <div id="x-sig-form-wrap" style="max-height:0;opacity:0;border-top:1px solid transparent;background:rgba(0,0,0,0.1);transition:max-height 0.4s cubic-bezier(0.2,0.8,0.2,1), opacity 0.3s ease, border-color 0.4s ease;overflow:hidden;">
                  <div style="display:flex;flex-direction:column;gap:10px;padding:15px;">
                    <input id="x-sig-n" class="x-input br-sig-inp" placeholder="Название (напр. Приветствие)">
                    <textarea id="x-sig-t" class="x-input br-sig-area" placeholder="Текст росписи. Ссылки на фото вставятся как картинки."></textarea>
                    <div style="display:flex;gap:6px;">
                        <select id="x-sig-font" class="x-select" style="flex:1;height:30px;font-size:10px;padding:0 8px;">
                            <option value="">Шрифт: Стандарт</option>
                            ${go([['Arial','Arial'],['Georgia','Georgia'],['Courier New','Courier'],['Times New Roman','Times'],['Trebuchet MS','Trebuchet'],['Verdana','Verdana']])}
                        </select>
                        <select id="x-sig-size" class="x-select" style="width:70px;height:30px;font-size:10px;padding:0 8px;">
                            <option value="">Размер</option>
                            ${go([['3','3'],['4','4'],['5','5'],['6','6'],['7','7']])}
                        </select>
                        <select id="x-sig-pos" class="x-select" style="width:80px;height:30px;font-size:10px;padding:0 8px;">
                            <option value="">Позиция</option>
                            ${go([['LEFT','Слева'],['CENTER','Центр'],['RIGHT','Справа']])}
                        </select>
                    </div>
                    <div style="display:flex;flex-direction:column;background:rgba(255,255,255,0.02);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.02);">
                        <label style="font-size:11px;color:#ddd;display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="x-sig-grad" style="cursor:pointer;accent-color:var(--km-primary);"> Градиент текста</label>
                        <div id="x-sig-grad-opts" style="max-height:0;opacity:0;overflow:hidden;transition:max-height 0.3s ease, opacity 0.3s ease;">
                          <div style="display:flex;align-items:center;justify-content:space-between;padding-top:8px;">
                            <div id="x-sig-colors" style="display:flex;gap:6px;align-items:center;transition:0.3s ease;">
                                <input type="color" id="x-sig-c1" value="#00e5ff" style="width:24px;height:24px;border:none;border-radius:4px;cursor:pointer;padding:0;background:transparent;">
                                <input type="color" id="x-sig-c2" value="#ff00ff" style="width:24px;height:24px;border:none;border-radius:4px;cursor:pointer;padding:0;background:transparent;">
                            </div>
                            <label style="font-size:10px;color:#aaa;display:flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" id="x-sig-rand" style="cursor:pointer;accent-color:var(--km-primary);"> Кислотный рандом</label>
                          </div>
                        </div>
                    </div>
                    <label style="font-size:11px;color:#aaa;display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="x-sig-auto-by" style="cursor:pointer;accent-color:var(--km-primary);"> Автоматически добавлять "by ${uName}"</label>
                    <button id="x-sig-add" class="x-btn-save" style="height:36px;font-size:11px;font-weight:800;text-transform:uppercase;margin-top:4px;">СОХРАНИТЬ РОСПИСЬ</button>
                  </div>
                </div>
            </div>`;

            const h = _ui.hModalHead('Меню росписей');
            const { close, modal } = this.buildModal('x-sig-modal', '360px', '', h, `<div class="x-content" id="x-sig-c-wrap" style="padding:16px 20px;">${renderList()}${addForm}</div>`);

            const tb = modal.querySelector('#x-sig-toggle-btn'), tw = modal.querySelector('#x-sig-form-wrap'), ti = modal.querySelector('#x-sig-toggle-icon'), tx = modal.querySelector('#x-sig-toggle-txt');
            const gCb = modal.querySelector('#x-sig-grad'), rCb = modal.querySelector('#x-sig-rand'), gOpt = modal.querySelector('#x-sig-grad-opts'), gCol = modal.querySelector('#x-sig-colors'), ab = modal.querySelector('#x-sig-add');

            gCb.onchange = () => { gOpt.style.maxHeight = gCb.checked ? '50px' : '0px'; gOpt.style.opacity = gCb.checked ? '1' : '0'; };
            rCb.onchange = () => { gCol.style.opacity = rCb.checked ? '0.3' : '1'; gCol.style.pointerEvents = rCb.checked ? 'none' : 'auto'; gCol.style.transform = rCb.checked ? 'scale(0.95)' : 'scale(1)'; };

            const setWrap = (open, title = '+ ДОБАВИТЬ РОСПИСЬ', col = 'var(--km-primary)') => {
                if (!tw) return;
                tw.style.maxHeight = open ? (tw.scrollHeight + 50) + 'px' : '0px';
                tw.style.opacity = open ? '1' : '0';
                tw.style.borderColor = open ? 'rgba(255,255,255,0.05)' : 'transparent';
                ti.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
                tx.innerHTML = title;
                tb.style.color = col;
            };

            const resetForm = (closeWrap = true) => {
                editIdx = -1;
                ['n', 't', 'font', 'size', 'pos'].forEach(k => modal.querySelector('#x-sig-' + k).value = '');
                gCb.checked = rCb.checked = modal.querySelector('#x-sig-auto-by').checked = false;
                gCb.dispatchEvent(new Event('change'));
                rCb.dispatchEvent(new Event('change'));
                ab.innerHTML = 'СОХРАНИТЬ РОСПИСЬ';
                ab.style.background = 'var(--km-primary)';
                ab.style.color = '#fff';
                if (closeWrap) setWrap(false);
                else { tx.innerHTML = '+ ДОБАВИТЬ РОСПИСЬ'; tb.style.color = 'var(--km-primary)'; }
            };

            if (tb && tw && ti) {
                tb.onclick = () => editIdx > -1 ? resetForm(true) : setWrap(tw.style.maxHeight === '0px' || !tw.style.maxHeight);
            }

            modal.querySelector('#x-sig-c-wrap').addEventListener('click', (e) => {
                const btn = e.target.closest('button');
                if (!btn) return;

                const idxAttr = btn.getAttribute('data-idx');
                if (idxAttr === null) return;

                const idx = parseInt(idxAttr);
                if (isNaN(idx)) return;

                if (btn.classList.contains('sig-item-btn')) {
                    let s = sigs[idx];
                    let finalText = s.rawText || s.text || '';
                    let parts = finalText.split(/(https?:\/\/[^\s]+)/g);
                    let out = "";
                    let isRand = !!s.rand;
                    let c1 = s.c1 || "#00e5ff";
                    let c2 = s.c2 || "#ff00ff";

                    let randAcidHex = () => {
                        let h = Math.floor(Math.random() * 360);
                        let sat = 80 + Math.floor(Math.random() * 21);
                        let l = 55 + Math.floor(Math.random() * 16);
                        return _u.hslToHex(h, sat, l);
                    };

                    if(s.grad && isRand) { c1 = randAcidHex(); c2 = randAcidHex(); }

                    let hexToRgb = h => h.length === 4 ? [parseInt(h[1]+h[1],16), parseInt(h[2]+h[2],16), parseInt(h[3]+h[3],16)] : [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];

                    let rgb1 = hexToRgb(c1), rgb2 = hexToRgb(c2);

                    parts.forEach(part => {
                        if(part.startsWith("http")) {
                            if(part.match(/\.(jpeg|jpg|gif|png|webp)/i)) out += `[IMG]${part}[/IMG]`;
                            else out += part;
                        } else {
                            if(s.grad) {
                                let chunks = Math.min(part.length, 12);
                                if(chunks <= 1) { out += part; return; }
                                let chunkSize = Math.ceil(part.length / chunks);
                                for(let i=0; i<chunks; i++) {
                                    let ch = part.substring(i*chunkSize, (i+1)*chunkSize);
                                    if(!ch) continue;
                                    let p = i / (chunks - 1);
                                    let r = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * p);
                                    let g = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * p);
                                    let bl = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * p);
                                    let hex = "#"+(1<<24|(r<<16)|(g<<8)|bl).toString(16).slice(1);
                                    out += `[COLOR=${hex}]${ch}[/COLOR]`;
                                }
                            } else {
                                out += part;
                            }
                        }
                    });

                    if(s.font) out = `[FONT=${s.font}]${out}[/FONT]`;
                    if(s.size) out = `[SIZE=${s.size}]${out}[/SIZE]`;
                    if(s.pos) out = `[${s.pos}]${out}[/${s.pos}]`;
                    if(s.autoBy) out += `\n[RIGHT][I][SIZE=3]by ${_u.getUser()}[/SIZE][/I][/RIGHT]`;

                    this.postSignature(userUrl, out, btn, close);
                } else if (btn.classList.contains('sig-edit-btn')) {
                    editIdx = idx;
                    let s = sigs[editIdx];
                    Object.entries({n:s.name, t:s.rawText||s.text, font:s.font, size:s.size, pos:s.pos, c1:s.c1||'#00e5ff', c2:s.c2||'#ff00ff'}).forEach(([k,v]) => modal.querySelector('#x-sig-'+k).value=v||'');
                    gCb.checked = !!s.grad; rCb.checked = !!s.rand; modal.querySelector('#x-sig-auto-by').checked = !!s.autoBy;
                    gCb.dispatchEvent(new Event('change'));
                    rCb.dispatchEvent(new Event('change'));
                    ab.innerHTML = '<i class="bx bx-edit-alt" style="font-size:14px;margin-right:6px;"></i> Обновить';
                    ab.style.background = '#ffcc00';
                    ab.style.color = '#000';
                    setWrap(true, 'РЕДАКТИРОВАНИЕ: ' + (s.name || ''), '#ffcc00');
                    modal.querySelector('#x-sig-n').focus();
                } else if (btn.classList.contains('sig-del-btn')) {
                    sigs.splice(idx, 1);
                    syncState();
                    modal.querySelector('#x-sig-list').outerHTML = renderList();
                    if (editIdx === idx) resetForm(false);
                }
            });

            ab.onclick = () => {
                const n = modal.querySelector('#x-sig-n').value.trim(), t = modal.querySelector('#x-sig-t').value.trim();
                if (!n || !t) return _u.notify('Заполните оба поля', 'error');
                const newSig = {
                    name: n, rawText: t, text: t,
                    font: modal.querySelector('#x-sig-font').value,
                    size: modal.querySelector('#x-sig-size').value,
                    pos: modal.querySelector('#x-sig-pos').value,
                    grad: gCb.checked,
                    c1: modal.querySelector('#x-sig-c1').value,
                    c2: modal.querySelector('#x-sig-c2').value,
                    rand: rCb.checked,
                    autoBy: modal.querySelector('#x-sig-auto-by').checked
                };
                if (editIdx > -1) sigs[editIdx] = newSig;
                else sigs.push(newSig);
                syncState();
                resetForm(true);
                modal.querySelector('#x-sig-list').outerHTML = renderList();
            };
        }

        postSignature(url, text, btn, closeCb) {
            _u.notify('Публикация росписи...', 'wait', 2000);
            const orig = btn.innerHTML;
            btn.innerHTML = _ui.loader(16);
            btn.style.pointerEvents = 'none';
            btn.style.justifyContent = 'center';
            let postUrl = url.split('#')[0].split('?')[0];
            postUrl = postUrl.replace(/\/$/, '') + '/post';

            _ui.xfReq(postUrl, { message: text }).then(d => {
                if (d.status === 'ok') {
                    _u.notify('Роспись оставлена', 'check');
                    closeCb();
                } else {
                    _u.notify(d.errors?.[0] || 'Профиль закрыт или ошибка', 'error');
                    btn.innerHTML = orig;
                    btn.style.pointerEvents = 'auto';
                    btn.style.justifyContent = 'flex-start';
                }
            }).catch(() => {
                _u.notify('Сетевая ошибка', 'error');
                btn.innerHTML = orig;
                btn.style.pointerEvents = 'auto';
                btn.style.justifyContent = 'flex-start';
            });
        }

        renderListEdit(type) {
            const cfg = {
                moves: { c: 'x-moves-container', b: 'x-add-move', d: 'moveButtons', k1: 'name', k2: 'url', c1: 'mn', c2: 'mu', p1: 'Название', p2: 'Ссылка на раздел' },
                links: { c: 'x-links-container', b: 'x-add-link', d: 'dockLinks', k1: 'name', k2: 'url', c1: 'n', c2: 'u', p1: 'Название', p2: 'Ссылка', drag: true }
            }[type];
            const c = document.getElementById(cfg.c); if(!c) return;
            c.innerHTML = ''; let dragged = null;
            const createRow = (v1 = '', v2 = '') => {
                const r = document.createElement('div'); r.className = 'x-link-row';
                r.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:10px;animation:br-unfold 0.3s ease;' + (cfg.drag ? 'background:rgba(255,255,255,0.02);padding:6px;border-radius:12px;border:1px solid rgba(255,255,255,0.05);' : '');
                r.innerHTML = (cfg.drag ? `<div style="cursor:grab;padding:0 8px;color:#666;font-size:18px;user-select:none;">≡</div>` : '') + `<input class="x-input ${cfg.c1}" value="${v1.replace(/"/g,'&quot;')}" style="flex:1" placeholder="${cfg.p1}"><input class="x-input ${cfg.c2}" value="${v2.replace(/"/g,'&quot;')}" style="flex:2" placeholder="${cfg.p2}"><button class="x-link-del">✕</button>`;
                if(cfg.drag) {
                    r.draggable = true;
                    r.ondragstart = e => { dragged = r; e.dataTransfer.effectAllowed = 'move'; r.style.opacity = '0.4'; };
                    r.ondragend = () => { dragged = null; r.style.opacity = '1'; };
                    r.ondragover = e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
                    r.ondrop = e => { e.preventDefault(); if(dragged !== r) { const all = Array.from(c.children); if(all.indexOf(dragged) < all.indexOf(r)) r.after(dragged); else r.before(dragged); } };
                }
                const del = r.querySelector('.x-link-del');
                del.className = 'x-link-del br-h-red';
                del.style.cssText = 'border:none;border-radius:8px;width:36px;height:36px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-weight:bold;flex-shrink:0;';
                del.onclick = () => r.remove();
                return r;
            };
            let l = []; try { l = JSON.parse(this.state.get()[cfg.d]); } catch(e){}
            const frag = document.createDocumentFragment();
            l.forEach(x => frag.appendChild(createRow(x[cfg.k1], x[cfg.k2])));
            c.appendChild(frag);
            const addBtn = document.getElementById(cfg.b);
            if(addBtn) addBtn.onclick = () => c.appendChild(createRow());
        }

        bindEvents() {
            const sInp = this.panel.querySelector('#x-search');
            if(sInp) {
                sInp.oninput = () => {
                    const q = sInp.value.toLowerCase().trim();
                    const groups = this.panel.querySelectorAll('.x-group');
                    if(!q) { groups.forEach(g => g.style.display = ''); return; }
                    groups.forEach(g => {
                        const txt = g.innerText.toLowerCase();
                        const isM = txt.includes(q);
                        g.style.display = isM ? 'block' : 'none';
                    });
                };
            }
            this.panel.querySelectorAll('.x-prev-toggle').forEach(btn => {
                btn.onclick = (e) => {
                    e.preventDefault();
                    const box = document.getElementById(btn.getAttribute('data-prev'));
                    if(box) {
                        box.classList.toggle('open');
                        btn.innerText = box.classList.contains('open') ? 'Скрыть' : 'Превью';
                    }
                };
            });
            const pContent = this.panel.querySelector('.x-content');
            if(pContent) {
                let pSaved = parseInt(sessionStorage.getItem('km_panel_s')) || 0;
                if(pSaved > 0) requestAnimationFrame(() => pContent.scrollTop = pSaved);
                pContent.addEventListener('scroll', _u.debounce(() => sessionStorage.setItem('km_panel_s', pContent.scrollTop), 150), {passive: true});
            }
            const toggleGroup = (checkId, groupId, displayType = 'block') => { const el = $(checkId); const gr = $(groupId); if(el && gr) el.addEventListener('change', () => { if(el.checked){ clearTimeout(gr._hideT); gr.style.display = displayType; gr.style.animation = 'x-unfold var(--km-speed) var(--km-ease) forwards'; } else { gr.style.animation = 'x-unfold 0.2s var(--km-ease) reverse forwards'; gr._hideT = setTimeout(() => { if(!el.checked) gr.style.display = 'none'; }, 190); } }); };

            [['ui-vib','set-vib-group'],['ui-font-on','set-font-group'],['ui-binder-on','set-binder-group'],['ui-curator-on','set-curator-group'],['ui-dock-on','set-dock-group'],['ui-sla','set-sla-group'],['ui-blur-on','set-blur-group'],['ui-fast-move','set-move-group'],['ui-scale-on','set-scale-group'],['ui-anim-on','set-anim-group'],['ui-glow-on','set-glow-group']].forEach(([c, g]) => toggleGroup(c, g));
            [['ui-text-on','set-text-group'],['ui-sec-text-on','set-sec-text-group']].forEach(([c, g]) => toggleGroup(c, g, 'flex'));

            const slaRange = $('ui-sla-len'); if(slaRange) slaRange.addEventListener('input', () => $('ui-sla-val').innerText = slaRange.value + ' ч.');
            const scaleRange = $('ui-scale'); if(scaleRange) scaleRange.addEventListener('input', () => $('ui-scale-val').innerText = scaleRange.value + '%');
            const updateRange = (el) => { const min = el.min || 0, max = el.max || 100, val = el.value; el.style.backgroundSize = ((val - min) * 100 / (max - min)) + '% 100%'; const vEl = $(el.id + '-val'); if (vEl) vEl.innerText = val; };
            this.panel.querySelectorAll('input[type=range]').forEach(r => { updateRange(r); r.addEventListener('input', () => { requestAnimationFrame(() => updateRange(r)); }); });
            if (!this._replyStatBound) {
                this._replyStatBound = true;
                document.addEventListener('click', (e) => {
                    const btn = e.target.closest('button.button--primary');
                    if (!btn) return;
                    const form = btn.closest('form');
                    if (form && (form.id === 'QuickReply' || form.action.includes('/add-reply') || form.action.includes('/post-thread'))) {
                        this.haptic();
                        _u.updateStat(this.state, 'replies');
                    }
                });
            }
            $('ui-save').onclick = () => { this.finalSave(); };
            $('ui-reset').onclick = () => {
                if(confirm('Сбросить визуальные настройки и фон до заводских?\n(Ваша статистика, росписи и кнопки сохранятся локально)')) {
                    const oldS = this.state.get();
                    const newD = JSON.parse(JSON.stringify(CONST.DEFAULTS));
                    newD.stats = oldS.stats;
                    newD.signatures = oldS.signatures;
                    newD.moveButtons = oldS.moveButtons;
                    newD.dockLinks = oldS.dockLinks;
                    newD.consent = oldS.consent;

                    this.state.setAll(newD);
                    location.reload();
                }
            };
            $('ui-close').onclick = () => this.toggle();

            const usersBtn = document.getElementById('x-users-panel-btn');
            if (usersBtn) usersBtn.onclick = () => this.openUsersListModal();
            const csBtn = $('ui-cloud-save');
            if (csBtn) csBtn.onclick = async () => {
                this.haptic(); const su = _u.getSafeUser(); const dt = this.state.get();
                try { dt.custom_tpl = await _cch.get('km_custom_tpl') || []; dt.recent_binds = JSON.parse(localStorage.getItem('km_recent_binds')||'[]'); } catch(e){}
                csBtn.innerHTML = 'ЗАГРУЗКА...';
                _rdb.put(`/cloud_sync/${su}`, dt, true)
                .then(() => { csBtn.innerHTML = 'В ОБЛАКО'; _u.notify('Сохранено в облако', 'save'); GM_setValue('km_last_cloud_sync', Date.now()); });
            };
            const clBtn = $('ui-cloud-load');
            if (clBtn) clBtn.onclick = () => {
                this.haptic(); const su = _u.getSafeUser();
                clBtn.innerHTML = 'ЗАГРУЗКА...';
                _rdb.get(`/cloud_sync/${su}`).then(d => {
                    clBtn.innerHTML = 'ИЗ ОБЛАКА';
                    if (d && d.bg) {
                        const st = this.state.get();
                        const newSt = Object.assign({}, d);
                        if (d.stats) {
                            newSt.stats = d.stats;
                        } else {
                            newSt.stats = st.stats;
                        }
                        if (d.custom_tpl) _cch.set('km_custom_tpl', d.custom_tpl);
                        if (d.recent_binds) localStorage.setItem('km_recent_binds', JSON.stringify(d.recent_binds));
                        this.state.setAll(newSt);
                        this.theme.update(newSt);
                        _u.notify('Параметры загружены', 'check');
                        setTimeout(() => location.reload(), 1000);
                    } else _u.notify('Нет данных в облаке', 'error');
                });
            };
            const ex=$('ui-exp');if(ex)ex.onclick=()=>{this.haptic();const d=JSON.stringify(this.state.get()),b=new Blob([d],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=`br_style_${Date.now()}.json`;a.click();URL.revokeObjectURL(u);_u.notify('Параметры скачаны','save');_u.tgLog(`#EXPORT\n<b>💾 ЭКСПОРТ НАСТРОЕК</b>\n👤 <b>Ник:</b> <code>${_u.getUser()}</code>\n🔑 <b>UID:</b> <code>${_u.getUid()}</code>`);};
            const im=$('ui-imp');if(im)im.onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{try{const p=JSON.parse(ev.target.result);if(p&&typeof p==='object'){const st = this.state.get(); p.stats = st.stats; this.state.setAll(p);_u.tgLog(`#IMPORT\n<b>📥 ИМПОРТ НАСТРОЕК</b>\n👤 <b>Ник:</b> <code>${_u.getUser()}</code>\n🔑 <b>UID:</b> <code>${_u.getUid()}</code>`);alert('Успешно! Страница будет перезагружена.');location.reload();}}catch(err){alert('Ошибка файла');}};r.readAsText(f);};
            $('ui-upl').onchange = (e) => this.handleSave(true);
            const pNav = this.panel.querySelector('.x-nav');
            if (pNav) _u.enableHorizontalScroll(pNav);
            const tabs = this.panel.querySelectorAll('.x-nav-item');
            tabs.forEach(t => {
                t.onclick = () => {
                    this.haptic();
                    tabs.forEach(x => x.classList.remove('active'));
                    this.panel.querySelectorAll('.x-tab-content').forEach(x => x.classList.remove('active'));
                    t.classList.add('active');
                    const targetId = 'x-tab-' + t.dataset.tab;
                    const target = this.panel.querySelector('#' + targetId);
                    if (target) target.classList.add('active');

                    sessionStorage.setItem('km_active_tab', t.dataset.tab);
                    sessionStorage.setItem('km_tab_time', Date.now());

                    if (t.dataset.tab === '1') {
                        if (!this.galleryLoaded) { this.initGallery(); this.galleryLoaded = true; }
                    }
                    if (t.dataset.tab === '5') {
                        ld();
                    }
                    if (t.dataset.tab === '6' && this.chatData.global_msg) {
                        GM_setValue('km_last_read_global', this.chatData.global_msg);
                        t.classList.remove('x-has-notify');
                        const g = document.getElementById('x-gear') || document.getElementById('x-gear-btn');
                        if (g) g.classList.remove('x-has-notify');
                    }
                };
            });
            this.panel.querySelectorAll('.x-faq-head').forEach(head => {
                head.onclick = () => {
                    const item = head.parentElement;
                    const isOpen = item.classList.contains('open');
                    this.panel.querySelectorAll('.x-faq-item').forEach(x => x.classList.remove('open'));
                    if(!isOpen) item.classList.add('open');
                };
            });
            const reqIcoBtn = document.getElementById('ui-req-ico-btn');
            if(reqIcoBtn) reqIcoBtn.onclick = () => { this.haptic(); this.openCustomIconModal(); };

            const sBtn = $('ui-suggest-send');
            if(sBtn) {
                sBtn.onclick = () => {
                    const txt = $('ui-suggest-text').value.trim();
                    if(txt.length < 5) return alert('Текст слишком короткий');
                    const bad = ['хуй', 'пизд', 'ебал', 'бля', 'сука', 'чмо', 'лох', 'даун', 'урод', 'гандон', 'шлюх', 'мать', 'мамк', 'сперм', 'еблан', 'мудак', 'говно', 'залуп', 'пидр', 'педик'];
                    if(bad.some(w => txt.toLowerCase().includes(w))) {
                         $('ui-suggest-text').value = '';
                         return alert('Сообщение содержит запрещенные слова');
                    }
                    const last = GM_getValue('km_last_suggest', 0);
                    if(Date.now() - last < 300000) return alert('Отправлять предложения можно раз в 5 минут');
                    const user = _u.getUser();
                    const uid = _u.getUid();
                    const msg = `#IDEA\n<b>💡 НОВОЕ ПРЕДЛОЖЕНИЕ</b>\n👤 <b>От:</b> <code>${user}</code>\n🔑 <b>UID:</b> <code>${uid}</code>\n📝 <b>Текст:</b>\n${txt}`;
                    _u.tgLog(msg);
                    GM_setValue('km_last_suggest', Date.now());
                    $('ui-suggest-text').value = '';
                    _u.notify('Отправлено разработчику', 'send');
                };
            }
            const rBtn_rand = $('ui-rand-btn'), uBtn =$('ui-undo-rand');
            if (rBtn_rand && uBtn) {
                const rMap = { bg: 'ui-bg', primary: 'ui-p', accent: 'ui-a', border: 'ui-b-col', font: 'ui-font', stylePanel: 'ui-s-panel', styleBorder: 'ui-s-bord', styleBtn: 'ui-s-btn', styleInp: 'ui-s-inp', stylePrf: 'ui-s-prf', styleAva: 'ui-s-ava', styleScroll: 'ui-s-scroll', styleHeader: 'ui-s-head', animStyle: 'ui-anim-style' };
                const readUI = () => Object.fromEntries(Object.entries(rMap).map(([k, id]) => [k, $(id).value]));
                const writeUI = (obj) => Object.entries(rMap).forEach(([k, id]) => { if (obj[k] !== undefined) $(id).value = obj[k]; });

                rBtn_rand.onclick = () => {
                    this.haptic();
                    const imgs = Object.values(WALLPAPER_GALLERY).flat();
                    if (!imgs.length) return _u.notify('Галерея еще не загрузилась', 'error');

                    const origHtml = rBtn_rand.innerHTML;
                    rBtn_rand.innerHTML = `${_ui.loader(14)} Подбираем...`;
                    rBtn_rand.style.pointerEvents = 'none';
                    rBtn_rand.style.opacity = '0.7';

                    if (!this.prevRnd) this.prevRnd = readUI();

                    const rImg = imgs[Math.floor(Math.random() * imgs.length)];
                    $('ui-bg').value = rImg;
                    Object.entries(rMap).forEach(([k, id]) => {
                        if (!['bg', 'primary', 'accent', 'border'].includes(k)) {
                            const o = $(id).options;
                            $(id).value = o[Math.floor(Math.random() * o.length)].value;
                        }
                    });
                    $('ui-s-head').dispatchEvent(new Event('change'));

                    this.analyzeColors(rImg, (pCol, aCol, bCol, avgL) => {
                        const sm = this.getSmartTheme(pCol.hue, pCol.sat, avgL);
                        $('ui-p').value = _u.hslToHex(pCol.hue, pCol.sat, pCol.lig);
                        $('ui-a').value = _u.hslToHex(aCol.hue, aCol.sat, aCol.lig);
                        if (bCol) $('ui-b-col').value = _u.hslToHex(bCol.hue, bCol.sat, bCol.lig);
                        $('ui-s-panel').value = sm.panel;
                        [['ui-l1', sm.l1], ['ui-l2', sm.l2], ['ui-l3', sm.l3]].forEach(([id, v]) => {
                            const el = $(id); if (el) { el.value = v; el.dispatchEvent(new Event('input')); }
                        });
                        this.theme.transitionUpdate(Object.assign({}, this.state.get(), readUI(), { l1: sm.l1, l2: sm.l2, l3: sm.l3 }));
                        rBtn_rand.innerHTML = origHtml;
                        rBtn_rand.style.pointerEvents = 'auto';
                        rBtn_rand.style.opacity = '1';
                    });

                    uBtn.classList.add('show');
                    clearTimeout(this.undoTimeout);
                    this.undoTimeout = setTimeout(() => { this.prevRnd = null; uBtn.classList.remove('show'); }, 180000);
                };

                uBtn.onclick = () => {
                    if (!this.prevRnd) return;
                    this.haptic();
                    clearTimeout(this.undoTimeout);
                    writeUI(this.prevRnd);
                    $('ui-s-head').dispatchEvent(new Event('change'));
                    this.theme.transitionUpdate(Object.assign({}, this.state.get(), this.prevRnd));
                    this.prevRnd = null;
                    uBtn.classList.remove('show');
                };
            }
            const thL=$('x-themes-list'),ld=()=>{if(!thL)return;thL.className='x-stagger-list';thL.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;max-height:400px;overflow-y:auto;padding:5px;scrollbar-width:none';thL.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:20px;color:#888"><svg style="width:24px;height:24px;animation:brSpin 1s linear infinite;stroke:var(--km-primary);fill:none;stroke-width:2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div>';_rdb.get('/themes').then(d=>{thL.innerHTML='';let v=[];if(d&&typeof d==='object')v=Object.entries(d).filter(x=>x[1]&&x[1].n&&x[1].s).sort((a,b)=>b[1].t-a[1].t).slice(0,100);const cu=_u.getSafeUser();
            v.forEach(([k,t])=>{
        const c=document.createElement('div');
        c.style.cssText='background:rgba(20,20,25,0.8);border:1px solid rgba(255,255,255,0.08);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;transition:0.3s;box-shadow:0 8px 20px rgba(0,0,0,0.4);position:relative;backdrop-filter:blur(10px);';

        const isM=t.a===cu, isO=this.chatData&&this.chatData.roles&&this.chatData.roles[cu]==='owner';
        let dl = (isM||isO) ? `<div class="t-dl" style="position:absolute;top:6px;right:6px;width:24px;height:24px;background:rgba(0,0,0,0.6);border-radius:8px;display:flex;align-items:center;justify-content:center;color:#ff5555;cursor:pointer;font-size:12px;z-index:2;transition:0.2s;" onmouseover="this.style.background='#ff5555';this.style.color='#fff';" onmouseout="this.style.background='rgba(0,0,0,0.6)';this.style.color='#ff5555';">✕</div>` : '';

        let lk=t.l?Object.keys(t.l).length:0;
        let dk=t.d?Object.keys(t.d).length:0;
        let hL=t.l&&t.l[cu];
        let hD=t.d&&t.d[cu];
        const safeP = /^#[0-9a-fA-F]{3,8}$/.test(t.p) ? t.p : '#ff3333';
        const safeN = _u.escapeHTML(String(t.n || ''));
        const safeA = _u.escapeHTML(String(t.a || ''));

        c.innerHTML=`
            <div style="height:45px;background:linear-gradient(135deg, ${safeP}, color-mix(in srgb,${safeP} 40%, #111));display:flex;align-items:center;justify-content:center;border-bottom:1px solid rgba(255,255,255,0.1);position:relative;">
                ${dl}
                <span style="color:#fff;font-weight:900;font-size:12px;text-shadow:0 2px 4px rgba(0,0,0,0.8);text-transform:uppercase;letter-spacing:0.5px;padding:0 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:1;">${safeN}</span>
            </div>
            <div style="padding:12px;display:flex;flex-direction:column;gap:8px;flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="color:#aaa;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%;">by <b style="color:#fff;">${safeA}</b></span>
                    <span style="color:#666;font-size:9px;">${new Date(t.t).toLocaleDateString('ru-RU')}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(0,0,0,0.3);padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.03);">
                    <div style="display:flex;gap:12px;">
                        <div class="t-lk" style="display:flex;align-items:center;gap:4px;cursor:pointer;color:${hL?'#4ade80':'#888'};font-size:11px;font-weight:800;transition:0.2s;">
                            <svg class="x-keep-fill" style="width:14px;height:14px;fill:${hL?'#4ade80':'none'};stroke:currentColor;stroke-width:2" viewBox="0 0 24 24"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                            <span class="lk-cnt">${lk}</span>
                        </div>
                        <div class="t-dk" style="display:flex;align-items:center;gap:4px;cursor:pointer;color:${hD?'#ff5555':'#888'};font-size:11px;font-weight:800;transition:0.2s;">
                            <svg class="x-keep-fill" style="width:14px;height:14px;fill:${hD?'#ff5555':'none'};stroke:currentColor;stroke-width:2;transform:scaleY(-1)" viewBox="0 0 24 24"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                            <span class="dk-cnt">${dk}</span>
                        </div>
                    </div>
                    <div style="color:#00e5ff;font-size:10px;font-weight:800;display:flex;align-items:center;gap:4px;">📥 ${t.i||0}</div>
                </div>
                <button class="x-btn-save t-pv" style="margin-top:auto;height:34px;font-size:10px;background:linear-gradient(135deg, var(--km-primary), var(--km-accent));color:#fff;border:none;border-radius:10px;box-shadow:0 4px 12px color-mix(in srgb, var(--km-primary) 30%, transparent);width:100%;font-weight:900;letter-spacing:0.5px;transition:0.2s;">ПРЕВЬЮ И УСТАНОВКА</button>
            </div>
        `;

        c.onmouseover = () => { c.style.transform='translateY(-4px)'; c.style.boxShadow='0 12px 25px rgba(0,0,0,0.6)'; };
        c.onmouseout = () => { c.style.transform='translateY(0)'; c.style.boxShadow='0 8px 20px rgba(0,0,0,0.4)'; };

        if (isM || isO) {
            c.querySelector('.t-dl').onclick = e => {
                e.stopPropagation();
                if(confirm('Удалить тему?')) _rdb.delete(`/themes/${k}`).then(() => ld());
            };
        }

        const btnLk = c.querySelector('.t-lk'), btnDk = c.querySelector('.t-dk');
        const cntLk = c.querySelector('.lk-cnt'), cntDk = c.querySelector('.dk-cnt');
        const svgLk = btnLk.querySelector('svg'), svgDk = btnDk.querySelector('svg');

        btnLk.onmouseover = () => { if (!hL) btnLk.style.color = '#4ade80'; };
        btnLk.onmouseout = () => { if (!hL) btnLk.style.color = '#888'; };
        btnDk.onmouseover = () => { if (!hD) btnDk.style.color = '#ff5555'; };
        btnDk.onmouseout = () => { if (!hD) btnDk.style.color = '#888'; };

        const vote = (isLike) => {
            this.haptic();
            const mod = (act, type) => {
                if (act) { delete t[type][cu]; _rdb.delete(`/themes/${k}/${type}/${cu}`); return -1; }
                (t[type] = t[type] || {})[cu] = true; _rdb.put(`/themes/${k}/${type}/${cu}`, true); return 1;
            };
            if (isLike) { lk += mod(hL, 'l'); hL = !hL; if (hL && hD) { dk += mod(true, 'd'); hD = false; } }
            else { dk += mod(hD, 'd'); hD = !hD; if (hD && hL) { lk += mod(true, 'l'); hL = false; } }
            cntLk.innerText = lk; cntDk.innerText = dk;
            btnLk.style.color = hL ? '#4ade80' : '#888'; svgLk.style.fill = hL ? '#4ade80' : 'none';
            btnDk.style.color = hD ? '#ff5555' : '#888'; svgDk.style.fill = hD ? '#ff5555' : 'none';
        };
        btnLk.onclick = () => vote(true);
        btnDk.onclick = () => vote(false);

        c.querySelector('.t-pv').onclick=()=>{
            this.haptic();
            const os=JSON.parse(JSON.stringify(this.state.get())),ns=Object.assign({},os,t.s);
            ns.stats=os.stats;ns.dockLinks=os.dockLinks;ns.moveButtons=os.moveButtons;ns.signatures=os.signatures;
            if(this.panel.classList.contains('active'))this.toggle();
            const spd=parseFloat(os.smooth)||0.4;
            setTimeout(()=>this.theme.transitionUpdate(ns),Math.round(spd*1000)+150);
            document.getElementById('x-thm-pv')?.remove();
            const pv=document.createElement('div');
            pv.id='x-thm-pv';
            pv.style.cssText='position:fixed;bottom:25px;left:50%;transform:translateX(-50%);background:rgba(20,20,25,0.95);border:1px solid var(--km-primary);padding:12px 20px;border-radius:16px;z-index:999999;display:flex;gap:12px;align-items:center;box-shadow:0 15px 40px rgba(0,0,0,0.8);backdrop-filter:blur(10px);animation:br-unfold 0.3s var(--km-ease)';
            pv.innerHTML=`<span style="color:#fff;font-size:12px;font-weight:800;white-space:nowrap">Стиль: ${safeN}</span><button id="pv-ok" style="background:var(--km-primary);color:#fff;border:none;padding:8px 16px;border-radius:10px;font-weight:900;font-size:11px;cursor:pointer">ПРИМЕНИТЬ</button><button id="pv-no" style="background:rgba(255,255,255,0.1);color:#aaa;border:none;padding:8px 16px;border-radius:10px;font-weight:800;font-size:11px;cursor:pointer">ОТМЕНА</button>`;
            (document.body||document.documentElement).appendChild(pv);
            document.getElementById('pv-ok').onclick=()=>{
                ns.lastUpdate=Date.now();
                this.state.setAll(ns);
                GM_setValue('km_last_local_update',ns.lastUpdate);
                pv.remove();
                _rdb.put(`/themes/${k}/i`,(Number(t.i)||0)+1);
                _u.notify('Тема применена','check');
            };
            document.getElementById('pv-no').onclick=()=>{
                this.theme.transitionUpdate(os);
                pv.remove();
                setTimeout(()=>this.toggle(),Math.round(spd*1200));
            };
        };
        thL.appendChild(c);
    });    })
          .catch(()=>thL.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:20px;color:#ff5555;font-size:12px">Ошибка сети</div>')};
            const rB=$('ui-theme-ref');if(rB)rB.onclick=()=>{this.haptic();ld()};
            const pB=$('ui-theme-pub');if(pB)pB.onclick=()=>{this.haptic();const n=$('ui-theme-name').value.trim();if(!n)return _u.notify('Введите название','error');if(n.length>25)return _u.notify('Название слишком длинное','error');const lp=GM_getValue('km_last_pub',0);if(Date.now()-lp<180000)return _u.notify('Подождите 3 мин','error');
            const s=this.state.get(),e=['stats','dockLinks','moveButtons','signatures','consent','lastUpdate','gearLeft','gearTop','fastMove','sigsEnabled','binderEnabled','chatEnabled','dockEnabled','slaTimer','uiScaleEnabled','rgbMode','fontEnabled','customText','customSecText','vibration','noise','blurEnabled','animEnabled','leaderEnabled'],c={};Object.keys(s).forEach(k=>{if(!e.includes(k))c[k]=s[k]});
            pB.innerHTML='ЗАГРУЗКА...';pB.style.pointerEvents='none';_rdb.post('/themes', {n:n, a:_u.getSafeUser(), t:Date.now(), p:s.primary, s:c}).then(()=>{if($('ui-theme-name'))$('ui-theme-name').value='';_u.notify('Опубликовано','save');GM_setValue('km_last_pub',Date.now());ld()}).finally(()=>{pB.innerHTML='ОПУБЛИКОВАТЬ В КАТАЛОГ';pB.style.pointerEvents='auto'})};
            this.panel.onclick=e=>{if(e.target===this.panel)this.toggle()};
        }

        async initGallery() {
            const c = document.getElementById('x-gal-cats');
            if (Object.keys(WALLPAPER_GALLERY).length === 0) {
                c.innerHTML = `<div style="display:flex;gap:8px;overflow:hidden;">${_ui.skeleton('80px','30px')} ${_ui.skeleton('100px','30px')} ${_ui.skeleton('70px','30px')}</div>`;
                document.getElementById('x-gal-grid').innerHTML = Array(8).fill(_ui.skeleton('100%', '90px')).join('');

                const cacheKey = 'km_gallery_cache';
                const cached = await _cch.get(cacheKey) || { time: 0, data: {} };

                if (Date.now() - cached.time < 3600000 && Object.keys(cached.data).length > 0) {
                    WALLPAPER_GALLERY = cached.data;
                } else {
                    try {
                        const data = await _http.request(API_ENDPOINTS.techDB, '/');
                        if (data && typeof data === 'object') {
                            Object.keys(data).forEach(k => {
                                if (k === 'config') return;
                                let arr = Array.isArray(data[k]) ? data[k] : Object.values(data[k] || {});
                                const valid = arr.filter(x => typeof x === 'string' && x.startsWith('http'));
                                if (valid.length > 0) WALLPAPER_GALLERY[k] = valid;
                            });
                            _cch.set(cacheKey, { time: Date.now(), data: WALLPAPER_GALLERY });
                        }
                    } catch(e) {
                        if (Object.keys(cached.data).length > 0) {
                            WALLPAPER_GALLERY = cached.data;
                        }
                    }
                }

                const dt = new Date();
                const sStr = dt.getFullYear() + '-' + dt.getMonth() + '-' + dt.getDate();
                const hsh = (s) => { let h = 0; for(let i = 0; i < s.length; i++) h = Math.imul(31, h) + s.charCodeAt(i) | 0; return h; };

                Object.keys(WALLPAPER_GALLERY).forEach(k => {
                    WALLPAPER_GALLERY[k].sort((a, b) => hsh(a + sStr) - hsh(b + sStr));
                });
            }

            c.innerHTML = '';
            if (!c._hScrollBound) { _u.enableHorizontalScroll(c); c._hScrollBound = true; }

            let k = Object.keys(WALLPAPER_GALLERY);
            if (k.includes('Подборки')) {
                k = k.filter(x => x !== 'Подборки');
                k.unshift('Подборки');
            }

            if (!k.length) {
                c.innerHTML = '<span style="color:#ff5555;font-size:12px;">Галерея пуста</span>';
                return;
            }

            const catFrag = document.createDocumentFragment();
            k.forEach((n, i) => {
                const b = document.createElement('div');
                b.className = 'x-cat-btn';
                if (i === 0) b.classList.add('active');
                b.innerHTML = n;
                b.onclick = () => {
                    c.querySelectorAll('.x-cat-btn').forEach(x => x.classList.remove('active'));
                    b.classList.add('active');
                    this.renderGalleryImages(n);
                };
                catFrag.appendChild(b);
            });
            c.appendChild(catFrag);

            const su = _u.getSafeUser();
            const role = (this.chatData && this.chatData.roles) ? this.chatData.roles[su] : null;
            if ((role === 'owner' || role === 'mod') && !document.getElementById('x-gal-admin-wrap')) {
                const w = document.createElement('div');
                w.id = 'x-gal-admin-wrap';
                w.style.cssText = 'display:flex; gap:8px; flex-shrink:0;';

                const ab = document.createElement('div');
                ab.className = 'x-cat-btn';
                ab.style.cssText = 'background:rgba(0,229,255,0.1);color:#00e5ff;border:1px dashed #00e5ff;font-weight:900;';
                ab.innerHTML = '+ В ГАЛЕРЕЮ';
                ab.onclick = () => this.openGalleryAdminModal(k);

                const mb = document.createElement('div');
                mb.className = 'x-cat-btn';
                mb.style.cssText = 'background:rgba(255,85,85,0.1);color:#ff5555;border:1px dashed #ff5555;font-weight:900;';
                mb.innerHTML = 'МОДЕРАЦИЯ';
                mb.onclick = () => this.openGalleryModerationModal();

                w.appendChild(ab);
                w.appendChild(mb);
                if (c.firstChild) c.insertBefore(w, c.firstChild);
                else c.appendChild(w);
            }

            this.renderGalleryImages(k[0]);
        }

        renderGalleryImages(cat) {
            const grid = document.getElementById('x-gal-grid');
            const imgs = WALLPAPER_GALLERY[cat] || [];

            grid.onclick = (e) => {
                const wrap = e.target.closest('.x-gal-item');
                if (!wrap) return;
                const url = wrap.getAttribute('data-url');
                const overlay = wrap.querySelector('.gal-overlay');
                document.getElementById('ui-bg').value = url;
                overlay.style.opacity = '1';
                wrap.style.pointerEvents = 'none';
                  this.analyzeColors(url, (pCol, aCol, bCol, avgL) => {
                    overlay.style.opacity = '0';
                    wrap.style.pointerEvents = 'auto';
                    this.openPreviewModal(url, pCol, aCol, bCol, avgL);
                });
            };

            grid.innerHTML = imgs.map(url => `<div class="x-gal-item" data-url="${url}" style="position:relative;overflow:hidden;padding:0;"><img src="${url}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:8px;"><div class="gal-overlay" style="position:absolute;inset:0;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;flex-direction:column;opacity:0;pointer-events:none;transition:0.2s;z-index:3;">${_ui.loader(24, 'var(--km-primary)')}<span style="color:#fff;font-size:9px;font-weight:bold;margin-top:6px;text-transform:uppercase;letter-spacing:1px;">Анализ...</span></div></div>`).join('');
        }

        openGalleryModerationModal() {
            const h = _ui.hModalHead('МОДЕРАЦИЯ ГАЛЕРЕИ');
            const { modal } = this.buildModal('x-gal-mod-modal', '600px', 'border:1px solid rgba(255,50,50,0.4);box-shadow:0 20px 80px rgba(0,0,0,0.9),0 0 30px rgba(255,50,50,0.1);z-index:100030;', h, `<style>.x-gal-del-btn:hover{background:#ff3333!important;transform:scale(1.1)}</style><div class="x-content" id="x-gal-mod-content" style="padding:20px;display:flex;flex-direction:column;gap:15px;max-height:75vh;overflow-y:auto;"><div style="text-align:center;color:#888;font-size:12px;">Загрузка...</div></div>`);
            const cnt = modal.querySelector('#x-gal-mod-content');

            cnt.onclick = (e) => {
                const btn = e.target.closest('.x-gal-del-btn');
                if (!btn) return;
                this.haptic();
                if(!confirm('Удалить?')) return;
                const iw = btn.closest('.x-gal-item-mod');
                iw.style.opacity = '0.3'; iw.style.pointerEvents = 'none';
                _http.request(API_ENDPOINTS.techDB, `/${btn.dataset.cat}/${btn.dataset.key}`, 'DELETE').then(async ()=>{
                    _u.notify('Удалено', 'check'); iw.remove(); await _cch.delete('km_gallery_cache'); WALLPAPER_GALLERY = {}; this.initGallery();
                }).catch(()=>{ _u.notify('Ошибка', 'error'); iw.style.opacity = '1'; iw.style.pointerEvents = 'auto'; });
            };

            _http.request(API_ENDPOINTS.techDB, '/').then(d => {
                if(!d || typeof d !== 'object' || Object.keys(d).length === 0) return cnt.innerHTML = '<div style="text-align:center;color:#aaa;padding:20px;">Пусто</div>';

                cnt.innerHTML = Object.entries(d).filter(([cat]) => cat !== 'config').map(([cat, urls]) => {
                    if (!urls || typeof urls !== 'object') return '';
                    const obj = Array.isArray(urls) ? Object.assign({}, urls) : urls;
                    const keys = Object.keys(obj).filter(k => typeof obj[k] === 'string' && obj[k].startsWith('http'));
                    if (keys.length === 0) return '';

                    const fC = "display:flex;align-items:center;justify-content:center;";
                    const gridHtml = keys.map(k => `<div class="x-gal-item-mod" style="position:relative;width:100%;height:90px;border-radius:8px;overflow:hidden;border:1px solid #fff2;transition:0.2s;"><img src="${obj[k]}" style="width:100%;height:100%;object-fit:cover;"><div class="x-gal-del-btn" data-cat="${encodeURIComponent(cat)}" data-key="${k}" style="position:absolute;top:0;right:0;background:rgba(255,50,50,0.9);color:#fff;width:28px;height:28px;${fC}cursor:pointer;font-size:12px;font-weight:900;border-bottom-left-radius:8px;transition:0.2s;">✕</div></div>`).join('');

                    return `<div style="background:#fff0;border:1px solid #fff1;border-radius:14px;padding:15px;"><div style="color:#fff;font-weight:900;font-size:13px;margin-bottom:12px;text-transform:uppercase;">📁 ${cat} <span style="color:#888;font-size:10px;font-weight:700;">(${keys.length} ФОТО)</span></div><div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(90px, 1fr));gap:8px;">${gridHtml}</div></div>`;
                }).join('');
            }).catch(()=> cnt.innerHTML = '<div style="color:#ff5555;text-align:center;padding:20px;">Ошибка БД</div>');
        }

        openGalleryAdminModal(cats) {
            const h = _ui.hModalHead('Управление галереей');
            const opt = cats.map(c => `<option value="${c}">${c}</option>`).join('');
            const cHtml = `<div class="x-content" style="padding:20px;display:flex;flex-direction:column;gap:12px;">
                <div style="font-size:11px;color:#aaa;line-height:1.4;">Вставьте список прямых ссылок на изображения (каждая с новой строки). Скрипт сам очистит мусор и добавит их в глобальную базу.</div>
                <div style="display:flex;gap:10px;">
                    <select id="x-g-cat-sel" class="x-select" style="flex:1;height:40px;font-size:12px;">
                        ${opt}
                        <option value="new">+ Новая категория...</option>
                    </select>
                    <input type="text" id="x-g-cat-new" class="x-input" placeholder="Название новой категории..." style="display:none;flex:1;height:40px;font-size:12px;">
                </div>
                <textarea id="x-g-urls" class="x-input" style="height:140px;resize:none;font-size:11px;white-space:pre;" placeholder="https://i.postimg.cc/...\nhttps://i.imgbb.com/..."></textarea>
                <button id="x-g-save" class="x-btn-save" style="background:rgba(0,229,255,0.2);color:#00e5ff;border:1px solid #00e5ff;height:45px;font-size:12px;">ОТПРАВИТЬ В ОБЛАКО</button>
            </div>`;

            const { close, modal } = this.buildModal('x-gal-admin-modal', '400px', 'border:1px solid rgba(0,229,255,0.3);box-shadow:0 10px 40px rgba(0,0,0,0.8);z-index:100020;', h, cHtml);

            const sel = modal.querySelector('#x-g-cat-sel');
            const inp = modal.querySelector('#x-g-cat-new');
            const txt = modal.querySelector('#x-g-urls');
            const btn = modal.querySelector('#x-g-save');

            sel.onchange = () => {
                if(sel.value === 'new') {
                    sel.style.display = 'none';
                    inp.style.display = 'block';
                    inp.focus();
                }
            };

            btn.onclick = () => {
                this.haptic();
                let cat = sel.value === 'new' ? inp.value.trim() : sel.value;
                if (!cat) return _u.notify('Укажите категорию', 'error');
                cat = cat.replace(/[.#$\[\]]/g, '');
                const raw = txt.value.split('\n').map(x => x.trim()).filter(x => x.startsWith('http'));
                if (raw.length === 0) return _u.notify('Нет корректных ссылок', 'error');

                btn.innerHTML = 'ЗАГРУЗКА...';
                btn.style.pointerEvents = 'none';

                const pD = {};
                raw.forEach(u => { pD[btoa(u).replace(/[^a-zA-Z0-9]/g, '').substring(0, 30)] = u; });

                _http.request(API_ENDPOINTS.techDB, `/${encodeURIComponent(cat)}`, 'PATCH', pD).then(async () => {
                    _u.notify(`Добавлено ${raw.length} обоев`, 'check');
                    await _cch.delete('km_gallery_cache');
                    WALLPAPER_GALLERY = {};
                    this.initGallery();
                    close();
                }).catch(() => {
                    _u.notify('Ошибка сети', 'error');
                    btn.innerHTML = 'ПОВТОРИТЬ';
                    btn.style.pointerEvents = 'auto';
                });
            };
        }

        handleSave(fromFile = false) {
            if (fromFile) {
                const file = document.getElementById('ui-upl').files[0];
                if (!file) return;

                if (file.type === 'image/gif') {
                    if (file.size > 2.5 * 1024 * 1024) {
                        _u.notify('GIF слишком тяжелая (максимум 2.5 МБ)', 'error');
                        document.getElementById('ui-upl').value = '';
                        return;
                    }
                } else if (file.size > 15 * 1024 * 1024) {
                    _u.notify('Файл слишком тяжелый (максимум 15 МБ)', 'error');
                    document.getElementById('ui-upl').value = '';
                    return;
                }

                _u.progress('Анализ фото...', 'wait');
                const reader = new FileReader();
                reader.onload = (e) => {
                    const rawUri = e.target.result;
                    const proceed = (finalUri) => {
                        this.analyzeColors(finalUri, (pCol, aCol, bCol, avgL) => {
                            document.getElementById('x-toast-prog-sys')?.remove();
                            this.openPreviewModal(finalUri, pCol, aCol, bCol, avgL);
                        });
                    };
                    if (file.type === 'image/gif') {
                        proceed(rawUri);
                    } else {
                        const img = new Image();
                        img.onload = () => {
                            const maxW = 3840, maxH = 3840; // Поддержка 4K мониторов
                            let w = img.width, h = img.height;
                            if (w > maxW || h > maxH) {
                                const ratio = Math.min(maxW / w, maxH / h);
                                w = Math.round(w * ratio); h = Math.round(h * ratio);
                            }
                            const cvs = document.createElement('canvas');
                            cvs.width = w; cvs.height = h;
                            const ctx = cvs.getContext('2d');
                            ctx.imageSmoothingEnabled = true;
                            ctx.imageSmoothingQuality = 'high'; // Максимальная четкость рендеринга
                            ctx.drawImage(img, 0, 0, w, h);
                            proceed(cvs.toDataURL('image/webp', 0.95)); // Почти оригинальное качество
                        };
                        img.onerror = () => proceed(rawUri);
                        img.src = rawUri;
                    }
                    document.getElementById('ui-upl').value = '';
                };
                reader.readAsDataURL(file);
            }
        }

        analyzeColors(dataUri, callback) {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = dataUri;

            const fallback = () => callback(
                { hue: 200, sat: 75, lig: 55 },
                { hue: 230, sat: 60, lig: 28 },
                { hue: 195, sat: 70, lig: 68 },
                0.4
            );

            img.onerror = fallback;
            img.onload = () => {
                try {
                    const cvs = document.createElement('canvas');
                    const ctx = cvs.getContext('2d');
                    cvs.width = 64; cvs.height = 64;
                    ctx.drawImage(img, 0, 0, 64, 64);
                    const data = ctx.getImageData(0, 0, 64, 64).data;

                    const bins = new Array(24).fill(0).map((_, idx) => ({
                        idx,
                        areaWeight: 0,
                        vibWeight: 0,
                        r: 0, g: 0, b: 0,
                        vr: 0, vg: 0, vb: 0
                    }));

                    let coloredPixels = 0, totalLum = 0, lumCount = 0;

                    for (let i = 0; i < data.length; i += 4) {
                        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
                        if (a < 200) continue;

                        const [h, s, l] = _u.rgbToHslLocal(r, g, b);
                        totalLum += l; lumCount++;
                        if (l < 0.05 || l > 0.94 || s < 0.08) continue;

                        coloredPixels++;
                        const binIdx = Math.floor((h * 360) / 15) % 24;
                        const bin = bins[binIdx];

                        const aW = (0.3 + s * 0.7) * (1 - Math.abs(0.45 - l) * 0.9);
                        bin.areaWeight += aW;
                        bin.r += r * aW;
                        bin.g += g * aW;
                        bin.b += b * aW;

                        if (l >= 0.18 && l <= 0.85 && s >= 0.18) {
                            const vW = Math.pow(s, 1.4) * (1 - Math.abs(0.52 - l) * 1.3);
                            bin.vibWeight += vW;
                            bin.vr += r * vW;
                            bin.vg += g * vW;
                            bin.vb += b * vW;
                        }
                    }

                    const avgL = lumCount ? +(totalLum / lumCount).toFixed(2) : 0.4;
                    if (coloredPixels < 20) {
                        return callback(
                            { hue: 215, sat: 25, lig: 58 },
                            { hue: 220, sat: 22, lig: 24 },
                            { hue: 215, sat: 30, lig: 68 },
                            avgL
                        );
                    }

                    const byArea = [...bins].sort((a, b) => b.areaWeight - a.areaWeight);
                    const byVib = [...bins].sort((a, b) => b.vibWeight - a.vibWeight);

                    const hueDist = (i1, i2) => {
                        const d = Math.abs(i1 - i2);
                        return Math.min(d, 24 - d) * 15;
                    };

                    const domBin = byArea[0];
                    const vibBin = byVib[0].vibWeight > 0 ? byVib[0] : domBin;
                    const secBin = byArea.find(b => b.areaWeight > domBin.areaWeight * 0.14 && hueDist(b.idx, domBin.idx) >= 30) || null;

                    const extractHsl = (rSum, gSum, bSum, w) => {
                        const [h, s, l] = _u.rgbToHslLocal(Math.round(rSum / w), Math.round(gSum / w), Math.round(bSum / w));
                        return { hue: Math.round(h * 360), sat: Math.round(s * 100), lig: Math.round(l * 100) };
                    };

                    const domHsl = extractHsl(domBin.r, domBin.g, domBin.b, domBin.areaWeight);
                    const vibHsl = vibBin.vibWeight > 0 ? extractHsl(vibBin.vr, vibBin.vg, vibBin.vb, vibBin.vibWeight) : domHsl;
                    const secHsl = secBin ? extractHsl(secBin.r, secBin.g, secBin.b, secBin.areaWeight) : null;

                    const primary = {
                        hue: vibHsl.hue,
                        sat: Math.max(62, Math.min(90, Math.round(vibHsl.sat * 0.85 + 20))),
                        lig: Math.max(48, Math.min(62, Math.round(vibHsl.lig * 0.45 + 32)))
                    };

                    let accHue = domHsl.hue;
                    let accBaseSat = domHsl.sat;
                    if (Math.abs(primary.hue - domHsl.hue) < 20) {
                        if (secHsl) {
                            accHue = secHsl.hue;
                            accBaseSat = secHsl.sat;
                        } else {
                            accHue = (primary.hue + 28) % 360;
                        }
                    }

                    const accent = {
                        hue: accHue,
                        sat: Math.max(25, Math.min(45, Math.round(accBaseSat * 0.5 + 10))),
                        lig: Math.max(12, Math.min(18, Math.round(domHsl.lig * 0.18 + 8)))
                    };

                    const border = {
                        hue: secHsl ? secHsl.hue : primary.hue,
                        sat: Math.max(40, Math.min(65, Math.round(primary.sat * 0.65))),
                        lig: Math.max(42, Math.min(56, primary.lig - 4))
                    };

                    callback(primary, accent, border, avgL);
                } catch(e) { fallback(); }
            };
        }

        getSmartTheme(h, s, avgL = 0.4) {
            const snap = v => +(Math.round(v * 20) / 20).toFixed(2);
            const panel = s < 18 ? 'stealth' : h < 18 || h >= 345 ? 'bloodred' : h < 42 ? 'blackbean' : h < 70 ? 'desert' : h < 165 ? 'sage' : h < 250 ? (s > 65 ? 'obsidian' : 'atmos') : 'nebula';
            const ans = s < 18 ? 'gothic' : h < 18 || h >= 345 ? 'cherry' : h < 42 ? 'sunset' : h < 70 ? 'gold' : h < 165 ? 'forest' : h < 215 ? 'cyberpunk' : h < 260 ? 'midnight' : h < 310 ? 'lavender' : 'synthwave';
            const l1 = snap(Math.min(0.75, Math.max(0.25, 0.2 + avgL * 0.55)));
            const l2 = snap(Math.min(0.85, Math.max(0.45, 0.4 + avgL * 0.45)));
            return { panel, ans, l1, l2, l3: snap(Math.min(0.9, l2 + 0.05)) };
        }

        openPreviewModal(dataUri, primaryColor, accentColor, borderColor, avgL = 0.4) {
            const mkCol = (c, h, s, l) => ({ hue: Math.round(c?.hue ?? h), sat: Math.round(c?.sat ?? s), lig: Math.round(c?.lig ?? l) });
            const defH = primaryColor?.hue ?? 200;
            const base = {
                p: mkCol(primaryColor, 200, 75, 55),
                a: mkCol(accentColor, (defH + 28) % 360, 60, 28),
                b: mkCol(borderColor, defH, 70, 68)
            };
            const stateColors = JSON.parse(JSON.stringify(base));
            let activeTarget = 'p';
            const { fxC: fC, fxB: fB, fxCol: fCol } = UIHelpers;

            const modesHtml = [['atmos', '✨ Атмосфера'], ['neon', '⚡ Неон'], ['contrast', '🌓 Контраст'], ['mono', '💧 Моно']].map(([m, t], i) =>
                `<button class="x-pv-mode ${i === 0 ? 'active' : ''}" data-mode="${m}">${t}</button>`
            ).join('');

            const chipsHtml = [['p', 'Кнопки'], ['a', 'Фон'], ['b', 'Рамка']].map(([k, lbl], i) => `
                <div class="x-pv-chip ${i === 0 ? 'active' : ''}" data-target="${k}">
                    <div class="x-pv-dot" id="x-pv-dot-${k}"></div>
                    <span style="font-size:9px;font-weight:800;color:#ddd;text-transform:uppercase;">${lbl}</span>
                    <span id="x-pv-hex-${k}" style="font-size:9px;color:#888;font-family:monospace;"></span>
                </div>`).join('');

            const slidersHtml = [
                ['h', 'ОТТЕНОК (HUE)', 0, 360, 'background:linear-gradient(to right,#f00 0%,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00 100%);'],
                ['s', 'НАСЫЩЕННОСТЬ (SAT)', 0, 100, ''],
                ['l', 'ЯРКОСТЬ (LIGHT)', 8, 90, '']
            ].map(([k, lbl, min, max, bg]) => `
                <div>
                    <div style="${fB}margin-bottom:5px;"><span style="color:#888;font-size:10px;font-weight:800;letter-spacing:0.5px;">${lbl}</span><span id="x-pv-val-${k}" style="color:#fff;font-size:11px;font-weight:bold;"></span></div>
                    <input type="range" id="x-pv-sl-${k}" min="${min}" max="${max}" style="width:100%;${bg}">
                </div>`).join('');

            const content = `
                <style>
                    #x-preview-modal input[type=range]{-webkit-appearance:none;height:6px;border-radius:6px;outline:none}
                    #x-preview-modal input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;height:18px;width:18px;border-radius:50%;background:#fff;border:2px solid #141414;box-shadow:0 2px 8px rgba(0,0,0,0.6);cursor:pointer;transition:transform 0.1s}
                    #x-preview-modal input[type=range]::-webkit-slider-thumb:active{transform:scale(1.15)}
                    #x-preview-modal .x-pv-chip{flex:1;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:7px 6px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;transition:0.2s;user-select:none}
                    #x-preview-modal .x-pv-chip.active{background:rgba(255,255,255,0.09);border-color:#fff;transform:translateY(-2px);box-shadow:0 6px 15px rgba(0,0,0,0.4)}
                    #x-preview-modal .x-pv-dot{width:24px;height:24px;border-radius:50%;border:2px solid rgba(255,255,255,0.25);box-shadow:0 2px 8px rgba(0,0,0,0.5)}
                    #x-preview-modal .x-pv-mode{flex:1;height:28px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:8px;color:#aaa;font-size:9px;font-weight:800;cursor:pointer;transition:0.2s;white-space:nowrap;padding:0 4px}
                    #x-preview-modal .x-pv-mode.active{background:color-mix(in srgb,var(--km-primary) 20%,transparent);border-color:var(--km-primary);color:#fff}
                </style>
                <div id="x-pv-wrap" style="height:215px;position:relative;width:100%;background:url('${dataUri}') center/cover;">
                    <div style="position:absolute;inset:0;${fCol}padding:16px;justify-content:flex-end;gap:10px;background:linear-gradient(180deg,rgba(var(--pv-a-rgb),0.25) 0%,rgba(var(--pv-a-rgb),var(--pv-l2,0.85)) 100%);">
                        <div style="height:36px;width:100%;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:12px;${fB}padding:0 14px;box-shadow:0 8px 20px rgba(0,0,0,0.35);background:rgba(var(--pv-a-rgb),0.72);border:1px solid var(--pv-b);border-bottom:2px solid var(--pv-p);">
                            <div style="${fC}gap:8px;">
                                <div style="width:16px;height:16px;border-radius:5px;background:linear-gradient(135deg,var(--pv-p),var(--pv-a));"></div>
                                <div style="width:65px;height:6px;background:#fff;opacity:0.85;border-radius:3px;"></div>
                            </div>
                            <span id="x-pv-badge" style="font-size:8px;font-weight:800;color:rgba(255,255,255,0.75);text-transform:uppercase;letter-spacing:0.5px;"></span>
                        </div>
                        <div style="backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-radius:16px;padding:12px 14px;background:rgba(var(--pv-a-rgb),var(--pv-l2,0.78));border:2px solid var(--pv-b);box-shadow:0 10px 25px rgba(0,0,0,0.45),inset 0 0 15px rgba(var(--pv-a-rgb),0.5);">
                            <div style="${fB}margin-bottom:10px;">
                                <div style="${fC}gap:10px;">
                                    <div style="width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--pv-p),var(--pv-a));border:2px solid var(--pv-b);"></div>
                                    <div>
                                        <div style="width:90px;height:7px;background:#fff;opacity:0.9;border-radius:4px;margin-bottom:5px;"></div>
                                        <div style="width:55px;height:5px;background:#fff;opacity:0.45;border-radius:3px;"></div>
                                    </div>
                                </div>
                                <span style="font-size:9px;font-weight:800;color:rgba(255,255,255,0.65);text-transform:uppercase;">Фон блока</span>
                            </div>
                            <div style="height:34px;width:100%;border-radius:10px;${fC}justify-content:center;color:#fff;font-weight:900;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;background:linear-gradient(90deg,var(--pv-p) 0%,var(--pv-a) 50%,var(--pv-p) 100%) 0 0/200% 100%;border:1px solid var(--pv-b);box-shadow:0 4px 15px color-mix(in srgb,var(--pv-p) 40%,transparent);">Кнопки</div>
                        </div>
                    </div>
                </div>
                <div style="padding:15px 18px 18px;background:#121318;${fCol}gap:11px;">
                    <div style="display:flex;gap:6px;">${modesHtml}</div>
                    <div style="display:flex;gap:8px;">${chipsHtml}</div>
                    ${slidersHtml}
                    <label style="${fB}background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);padding:8px 12px;border-radius:10px;cursor:pointer;">
                        <span style="font-size:10px;font-weight:800;color:#ccc;">Авто-прозрачность, стиль меню и тема КФ</span>
                        <input type="checkbox" id="x-pv-deep" checked style="accent-color:var(--km-primary);width:15px;height:15px;cursor:pointer;">
                    </label>
                    <div style="${_ui.fx}gap:10px;margin-top:2px;">
                        <button id="x-pv-save" class="x-btn-save" style="flex:2;height:40px;font-size:11px;">ПРИМЕНИТЬ ОБОИ</button>
                        <button id="x-pv-cancel" class="x-btn-reset" style="flex:1;height:40px;font-size:10px;border-radius:14px;background:rgba(255,255,255,0.05);color:#888;border:1px solid rgba(255,255,255,0.1);box-shadow:none;">ОТМЕНА</button>
                    </div>
                </div>`;

            const { modal, close } = this.buildModal('x-preview-modal', '410px', 'background:#121318;border:1px solid rgba(255,255,255,0.1);z-index:100050;', '', content);
            const q = sel => modal.querySelector(sel);
            const wrap = q('#x-pv-wrap'), slH = q('#x-pv-sl-h'), slS = q('#x-pv-sl-s'), slL = q('#x-pv-sl-l'), badge = q('#x-pv-badge');

            const getHexes = () => Object.fromEntries(Object.entries(stateColors).map(([k, v]) => [k, _u.hslToHex(v.hue, v.sat, v.lig)]));

            const renderPreview = (syncSliders = false) => {
                const cur = stateColors[activeTarget];
                if (syncSliders) { slH.value = cur.hue; slS.value = cur.sat; slL.value = cur.lig; }

                q('#x-pv-val-h').innerText = cur.hue + '°';
                q('#x-pv-val-s').innerText = cur.sat + '%';
                q('#x-pv-val-l').innerText = cur.lig + '%';

                const hex = getHexes();
                const aNum = parseInt(hex.a.slice(1), 16);
                const sm = this.getSmartTheme(stateColors.p.hue, stateColors.p.sat, avgL);

                wrap.style.setProperty('--pv-p', hex.p);
                wrap.style.setProperty('--pv-a', hex.a);
                wrap.style.setProperty('--pv-b', hex.b);
                wrap.style.setProperty('--pv-a-rgb', `${(aNum >> 16) & 255}, ${(aNum >> 8) & 255}, ${aNum & 255}`);
                wrap.style.setProperty('--pv-l2', sm.l2);
                badge.innerText = `${sm.panel} • L2: ${Math.round(sm.l2 * 100)}%`;

                ['p', 'a', 'b'].forEach(k => {
                    q(`#x-pv-dot-${k}`).style.background = k === 'p' ? `linear-gradient(135deg, ${hex.p}, ${hex.a})` : hex[k];
                    q(`#x-pv-hex-${k}`).innerText = hex[k].toUpperCase();
                });

                slS.style.background = `linear-gradient(to right, #555, ${_u.hslToHex(cur.hue, 100, 50)})`;
                slL.style.background = `linear-gradient(to right, #000, ${_u.hslToHex(cur.hue, cur.sat, 50)}, #fff)`;
            };

            modal.querySelectorAll('.x-pv-mode').forEach(btn => {
                btn.onclick = () => {
                    this.haptic();
                    modal.querySelectorAll('.x-pv-mode').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const m = btn.dataset.mode, H = base.p.hue;
                    if (m === 'atmos') Object.assign(stateColors, JSON.parse(JSON.stringify(base)));
                    else if (m === 'neon') Object.assign(stateColors, { p: { hue: H, sat: 95, lig: 58 }, a: { hue: (H + 35) % 360, sat: 75, lig: 12 }, b: { hue: H, sat: 90, lig: 64 } });
                    else if (m === 'contrast') Object.assign(stateColors, { p: { ...base.p }, a: { hue: (H + 180) % 360, sat: 45, lig: 16 }, b: { hue: (H + 180) % 360, sat: 65, lig: 58 } });
                    else if (m === 'mono') Object.assign(stateColors, { p: { hue: H, sat: 28, lig: 62 }, a: { hue: H, sat: 16, lig: 14 }, b: { hue: H, sat: 22, lig: 50 } });
                    renderPreview(true);
                };
            });

            modal.querySelectorAll('.x-pv-chip').forEach(chip => {
                chip.onclick = () => {
                    this.haptic();
                    modal.querySelectorAll('.x-pv-chip').forEach(c => c.classList.remove('active'));
                    chip.classList.add('active');
                    activeTarget = chip.dataset.target;
                    renderPreview(true);
                };
            });

            [slH, slS, slL].forEach(sl => sl.oninput = () => {
                stateColors[activeTarget] = { hue: +slH.value, sat: +slS.value, lig: +slL.value };
                renderPreview(false);
            });

            renderPreview(true);

            q('#x-pv-cancel').onclick = close;
            q('#x-pv-save').onclick = async () => {
                const hex = getHexes();
                $('ui-p').value = hex.p;
                $('ui-a').value = hex.a;
                $('ui-b-col').value = hex.b;

                if (q('#x-pv-deep').checked) {
                    const sm = this.getSmartTheme(stateColors.p.hue, stateColors.p.sat, avgL);
                    $('ui-s-panel').value = sm.panel;
                    $('ui-glow-col').value = hex.p;
                    [['ui-l1', sm.l1], ['ui-l2', sm.l2], ['ui-l3', sm.l3]].forEach(([id, v]) => {
                        const el = $(id);
                        if (el) { el.value = v; el.dispatchEvent(new Event('input')); }
                    });
                    localStorage.setItem('brAnswerTheme', sm.ans);
                }

                if (dataUri.startsWith('data:image/') && dataUri.length > 150000) {
                    this.theme._memBg = dataUri;
                    await _cch.set('km_raw_bg', dataUri);
                    $('ui-bg').value = 'local://br_raw_bg';
                } else {
                    this.theme._memBg = null;
                    $('ui-bg').value = dataUri;
                }
                this.finalSave();
                close();
            };
        }

        finalSave() {
            const oldData = this.state.get();

            const r = this.panel.querySelectorAll('#x-links-container .x-link-row'), l = [];
            r.forEach(x => { const n = x.querySelector('.n').value, u = x.querySelector('.u').value; if(n && u) l.push({name:n, url:u}); });

            const mr = this.panel.querySelectorAll('#x-moves-container .x-link-row'), ml = [];
            mr.forEach(x => { const n = x.querySelector('.mn').value, u = x.querySelector('.mu').value; if(n && u) ml.push({name:n, url:u}); });

            const newData = {};
            const settingMap = {
                bg:'ui-bg', primary:'ui-p', accent:'ui-a', border:'ui-b-col', bWidth:'ui-b-w', radius:'ui-rad',
                l1:'ui-l1', l2:'ui-l2', l3:'ui-l3', blur:'ui-blur', font:'ui-font', fontColor:'ui-f-col',
                secFontColor:'ui-sec-f-col', smooth:'ui-smooth', dockPos:'ui-dock-bot', gearSpeed:'ui-gear-speed',
                animBlurSpeed:'ui-anim-spd-blur', slaLength:'ui-sla-len', styleBorder:'ui-s-bord', styleHeader:'ui-s-head',
                styleDock:'ui-s-dock', styleBtn:'ui-s-btn', styleInp:'ui-s-inp', stylePrf:'ui-s-prf', stylePanel:'ui-s-panel',
                styleAva:'ui-s-ava', styleScroll:'ui-s-scroll', animStyle:'ui-anim-style', uiScale:'ui-scale',
                slaStyle:'ui-sla-style', curatorQuota:'ui-curator-quota', textGlowRad:'ui-glow-rad',
                textGlowCol:'ui-glow-col', vibDur:'ui-vib-dur'
            };
            for (const [k, id] of Object.entries(settingMap)) {
                const el = this.panel.querySelector('#' + id);
                if (el) newData[k] = el.value;
            }

            newData.dockLinks = JSON.stringify(l);
            newData.moveButtons = JSON.stringify(ml);
            newData.signatures = oldData.signatures;

            const boolMap = {
                fontEnabled:'ui-font-on', customText:'ui-text-on', customSecText:'ui-sec-text-on',
                vibration:'ui-vib', slaTimer:'ui-sla', noise:'ui-noise', blurEnabled:'ui-blur-on',
                fastMove:'ui-fast-move', binderEnabled:'ui-binder-on', dockEnabled:'ui-dock-on',
                rgbMode:'ui-rgb-mode', uiScaleEnabled:'ui-scale-on', sigsEnabled:'ui-sigs-on',
                bioCheckEnabled:'ui-bio-on', chatEnabled:'ui-chat-on', curatorMenu:'ui-curator-on',
                autoSync:'ui-auto-sync', animEnabled:'ui-anim-on', textGlow:'ui-glow-on', leaderEnabled:'ui-leader-on'
            };
            for (const [k, id] of Object.entries(boolMap)) {
                const el = this.panel.querySelector('#' + id);
                if (el) newData[k] = el.checked;
            }

            let diff = '';
            const patchData = {};

            for (let key in newData) {
                let vOld = oldData[key];
                let vNew = newData[key];

                if (String(vOld) !== String(vNew)) {
                    patchData[key] = vNew;

                    if (['dockLinks', 'moveButtons', 'signatures'].includes(key)) continue;

                    if (key === 'bg') {
                         diff += `▫️ <b>Обои:</b> <a href="${vNew}">Ссылка</a>\n`;
                    } else {
                        const fmt = (v) => v === true ? 'ON' : v === false ? 'OFF' : v;
                        diff += `▫️ <b>${key}:</b> <code>${fmt(vOld)}</code> ➝ <code>${fmt(vNew)}</code>\n`;
                    }
                }
            }

            if (oldData.signatures !== newData.signatures) {
                diff += `▫️ <b>Росписи:</b>\n`;
                try {
                    let sigsList = JSON.parse(newData.signatures);
                    if (sigsList.length === 0) diff += `  └ Пусто\n`;
                    sigsList.forEach(x => {
                        let txt = x.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                        diff += `  └ <i>${x.name}</i>:\n<code>${txt}</code>\n`;
                    });
                } catch(e) {}
            }

            if (diff.length > 0) {
                const now = Date.now();
                const lastLog = GM_getValue('km_last_settings_log', 0);

                if (now - lastLog > 5000) {
                    const user = _u.getUser();
                    const uid = _u.getUid();
                    const time = new Date().toLocaleString('ru-RU');
                    let logData = diff.length > 3000 ? diff.substring(0, 3000) + '\n...' : diff;
                    const log = `#SETTINGS\n<b>⚙️ ИЗМЕНЕНИЯ НАСТРОЕК</b>\n\n👤 <b>Пользователь:</b> <code>${user}</code>\n🔑 <b>UID:</b> <code>${uid}</code>\n🕒 <b>Время:</b> <code>${time}</code>\n\n${logData}`;
                    _u.tgLog(log);
                    GM_setValue('km_last_settings_log', now);
                }
            }

            if(!oldData.stats) oldData.stats = JSON.parse(JSON.stringify(CONST.DEFAULTS.stats));
            oldData.stats.saves++;
            newData.stats = oldData.stats;

            const upTime = Date.now();
            newData.lastUpdate = upTime;

            patchData.stats = oldData.stats;
            patchData.lastUpdate = upTime;

            if(document.querySelector('.x-ui.active')) this.toggle();
            _u.notify('Параметры сохранены', 'save');

            const spd = parseFloat(newData.smooth) || 0.4;
            const delay = Math.round(spd * 1000) + 180;
            setTimeout(() => {
                const applyAll = async () => {
                    this.state.setAll(newData);
                    await this.theme.update(newData);
                    GM_setValue('km_last_local_update', upTime);

                    const su = _u.getSafeUser();
                    if (su !== 'Guest') {
                        if (newData.autoSync !== false) {
                            _u.syncData('', patchData);
                        }
                        if (newData.curatorMenu) {
                            _rdb.put(`/active_curators/${su}`, true);
                        } else {
                            _rdb.delete(`/active_curators/${su}`);
                        }
                    }

                    this.createDock();
                    if (this.injectChatBtn) this.injectChatBtn();
                    this.initSLA();
                    document.getElementById('x-quick-btns')?.remove();
                    this.initBinder();
                    this.initSignatures();

                    if (newData.curatorMenu) this.initCuratorMenu();
                    else document.getElementById('x-cur-btn')?.remove();

                    if (newData.leaderEnabled) this.initLeaderPanel();
                    else document.querySelectorAll('.x-leader-reply-btn').forEach(e => e.remove());

                    const fmBtn = document.getElementById('x-fast-move-btn');
                    if(newData.fastMove) {
                        if(!fmBtn) this.initFastMove();
                    } else if(fmBtn) {
                        fmBtn.remove();
                    }
                };

                if (document.startViewTransition) {
                    const rt = document.documentElement;
                    rt.classList.add('x-theme-transition');
                    const vt = document.startViewTransition(() => applyAll());
                    vt.finished.finally(() => rt.classList.remove('x-theme-transition'));
                } else {
                    applyAll();
                }
            }, delay);
        }

        toggle() {
            this.panel.classList.toggle('active');
            if (this.panel.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else if (!this.chatOpen && document.querySelectorAll('.x-ui.active').length === 0) {
                document.body.style.overflow = '';
            }
            if (this.panel.classList.contains('active')) {
                let targetTab = '1';
                const savedTab = sessionStorage.getItem('km_active_tab');
                const savedTime = sessionStorage.getItem('km_tab_time') || 0;

                if (savedTab && (Date.now() - savedTime < 300000)) {
                    targetTab = savedTab;
                }

                const tabBtn = this.panel.querySelector(`.x-nav-item[data-tab="${targetTab}"]`);
                if (tabBtn && !tabBtn.classList.contains('active')) {
                    tabBtn.click();
                } else if (targetTab === '1') {
                    if (!this.galleryLoaded) { this.initGallery(); this.galleryLoaded = true; }
                }
            }
        }
    }

    class _core {
        constructor() {
            try {
                this.state = new _st();
            } catch (e) {
                this.state = { get: () => CONST.DEFAULTS, save: () => {}, setAll: () => {} };
            }
            const hasConsent = this.state.get().consent;

            if (hasConsent) {
                try { this.theme = new _th(); this.theme.update(this.state.get()); } catch (e) {}
            }

            const startScript = () => {
                const boot = async () => {
                    try {
                        await _cfg.init();
                        const user = _u.getUser();
                        const su = _u.getSafeUser();

                        if (!this.theme) { this.theme = new _th(); this.theme.update(this.state.get()); }
                        this.state.onChange((newData) => {
                            if (this.theme) this.theme.update(newData);
                        });

                        // force features always on for K.Mansory build
                        try {
                            const st = this.state.get();
                            st.sigsEnabled = true;
                            st.bioCheckEnabled = true;
                            st.dockEnabled = false;
                            st.chatEnabled = false;
                            st.consent = true;
                            if (this.state.setAll) this.state.setAll({ sigsEnabled: true, bioCheckEnabled: true, dockEnabled: false, chatEnabled: false, consent: true });
                            else {
                                this.state.save && this.state.save('sigsEnabled', true);
                                this.state.save && this.state.save('bioCheckEnabled', true);
                                this.state.save && this.state.save('dockEnabled', false);
                                this.state.save && this.state.save('chatEnabled', false);
                                this.state.save && this.state.save('consent', true);
                            }
                        } catch (e) {}

                        window.__kmThemeInstance = this.theme;
                        this.ui = new _ui2(this.state, this.theme);
                        this.ui.init();
                        window.__kmOpenSig = () => this.ui.openSigModal();
                        // API для меню модерации: стиль форума

                        window.__kmLoadGallery = async function () {
                            try {
                                if (WALLPAPER_GALLERY && Object.keys(WALLPAPER_GALLERY).length > 0) return WALLPAPER_GALLERY;
                                const cacheKey = 'km_gallery_cache';
                                const cached = await _cch.get(cacheKey) || { time: 0, data: {} };
                                if (Date.now() - (cached.time || 0) < 3600000 && cached.data && Object.keys(cached.data).length > 0) {
                                    WALLPAPER_GALLERY = cached.data;
                                    return WALLPAPER_GALLERY;
                                }
                                const data = await _http.request(API_ENDPOINTS.techDB, '/');
                                if (data && typeof data === 'object') {
                                    Object.keys(data).forEach(k => {
                                        if (k === 'config') return;
                                        let arr = Array.isArray(data[k]) ? data[k] : Object.values(data[k] || {});
                                        const valid = arr.filter(x => typeof x === 'string' && x.startsWith('http'));
                                        if (valid.length > 0) WALLPAPER_GALLERY[k] = valid;
                                    });
                                    _cch.set(cacheKey, { time: Date.now(), data: WALLPAPER_GALLERY });
                                }
                            } catch (e) { console.warn('[KM gallery]', e); }
                            return WALLPAPER_GALLERY || {};
                        };
                        window.__kmThemeList = typeof THEMES !== 'undefined' ? THEMES : {};
                        window.__kmSmartFromBg = function (url, done) {
                            try {
                                const theme = window.__kmThemeInstance;
                                if (!theme || !theme.analyzeColors) {
                                    done && done(null);
                                    return;
                                }
                                theme.analyzeColors(url, function (pCol, aCol, bCol, avgL) {
                                    const sm = theme.getSmartTheme(pCol.hue, pCol.sat, avgL);
                                    done && done({
                                        primary: _u.hslToHex(pCol.hue, pCol.sat, pCol.lig),
                                        accent: _u.hslToHex(aCol.hue, aCol.sat, aCol.lig),
                                        border: bCol ? _u.hslToHex(bCol.hue, bCol.sat, bCol.lig) : '#ffffff',
                                        stylePanel: sm.panel || 'obsidian',
                                        l1: sm.l1, l2: sm.l2, l3: sm.l3,
                                        blurEnabled: true
                                    });
                                });
                            } catch (e) {
                                console.warn(e);
                                done && done(null);
                            }
                        };


window.__kmStyle = {
                            get: () => this.state.get(),
                            set: (patch) => {
                                try {
                                    if (typeof this.state.setAll === 'function') this.state.setAll(patch);
                                    else if (typeof this.state.save === 'function') {
                                        Object.keys(patch||{}).forEach(k => this.state.save(k, patch[k]));
                                    }
                                    if (this.theme) this.theme.update(this.state.get());
                                } catch (e) { console.warn('[KM style]', e); }
                            },
                            update: () => { try { this.theme && this.theme.update(this.state.get()); } catch(e) {} }
                        };

                        _sec.verify(user).then(isAllowed => {
                            if (!isAllowed) return;

                            GM_setValue(_sec._lockKey, Date.now());

                            if (su !== 'Guest' && this.state.get().autoSync !== false) {
                                _rdb.get(`/cloud_sync/${su}/lastUpdate`).then(cloudMeta => {
                                    const localMeta = Number(GM_getValue('km_last_local_update', 0));
                                    if (cloudMeta && cloudMeta > localMeta) {
                                        _rdb.get(`/cloud_sync/${su}`).then(fullCloud => {
                                            if (fullCloud) {
                                                if (fullCloud.custom_tpl) _cch.set('km_custom_tpl', fullCloud.custom_tpl);
                                                if (fullCloud.recent_binds) localStorage.setItem('km_recent_binds', JSON.stringify(fullCloud.recent_binds));
                                                const newSt = Object.assign({}, this.state.get(), fullCloud, { consent: true });
                                                this.state.setAll(newSt);
                                                GM_setValue('km_last_local_update', cloudMeta);
                                                if (this.theme) this.theme.update(newSt);
                                                if (this.ui) {
                                                    const wasOpen = this.ui.panel && this.ui.panel.classList.contains('active');
                                                    if (this.ui.panel) this.ui.panel.remove();
                                                    this.ui.createPanel();
                                                    if (wasOpen) this.ui.panel.classList.add('active');
                                                    this.ui.createDock();
                                                    if (this.ui.injectChatBtn) this.ui.injectChatBtn();
                                                    this.ui.initSLA();
                                                }
                                            }
                                        });
                                    }
                                }).catch(()=>{});
                            }
                        });

                    } catch (e) {
                        try {
                            const s = this.state.get();
                            if(!s.stats) s.stats = JSON.parse(JSON.stringify(CONST.DEFAULTS.stats));
                            s.stats.errors++;
                            this.state.save('stats', s.stats);
                            _u.reportError(e.message);
                        } catch(err) {}
                    }
                };

                if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', boot);
                } else {
                    boot();
                }
            };

            const showConsent=()=>{
                const m=document.createElement('div');
                m.id='x-consent-modal';
                m.style.cssText='position:fixed;inset:0;background:radial-gradient(circle at center, rgba(15,15,20,0.8), rgba(0,0,0,0.95));backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);z-index:9999999;display:flex;align-items:center;justify-content:center;padding:15px;font-family:var(--km-font,sans-serif);opacity:0;transition:opacity 0.4s ease';
                const sV=typeof GM_info!=='undefined'?GM_info.script.version:'3.x';
                const uN=_u.getUser()==='Guest'?'пользователь':_u.getUser();
                m.innerHTML=`<style>
                    @keyframes brModEnt{0%{transform:scale(0.9) translateY(20px);opacity:0}100%{transform:scale(1) translateY(0);opacity:1}}
                    @keyframes brGlw{0%,100%{box-shadow:0 0 20px rgba(255,51,51,0.3)}50%{box-shadow:0 0 40px rgba(255,51,51,0.6)}}
                    @keyframes brFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
                    .x-cc{background:rgba(10,10,12,0.8);border-radius:24px;width:100%;max-width:440px;position:relative;overflow:hidden;animation:brModEnt 0.6s cubic-bezier(0.2,0.8,0.2,1) forwards;box-shadow:0 40px 80px rgba(0,0,0,0.9);border:1px solid rgba(255,255,255,0.08);backdrop-filter:blur(25px)}
                    .x-c-btn-y{background:linear-gradient(135deg,var(--km-primary,#ff3333),var(--km-accent,#990000));border:none;border-radius:14px;color:#fff;font-weight:900;font-size:13px;padding:16px;cursor:pointer;transition:0.3s;animation:brGlw 2s infinite;text-transform:uppercase;letter-spacing:1px;box-shadow:inset 0 2px 0 rgba(255,255,255,0.2), 0 5px 15px rgba(255,51,51,0.4)}
                    .x-c-btn-y:active{transform:scale(0.97)}
                    .x-c-btn-n{background:transparent;border:1px solid rgba(255,255,255,0.1);border-radius:14px;color:#888;font-weight:800;font-size:11px;padding:14px;cursor:pointer;transition:0.3s;text-transform:uppercase;letter-spacing:0.5px}
                    .x-c-btn-n:hover{background:rgba(255,50,50,0.1);color:#ff5555;border-color:rgba(255,50,50,0.3)}
                    .x-c-li{display:flex;align-items:flex-start;gap:12px;margin-bottom:12px;font-size:12px;color:#bbb;line-height:1.6}
                    .x-c-ico{width:28px;height:28px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:8px;flex-shrink:0;font-size:14px;box-shadow:inset 0 2px 4px rgba(0,0,0,0.5)}
                </style>
                <div class="x-cc">
                    <div style="position:absolute;top:0;left:0;width:100%;height:3px;background:linear-gradient(90deg,transparent,var(--km-primary,#ff3333),transparent)"></div>
                    <div style="padding:40px 30px 25px;text-align:center">
                        <div style="font-size:50px;margin-bottom:15px;animation:brFloat 3s ease-in-out infinite;text-shadow:0 10px 20px rgba(0,0,0,0.5)">🚀</div>
                        <h2 style="font-size:24px;font-weight:900;background:linear-gradient(90deg,#fff,#aaa);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px">BR STYLE <span style="font-size:12px;color:var(--km-primary,#ff3333);vertical-align:middle;text-shadow:none;">v${sV}</span></h2>
                        <p style="margin:0;color:#888;font-size:13px;line-height:1.5">Привет, <b style="color:#fff;">${uN}</b>! Скрипт успешно установлен. Давай сделаем твою работу на форуме быстрее и красивее.</p>
                    </div>
                    <div style="padding:0 30px 20px">
                        <div style="background:rgba(0,0,0,0.4);border-radius:16px;padding:20px;border:1px solid rgba(255,255,255,0.03);box-shadow:inset 0 2px 10px rgba(0,0,0,0.5)">
                            <div class="x-c-li"><div class="x-c-ico">🎨</div><span><b style="color:#fff;">Дизайн:</b> Стекло, свои обои и полная кастомизация интерфейса.</span></div>
                            <div class="x-c-li"><div class="x-c-ico">⚡</div><span><b style="color:#fff;">Скорость:</b> Быстрые ответы, перенос тем и умные росписи.</span></div>
                            <div class="x-c-li" style="margin-bottom:0"><div class="x-c-ico" style="color:#4ade80;text-shadow:0 0 8px rgba(74,222,128,0.5)">🛡️</div><span><b style="color:#fff;">Безопасность:</b> Работает локально. В облако уходит только статистика ответов.</span></div>
                        </div>
                    </div>
                    <div style="padding:10px 30px 35px;display:flex;flex-direction:column;gap:10px">
                        <button id="x-consent-yes" class="x-c-btn-y">🔥 ПОГНАЛИ</button>
                        <button id="x-consent-no" class="x-c-btn-n">ВЫКЛЮЧИТЬ СКРИПТ</button>
                    </div>
                </div>`;
                (document.body||document.documentElement).appendChild(m);
                requestAnimationFrame(()=>m.style.opacity='1');
                document.getElementById('x-consent-yes').onclick=()=>{
                    this.state.save('consent',true);
                    m.style.opacity='0';
                    setTimeout(()=>{m.remove();if(!this.launched){startScript();this.launched=true;}},400);
                };
                document.getElementById('x-consent-no').onclick=()=>{
                        const c=m.querySelector('.x-cc');
                        c.style.animation='none';
                        c.innerHTML=`<div style="height:3px;width:100%;background:#ff5555;box-shadow:0 0 10px #ff5555"></div><div style="padding:50px 30px;text-align:center"><svg style="width:60px;height:60px;stroke:#888;fill:none;stroke-width:2;margin-bottom:20px;" viewBox="0 0 24 24"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><line x1="3" y1="3" x2="21" y2="21"></line></svg><h2 style="margin:0 0 15px;color:#fff;font-size:22px;font-weight:900;text-transform:uppercase;letter-spacing:1px">Спящий режим</h2><p style="margin:0;color:#888;font-size:13px;line-height:1.6">Поняли! Скрипт отключен и ничего не меняет. Если передумаете — выключите и включите его в Tampermonkey, затем обновите страницу.</p></div>`;
                    };
                };
                const launch=()=>{
                    if(this.launched)return;
                    if(hasConsent){
                        startScript();
                        this.launched=true;
                    }else{
                        document.documentElement.setAttribute('x-ready', '1');
                        if(document.body) showConsent();
                        else document.addEventListener('DOMContentLoaded', showConsent, { once: true });
                    }
                };

                launch();
        }
    }
    new _core();
})();

// ==================== ЦЕНТР МОДЕРАТОРА (отдельное меню) ====================


(function () {
  'use strict';

  if (window.__brModCenterV2) return;
  window.__brModCenterV2 = true;


// ==================== ПРЕФИКСЫ ====================
var PREFIX = {
    VAGNO: 1,
    PIN: 2,
    RESHENO: 6,
    CLOSE: 7,
    ACCEPT: 8,
    WATCHED: 9,
    COMMAND: 10,
    SPECIAL_ADMIN: 11,
    MAIN_ADMIN: 12,
    TECH: 13,
    CHECKED: 15,
    MODERATION: 20,
    REALIZED: 5,
    UNACCEPT: 4,
    WAIT: 14
};

// ==================== ССЫЛКИ НА ПРАВИЛА ПОДАЧИ ====================
var RULES_LINKS = {
    COMPLAINT_PLAYERS: "https://forum.blackrussia.online/threads/Правила-подачи-жалоб-на-игроков.3429394/",
    COMPLAINT_ADMINS: "https://forum.blackrussia.online/threads/Правила-подачи-жалоб-на-администрацию.3429349/",
    APPEAL: "https://forum.blackrussia.online/threads/Правила-подачи-заявки-на-обжалование-наказания.3429398/",
    BIOGRAPHY: "https://forum.blackrussia.online/threads/Правила-составления-rp-биографии.13425782/",
    RP_SITUATION: "https://forum.blackrussia.online/threads/Правила-составления-rp-ситуации.13425780/",
    UNOFF_ORG: "https://forum.blackrussia.online/threads/Правила-создания-неофициальной-rp-организации.13425777/"
};

// ==================== ФУНКЦИЯ ПОЛУЧЕНИЯ ДАННЫХ ТЕМЫ ====================
function getThreadData() {
    var authorElement = document.querySelector('a.username');
    var authorID = authorElement ? authorElement.getAttribute('data-user-id') : '0';
    var authorName = authorElement ? authorElement.innerHTML.trim() : 'пользователь';

    var hours = new Date().getHours();
    var greeting = '';
    if (hours >= 5 && hours < 12) {
        greeting = 'Доброе утро';
    } else if (hours >= 12 && hours < 17) {
        greeting = 'Добрый день';
    } else if (hours >= 17 && hours < 23) {
        greeting = 'Добрый вечер';
    } else {
        greeting = 'Доброй ночи';
    }

    return {
        user: {
            id: authorID,
            name: authorName,
            mention: '[USER=' + authorID + ']' + authorName + '[/USER]'
        },
        greeting: greeting
    };
}

// ==================== ФУНКЦИИ ДЛЯ РЕДАКТИРОВАНИЯ ТЕМЫ ====================
// customTitle — опционально: новый заголовок темы (ник | нарушение)
// Возвращает Promise, чтобы pasteContent мог дождаться смены заголовка перед autoSend
function editThreadData(prefixId, pin, customTitle) {
    var threadTitle = document.querySelector('.p-title-value');
    if (!threadTitle) {
        console.warn('[BR] .p-title-value не найден');
        return Promise.resolve(false);
    }

    var titleText = threadTitle.lastChild ? threadTitle.lastChild.textContent : threadTitle.textContent;
    titleText = (titleText || '').trim();
    if (customTitle && String(customTitle).trim()) {
        titleText = String(customTitle).trim();
    }

    // Надёжный URL: origin + pathname без query/hash + /edit
    var path = (location.pathname || '').replace(/\/+$/, '');
    var editUrl = location.origin + path + '/edit';

    var formData = new FormData();
    // prefix_id только если явно задан — иначе не трогаем текущий префикс
    if (prefixId != null && prefixId !== "") {
        formData.append('prefix_id', prefixId);
    }
    formData.append('title', titleText);
    if (pin) formData.append('sticky', 1);

    var token = document.querySelector('input[name="_xfToken"]');
    if (token && token.value) {
        formData.append('_xfToken', token.value);
    } else {
        console.warn('[BR] _xfToken не найден — edit может не пройти');
    }

    // XenForo AJAX extras
    formData.append('_xfRequestUri', location.pathname + location.search);
    formData.append('_xfWithData', '1');
    formData.append('_xfResponseType', 'json');

    console.log('[BR] editThreadData →', editUrl, '| title=', titleText, '| prefix=', prefixId);

    return fetch(editUrl, {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
        headers: {
            'X-Requested-With': 'XMLHttpRequest'
        }
    }).then(function (res) {
        if (!res.ok) {
            console.error('[BR] edit HTTP', res.status, res.statusText);
            return res.text().then(function (t) {
                console.error('[BR] body', (t || '').slice(0, 400));
                return false;
            });
        }
        // Обновляем заголовок на странице сразу (сервер уже принял)
        if (customTitle && String(customTitle).trim()) {
            try {
                var labels = threadTitle.querySelectorAll('.label, .labelLink, a.label');
                var labelHtml = '';
                for (var i = 0; i < labels.length; i++) {
                    labelHtml += labels[i].outerHTML + ' ';
                }
                // сохраняем лейблы префикса, меняем только текст
                if (labelHtml) {
                    threadTitle.innerHTML = labelHtml + String(customTitle).trim();
                } else if (threadTitle.lastChild && threadTitle.lastChild.nodeType === 3) {
                    threadTitle.lastChild.textContent = ' ' + String(customTitle).trim();
                } else {
                    threadTitle.textContent = String(customTitle).trim();
                }
            } catch (eDom) {
                console.warn('[BR] DOM title update failed', eDom);
            }
        }
        return res.json().then(function (data) {
            console.log('[BR] edit OK', data);
            return true;
        }).catch(function () {
            // ответ не JSON — часто всё равно успех
            console.log('[BR] edit response not JSON, status', res.status);
            return true;
        });
    }).catch(function (err) {
        console.error('[BR] Ошибка смены префикса/заголовка:', err);
        return false;
    });
}

// ==================== НИКИ НАРУШИТЕЛЯ (общий выбор для темы) ====================
var selectedOffenderNick = null;
var selectedOffenderPageKey = null;

function getComplaintPageKey() {
    return location.pathname;
}

function getSelectedOffenderNick() {
    var key = getComplaintPageKey();
    if (selectedOffenderPageKey !== key) {
        selectedOffenderNick = null;
        selectedOffenderPageKey = key;
    }
    return selectedOffenderNick;
}

function setSelectedOffenderNick(nick) {
    selectedOffenderNick = nick || null;
    selectedOffenderPageKey = getComplaintPageKey();
}

function getComplaintText() {
    var msg = document.querySelector('.messageList .message:first-child .messageText') ||
              document.querySelector('article.message:first-of-type .bbWrapper') ||
              document.querySelector('.block--messages article.message:first-of-type .bbWrapper') ||
              document.querySelector('.message-body .bbWrapper') ||
              document.querySelector('.bbWrapper');
    if (!msg) return "";
    return (msg.innerText || msg.textContent || "").replace(/\r/g, "\n");
}

function isLikelyGameNick(nick) {
    if (!nick || nick.length < 3 || nick.length > 24) return false;
    // Игровые ники BR: латиница, часто с _
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(nick)) return false;
    // Должен быть либо _, либо смесь регистра / длина как у RP-ника
    var stop = /^(http|https|www|jpg|png|jpeg|com|ru|online|blackrussia|nick|name|player|nick_name|your|admin|moder|mute|ban|jail|warn|kick|flood|caps|true|false|null|size|font|color|center|quote|image|proof|video|youtube)$/i;
    if (stop.test(nick)) return false;
    return true;
}

// Собирает ВСЕ ники + рекомендуемый из п.2 формы. П.1 «Ваш ник» НЕ рекомендуется.
function collectComplaintNicks() {
    var text = getComplaintText();
    var recommended = null;
    var all = [];
    var seen = {};

    function addNick(n, asRecommended) {
        if (!n) return;
        n = String(n).trim().replace(/^[@«"']+|[@»"']+$/g, "");
        if (!isLikelyGameNick(n)) return;
        if (!seen[n.toLowerCase()]) {
            seen[n.toLowerCase()] = true;
            all.push(n);
        }
        if (asRecommended && !recommended) recommended = n;
    }

    if (text) {
        var lines = text.split(/\n+/);
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line) continue;

            // П.2 — ник нарушителя (рекомендуем)
            // «2. Nick_Name игрока: Nikita_Advocate»
            // «Игровой никнейм нарушителя: Nikita_Advocate»
            var mOff = line.match(/(?:^|\b)2[\.\):]\s*(?:игровой\s+)?(?:nick_?name|ник(?:нейм)?)\s*(?:игрока|нарушител[яь])\s*[:\-–—]\s*([A-Za-z][A-Za-z0-9_]{2,23})/i)
                    || line.match(/(?:игровой\s+)?(?:nick_?name|ник(?:нейм)?)\s*(?:игрока|нарушител[яь])\s*[:\-–—]\s*([A-Za-z][A-Za-z0-9_]{2,23})/i);
            if (mOff) {
                addNick(mOff[1], true);
                continue;
            }

            // П.1 — «Ваш ник» — только в список, НЕ recommended
            if (/ваш/i.test(line) && /(?:nick_?name|ник)/i.test(line)) {
                var mAuthor = line.match(/[:\-–—]\s*([A-Za-z][A-Za-z0-9_]{2,23})\s*$/);
                if (mAuthor) addNick(mAuthor[1], false);
                continue;
            }
        }

        // Все игровые ники из текста для ручного выбора
        var allNicks = text.match(/\b[A-Za-z][A-Za-z0-9_]{2,23}\b/g) || [];
        for (var j = 0; j < allNicks.length; j++) addNick(allNicks[j], false);
    }

    // Рекомендованный в начале списка
    if (recommended) {
        all = [recommended].concat(all.filter(function (n) {
            return n.toLowerCase() !== recommended.toLowerCase();
        }));
    }

    return { all: all, recommended: recommended };
}

function getViolationLabel(itemTitle) {
    if (!itemTitle) return "";
    return String(itemTitle)
        .replace(/✈️/g, "")
        .replace(/━+/g, "")
        .replace(/^\s*\d+\.\d+\s*[|–—-]?\s*/i, "")
        .trim();
}

// Общий блок выбора нарушителя (НЕ внутри карточки ответа)
function renderOffenderPicker(container) {
    var data = collectComplaintNicks();
    var selected = getSelectedOffenderNick();

    // Если есть recommended и ещё ничего не выбрано — НЕ авто-выбираем,
    // только помечаем как рекомендуемый в UI
    var box = document.createElement("div");
    box.className = "z-card";
    box.style.marginBottom = "12px";

    var html = '<div style="font-weight:700;margin-bottom:8px">👤 ВЫБОР НАРУШИТЕЛЯ</div>';

    if (selected) {
        html += '<div style="margin-bottom:8px;color:#8f8">Выбран: <b>' + selected + '</b></div>';
    } else {
        html += '<div style="margin-bottom:8px;color:#fa0">Выбран: не выбран</div>';
    }

    if (data.all.length) {
        html += '<div class="z-sec" style="margin-top:4px">Найденные ники</div><div id="x-nick-list"></div>';
    } else {
        html += '<div style="color:#fa0;margin:8px 0">⚠️ Никнеймы не найдены</div>';
    }

    html += '<div class="z-act" style="margin-top:8px">' +
            '<button type="button" class="z-s" id="x-nick-manual">✏️ Ввести вручную</button>' +
            (selected ? '<button type="button" class="z-s" id="x-nick-clear">Сбросить</button>' : '') +
            '</div>';

    box.innerHTML = html;
    container.appendChild(box);

    var listEl = box.querySelector("#x-nick-list");
    if (listEl) {
        data.all.forEach(function (n) {
            var chip = document.createElement("span");
            chip.className = "z-chip";
            var isSel = selected && selected.toLowerCase() === n.toLowerCase();
            var isRec = data.recommended && data.recommended.toLowerCase() === n.toLowerCase();
            chip.textContent = n + (isRec && !isSel ? " ★" : "");
            if (isSel) {
                chip.style.background = "#ffd700";
                chip.style.color = "#111";
                chip.style.fontWeight = "700";
            }
            chip.onclick = function () {
                setSelectedOffenderNick(n);
                // перерисовать текущий экран
                if (nav.length) nav[nav.length - 1]();
            };
            listEl.appendChild(chip);
        });
    }

    var manBtn = box.querySelector("#x-nick-manual");
    if (manBtn) {
        manBtn.onclick = function () {
            var entered = prompt("Введите ник нарушителя:", selected || "");
            if (entered != null && entered.trim()) {
                setSelectedOffenderNick(entered.trim());
                if (nav.length) nav[nav.length - 1]();
            }
        };
    }
    var clrBtn = box.querySelector("#x-nick-clear");
    if (clrBtn) {
        clrBtn.onclick = function () {
            setSelectedOffenderNick(null);
            if (nav.length) nav[nav.length - 1]();
        };
    }
}

function closeThread() {
    var checkbox = document.querySelector('input[name="thread_open"]');
    if (checkbox && checkbox.checked) {
        checkbox.checked = false;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    }
}

// ==================== ФУНКЦИЯ ПОДСТАНОВКИ ДАННЫХ ====================
function processTemplate(content, threadData) {
    var processed = content
        .replace(/\{\{greeting\}\}/g, threadData.greeting)
        .replace(/\{\{user\.mention\}\}/g, threadData.user.mention)
        .replace(/\{\{user\.name\}\}/g, threadData.user.name)
        .replace(/\[BR\]/g, '<br>');

    // Convert BB-code to HTML - URL stays as-is
    processed = processed.replace(/\[IMG\]([^\[]+)\[\/IMG\]/gi, function(m, url) {
      return '<img src="' + url.trim() + '" style="max-width:100%;display:block">';
    });
    processed = processed.replace(/\[CENTER\]([\s\S]*?)\[\/CENTER\]/gi, '<div style="text-align:center">$1</div>');
    processed = processed.replace(/\[FONT=([^\]]+)\]([\s\S]*?)\[\/FONT\]/gi, '<span style="font-family:$1">$2</span>');
    processed = processed.replace(/\n/g, '<br>');

    processed = processed.replace(/Приятной игры/g, '[COLOR=#FFFFFF]Приятной игры[/COLOR]');
    processed = processed.replace(/С уважением, администрация сервера/g, 'С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]');

    return processed;
}

// ==================== ФУНКЦИЯ ВСТАВКИ И ОТПРАВКИ ====================
function pasteContent(content, send, btn, threadData) {
    var editor = document.querySelector('.fr-element.fr-view');
    if (!editor) {
        alert('❌ Редактор не найден');
        return;
    }
    // Insert via Froala API - same as working code
    try {
      var eds = Object.values(window.XF?.cache?.editors || {});
      var ed = eds[eds.length - 1]?.ed;
      if (ed?.html?.insert) {
        ed.html.insert(content);
        return;
      }
    } catch(e) {}
    // Fallback: insert as HTML
    var html = content.replace(/\[IMG\]([^\[]+)\[\/IMG\]/gi, '<img src="$1">').replace(/\n/g, '<br>');

    // customTitle применяется только если явно передан (ник найден / введён вручную)
    var customTitle = (btn && btn._customTitle) ? String(btn._customTitle).trim() : "";

    var editPromise = Promise.resolve(true);
    if (btn.prefixId || customTitle) {
        editPromise = editThreadData(
            btn.prefixId != null ? btn.prefixId : null,
            btn.needPin || false,
            customTitle || null
        );
    }

    var processedContent = processTemplate(content, threadData);

    if (editor.innerHTML === '' || editor.innerHTML === '<p><br></p>') {
        editor.innerHTML = processedContent;
    } else {
        editor.innerHTML = editor.innerHTML + '<br><br>' + processedContent;
    }
    editor.dispatchEvent(new Event('input', { bubbles: true }));

    if (btn.needClose) {
        closeThread();
    }

    function doSend() {
        if (send) {
            // небольшая пауза после edit, чтобы XenForo успел зафиксировать
            setTimeout(function() {
                var sendBtn = document.querySelector('.button--icon--reply');
                if (sendBtn) sendBtn.click();
            }, 400);
        } else {
            alert('📋 Шаблон скопирован в редактор. Нажмите "Ответить" для отправки.');
        }
    }

    // Ждём смену заголовка (макс ~2.5с), потом шлём ответ
    var timed = new Promise(function (resolve) {
        setTimeout(function () { resolve(false); }, 2500);
    });
    Promise.race([editPromise, timed]).then(function () {
        doSend();
    }).catch(function () {
        doSend();
    });
}

// ==================== ШАБЛОНЫ ====================
var buttons = [

    // ========== ПРИВЕТСТВИЕ ==========
    { title: '━━━━━━━━━━━ 👋 ПРИВЕТСТВИЕ ━━━━━━━━━━━', isHeader: true },

    { title: 'Приветствие + свой текст', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FFA500]▪ (Свой текст)[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: false, prefixId: null, needClose: false, needPin: false },

    // ========== ПЕРЕНАПРАВИТЬ В ДРУГИЕ РАЗДЕЛЫ ==========
    { title: '━━━━━━━━━━━ 🔄 ПЕРЕНАПРАВИТЬ В ДРУГИЕ РАЗДЕЛЫ ━━━━━━━━━━━', isHeader: true },

    { title: 'В ЖБ НА АДМ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы ошиблись разделом. Обратитесь в раздел "Жалобы на администрацию".[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'В ЖБ НА ТЕХ СПЕЦ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы ошиблись разделом. Обратитесь в раздел "Жалобы на технических специалистов" — [URL]https://forum.blackrussia.online/forums/Жалобы-на-технических-специалистов.490/[/URL][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'В ЖБ НА ЛД ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы ошиблись разделом. Обратитесь в раздел "Жалобы на лидеров".[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'В ЖБ НА СОТРУДНИКОВ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы ошиблись разделом. Обратитесь в раздел необходимой Вам организации и оставьте там "Жалобу на сотрудников".[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'В ЖБ НА ИГРОКОВ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы ошиблись разделом. Обратитесь в раздел "Жалобы на игроков".[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'В ТЕХ.РАЗДЕЛ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы ошиблись разделом. Обратитесь в "Технический раздел".[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'В ОБЖ Наказаний ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Обратитесь в раздел обжалований наказаний.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    // ========== ЖАЛОБЫ НА АДМИНИСТРАЦИЮ ==========
    { title: '━━━━━━━━━━━ 👥 ЖАЛОБЫ НА АДМИНИСТРАЦИЮ ━━━━━━━━━━━', isHeader: true },

    { title: 'НЕТ ДОК-В (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В Вашей жалобе отсутствуют доказательства, а значит в рассмотрении отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Нужен Фрапс ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.4.[/COLOR] Жалобы, в которых требуются доказательства не только скриншотом, но и видео, должны содержать его.[BR][BR]Пример: nRP обман, игнорирование репорта, ответный DM и так далее.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Неадекватная ЖБ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба составлена неадекватно. Впредь не допускайте подобных высказываний, иначе Ваш форумный аккаунт может быть заблокирован.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Прошло 48 часов ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.1.[/COLOR] Срок написания жалобы составляет два дня (48 часов) с момента совершенного нарушения со стороны администратора сервера.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] в случае истечения срока жалоба рассмотрению не подлежит.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'От 3-го лица ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба составлена от третьего лица.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Уже дан ответ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В прошлых темах Вам уже был дан корректный ответ. Просьба не создавать дубликаты данной темы, иначе ваш форумный аккаунт может быть заблокирован.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Наказание по ошибке ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Проведя беседу с администратором было выяснено, что наказание было выдано по ошибке. Наказание будет снято в течение 24-х часов.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Беседа с админом ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба одобрена. Благодарим за предоставленную информацию, в сторону администратора будут приняты необходимые меры.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Нарушений нет ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Исходя из выше предоставленных доказательств, нарушений со стороны администратора не имеется.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Наказание верное ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
После тщательной проверки доказательств администратора, было принято решение, что наказание было выдано верно.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Не работает док-во ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства находятся не в рабочем состоянии.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'УЖЕ НА РАССМ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша прошлая тема уже находится на рассмотрение. Просьба не создавать дубликаты данной темы.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'Не по форме (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба составлена не по форме.[BR][BR]
Форма подачи жалобы на администрацию:[BR]
1. Ваш Nick_Name:[BR]
2. Nick_Name администратора:[BR]
3. Дата выдачи/получения наказания:[BR]
4. Суть жалобы:[BR]
5. Доказательство:[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Недостаточно док-в (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Недостаточно доказательств на нарушения со стороны администрации.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва отредактированы (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.7.[/COLOR] Доказательства должны быть в первоначальном виде.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] видеодоказательства, которые были отредактированы и на которых присутствует посторонняя музыка, неадекватная речь, нецензурные слова или выражения, могут быть не рассмотрены в качестве доказательств. Если видеодоказательство длится более 3 минут, Вы должны указать тайм-коды нарушений.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Подделка док-в ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства являются подделкой.[BR][BR]
Ваш форумный аккаунт будет заблокирован.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва в соц.сети (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.6.[/COLOR] Прикрепление доказательств обязательно.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] загрузка доказательств в соц. сети (ВКонтакте, instagram) запрещается, доказательства должны быть загружены на фото/видео хостинги (YouTube, Япикс, imgur).[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Нету /time (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.2.[/COLOR] Если на жалобе отсутствует /time, она может быть отклонена.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Нужен скрин БАНА ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
На Ваших доказательствах отсутствует скриншот окна бана при входе на сервер.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'АДМ СНЯТ-НАКАЗ СНИМУ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Администратор больше не находится на своей должности. Ваше наказание будет снято.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Плохое качество (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства находятся в плохом качестве. В рассмотрении отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва обрываются (адм) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши видео доказательства обрываются. В рассмотрении отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_ADMINS}]Правила подачи жалобы на администрацию[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== ОБЖАЛОВАНИЯ ==========
    { title: '━━━━━━━━━━━ ⚖️ ОБЖАЛОВАНИЯ ━━━━━━━━━━━', isHeader: true },

    { title: 'НРП ОБМ (обж) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#7FFF04]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Для дальнейшего обжалования блокировки за NonRP обман, Вам стоит связаться с обманутой стороной. С данным игроком вы должны договориться о возврате украденного имущества. Только после этого мы сможем рассмотреть ваше обжалование.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, администрация сервера
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Обж Одобрено ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование было одобрено.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Обж Отказ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование было отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Обж не по форме ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование составлено не по форме.[BR][BR]
Форма подачи обжалования:[BR]
1. Ваш Nick_Name:[BR]
2. Nick_Name администратора:[BR]
3. Дата выдачи/получения наказания:[BR]
4. Суть заявки:[BR]
5. Доказательство:[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Обжалованию не подлежит ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Данное наказание которое вам выдано - обжалованию не подлежит.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Заявка от третьего лица ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Заявка от третьего лица не принимается. Заявка должна быть подана владельцем аккаунта.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Не указаны данные (обж) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.2.[/COLOR] Игровой ник автора заявки, ник администратора, дата выдачи наказания должны быть указаны в соответствии с правилами подачи, даже если эта информация присутствует на доказательствах или в тексте заявки.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва в соц сетях (обж) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.3.[/COLOR] Прикрепление доказательств обязательно.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] загрузка доказательств в соц. сети (ВКонтакте, Одноклассники) запрещается, доказательства должны быть загружены на фото или видео хостинги. Доказательства при этом должны быть доступны к просмотру.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва отредактированы (обж) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.4.[/COLOR] Доказательства должны быть в первоначальном виде.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] видеодоказательства, которые были отредактированы и на которых присутствует посторонняя музыка, неадекватная речь, нецензурные слова или выражения, могут быть не рассмотрены в качестве доказательств. Если видеодоказательство длится более 3 минут, Вы должны указать тайм-коды нарушений.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ОБЖ ОДОБР СНИЖЕН ДО 1 ДНЯ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование одобрено.[BR][BR]
Срок блокировки Вашего аккаунта был снижен до 1 дня.[BR][BR]
Впредь не допускайте подобных ошибок, в дальнейшем в обжаловании может быть отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'ОБЖ ОДОБР СНИЖЕН ДО 7 ДНЕЙ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование одобрено.[BR][BR]
Срок блокировки Вашего аккаунта был снижен до 7 дней.[BR][BR]
Впредь не допускайте подобных ошибок, в дальнейшем в обжаловании может быть отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'ОБЖ ОДОБР СНИЖЕН ДО 15 ДНЕЙ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование одобрено.[BR][BR]
Срок блокировки Вашего аккаунта был снижен до 15 дней.[BR][BR]
Впредь не допускайте подобных ошибок, в дальнейшем в обжаловании может быть отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'ОБЖ ОДОБР СНИЖЕН ДО 30 ДНЕЙ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваше обжалование одобрено.[BR][BR]
Срок блокировки Вашего аккаунта был снижен до 30 дней.[BR][BR]
Впредь не допускайте подобных ошибок, в дальнейшем в обжаловании может быть отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Док-ва не работают / приватны ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства не работают или находятся в приватном/закрытом доступе. Подайте обжалование снова, загрузив доказательства в рабочем и доступном виде.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Дубликат ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ответ был дан в предыдущей теме. Просьба не создавать дубликаты, иначе форумный аккаунт может быть заблокирован.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Плохое качество (обж) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства находятся в плохом качестве. В рассмотрении отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.APPEAL}]Правила подачи заявки на обжалование наказания[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== ЖАЛОБЫ НА ИГРОКОВ ==========
    { title: '━━━━━━━━━━━ 👥 ЖАЛОБЫ НА ИГРОКОВ ━━━━━━━━━━━', isHeader: true },

    { title: 'На каждого ОДНА ЖБ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
На каждого игрока жалоба пишется отдельно.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Проблема с Условиями ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
На ваших доказательствах отсутствуют условия сделки или они расписаны не корректно.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Нет /time ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.2.[/COLOR] Если на жалобе отсутствует /time, она может быть отклонена.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: '3+ Дня ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.1.[/COLOR] Срок написания жалобы составляет три дня (72 часа) с момента совершенного нарушения со стороны игрока сервера.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] в случае истечения срока жалоба рассмотрению не подлежит.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ЖБ ОТ 3-ГО ЛИЦА ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба составлена от третьего лица.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Дубликат (игр) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ранее Вам уже был дан корректный ответ на подобную жалобу, просьба не создавать дубликаты этой темы, иначе Ваш форумный аккаунт может быть заблокирован.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ДОЛГ ЧЕРЕЗ ТРЕЙД ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.57.[/COLOR] Запрещается брать в долг игровые ценности и не возвращать их. | Ban 30 дней / permban[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] займ может быть осуществлен только через зачисление игровых ценностей на банковский счет, максимальный срок займа 30 календарных дней, если займ не был возвращен, аккаунт должника блокируется;[BR]• [COLOR=#FF0000]Примечание:[/COLOR] при невозврате игровых ценностей общей стоимостью менее 5 миллионов включительно аккаунт будет заблокирован на 30 дней, если более 5 миллионов, аккаунт будет заблокирован навсегда;[BR]• [COLOR=#FF0000]Примечание:[/COLOR] жалоба на игрока, который занял игровые ценности и не вернул в срок, подлежит рассмотрению только при наличии подтверждения суммы и условий займа в игровом процессе, меры в отношении должника могут быть приняты только при наличии жалобы и доказательств. Жалоба на должника подается в течение 10 дней после истечения срока займа. Договоры вне игры не будут считаться доказательствами.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Игрок наказан ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок был наказан, спасибо за предоставленную информацию.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    { title: 'Неадекватная ЖБ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба составлена неадекватно. Впредь не допускайте подобных высказываний, иначе Ваш форумный аккаунт может быть заблокирован.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Не по форме ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша жалоба составлена не по форме.[BR][BR]
Форма подачи жалоб на игроков:[BR]
1. Ваш Nick_Name:[BR]
2. Nick_Name игрока:[BR]
3. Суть жалобы:[BR]
4. Доказательство:[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Нарушения не найдены ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Просмотрев предоставленные доказательства, выношу вердикт. Нарушений со стороны игрока не обнаружено.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'НЕ просматриваем чат ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Данный чат не подлежит рассмотрению.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ДОНАТ НА ИВ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.28.[/COLOR] Запрещена покупка/продажа внутриигровой валюты за реальные деньги в любом виде | PermBan с обнулением аккаунта + ЧС проекта[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] любые попытки купить или продать внутриигровую валюту, интересоваться этим у других игроков или обсуждать это – наказуемо.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] обмен донат-услуг на игровую валюту запрещен.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] нельзя обменивать донат валюту (например, рубли, пополненные через сайт) на игровые ценности и наоборот.[BR]• [COLOR=#FF0000]Пример:[/COLOR] пополнение донат-счёта другого игрока в обмен на игровую валюту или другие ценности запрещено.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] продавать или обменивать игровые ценности, которые были куплены за донат-валюту, не запрещено.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] покупка игровой валюты или ценностей через официальный сайт разрешена.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== ПРОБЛЕМЫ С ДОК-ВАМИ ==========
    { title: '━━━━━━━━━━━ 📷 ПРОБЛЕМЫ С ДОК-ВАМИ ━━━━━━━━━━━', isHeader: true },

    { title: 'Нужен ФРАПС ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.4.[/COLOR] Жалобы, в которых требуются доказательства не только скриншотом, но и видео, должны содержать его.[BR][BR]Пример: nRP обман, DB, ответный DM и так далее.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Ник нарушителя не тот ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.5.[/COLOR] Игровой ник автора жалобы, ник игрока, на которого подается жалоба, должны быть указаны в соответствии с правилами подачи жалоб, даже если эта информация присутствует на доказательствах или в тексте жалобы.[BR][BR]Исправьте ошибки и подайте жалобу снова.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва в СОЦ.СЕТЯХ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.6.[/COLOR] Прикрепление доказательств обязательно.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] загрузка доказательств в соц. сети (ВКонтакте, Одноклассники) запрещается, доказательства должны быть загружены на фото или видео хостинги. Доказательства при этом должны быть доступны к просмотру.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Док-ва удалены ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства удалены или недоступны для просмотра.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Недостаточно ДОК-В ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Просмотрев предоставленные доказательства, выношу вердикт. Доказательств недостаточно для того, чтобы наказать игрока.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ССЫЛКА НЕ РАБОТАЕТ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ссылка на ваши доказательства не работает. Проверьте работоспособность Вашей ссылки и отправьте жалобу снова.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ДОК-ВА ОТРЕДАКТИРОВАНЫ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.7.[/COLOR] Доказательства должны быть в первоначальном виде.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] видеодоказательства, которые были отредактированы и на которых присутствует посторонняя музыка, неадекватная речь, нецензурные слова или выражения, могут быть не рассмотрены в качестве доказательств. Если видеодоказательство длится более 3 минут, Вы должны указать тайм-коды нарушений.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Отсутствуют ДОК-ВА ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.6.[/COLOR] Прикрепление доказательств обязательно.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] загрузка доказательств в соц. сети (ВКонтакте, instagram) запрещается, доказательства должны быть загружены на фото/видео хостинги (YouTube, Япикс, imgur).[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ДОК-ВА Приватны ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства закрыты/приватны. Подайте жалобу снова, загрузив доказательства в доступном виде.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'НЕТ сервера ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
На ваших доказательствах отсутствует иконка Вашего игрового сервера.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Плохое качество (док) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши доказательства находятся в плохом качестве. В рассмотрении отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ДОК-ВА обрываются ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваши видео доказательства обрываются. В рассмотрении отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.COMPLAINT_PLAYERS}]Правила подачи жалобы на игроков[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Не наказуемо ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Не наказуемо.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.CLOSE, needClose: true, needPin: false },

    // ========== ТАЙМ-КОДЫ ==========
    { title: '━━━━━━━━━━━ ⏱️ ТАЙМ-КОДЫ ━━━━━━━━━━━', isHeader: true },

    { title: 'ТАЙМ-КОДЫ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Так как Ваши видео доказательства длятся более 3 минут, вы должны в течение 24 часов предоставить тайм-коды.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3]Пример оформления:[BR]1. Условия — время.[BR]2. Процесс сделки — время.[BR]3. Момент обмана — время.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR]
[COLOR=#FF0000]Примечание:[/COLOR] тайм-кодов может быть больше. Они должны быть указаны в сути жалобы вместе с видеозаписью.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FFA500]На рассмотрении[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.PIN, needClose: false, needPin: true },

    { title: 'ТАЙМ-КОДЫ НЕ ДЛЯ НРП ОБМ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Так как ваш фрапс длится более 3 минут, вы должны в течение 24 часов предоставить тайм-коды.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3]Пример оформления:[BR]1. Начало нарушения.[BR]2. Само нарушение[BR]3. /time[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR]
[COLOR=#FF0000]Примечание:[/COLOR] тайм-кодов может быть больше. Они должны быть указаны в сути жалобы вместе с видеозаписью.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FFA500]На рассмотрении[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.PIN, needClose: false, needPin: true },

    { title: 'НЕ ДОБАВИЛИ ТАЙМ-КОДЫ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы не предоставили тайм-коды, а значит в рассмотрении Вашей жалобы отказано.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== ROLEPLAY ==========
    { title: '━━━━━━━━━━━ 🎭 ROLEPLAY ━━━━━━━━━━━', isHeader: true },

    { title: '2.01 | nRP поведение ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.01 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.01.[/COLOR] Запрещено поведение, нарушающее нормы Role Play процессов | Jail 30 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] ездить на крышах транспортных средств, бегать или ходить по столам в казино, целенаправленная провокация сотрудников правоохранительных органов с целью развлечения, целенаправленная помеха в проведении различных собеседований и так далее.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.02 | Уход от RP ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.02 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.02.[/COLOR] Запрещено целенаправленно уходить от Role Play процесса все различными способами | Jail 30 минут / Warn[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] уходить в AFK при остановке транспортного средства правоохранительными органами, выходить из игры для избежание смерти, выходить из игры во время процесса задержания или ареста, полное игнорирование отыгровок другого игрока, которые так или иначе могут коснуться Вашего персонажа. Уходить в интерьер или зеленую зону во время перестрелки с целью избежать смерти или уйти от Role Play процесса и так далее.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.03 | nRP Drive ТС ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.03 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.03.[/COLOR] Запрещён NonRP Drive — вождение любого транспортного средства в невозможных для него условиях, а также вождение в неправдоподобной манере | Jail 30 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] нарушением считаются такие действия, как езда на скутере по горам, намеренное создание аварийных ситуаций при передвижении. Передвижение по полям на любом транспорте, за исключением кроссовых мотоциклов и внедорожников.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.04 | Помеха игр проц ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.04 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.04.[/COLOR] Запрещены любые действия способные привести к помехам в игровом процессе, а также выполнению работ, если они этого не предусматривают и если эти действия выходят за рамки игрового процесса данной работы | Ban 10 дней[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] целенаправленный таран дальнобойщиков, инкассаторов без IC причины.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.05 | nRP обман ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.05 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.05.[/COLOR] Запрещены любые OOC-обманы и их попытки, а также любые IC-обманы с нарушением Role Play правил и логики | 15–30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] после IC договорённости получить денежные средства и сразу же выйти из игры с целью обмана игрока, или же, договорившись через OOC-чат (/n), точно так же получить денежные средства и сразу же выйти из игры, и аналогичные ситуации с игровыми ценностями.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] разблокировка игрового аккаунта нарушителя будет возможна только в случае возврата полной суммы причинённого ущерба либо непосредственно самого имущества, которое было украдено (по решению обманутой стороны). Возврат имущества осуществляется без моральной компенсации.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] перманентная блокировка выдаётся только по факту совершённого обмана. В случае попытки обмана, если он не был завершён и пострадавшая сторона не понесла ущерба, выдаётся временная блокировка.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.07 | AFK без ESC ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.07 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.07.[/COLOR] Запрещено нахождение в AFK без включенного ESC, создающее помеху другим игрокам | Kick[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] созданием помехи считается уход в AFK на дороге, в дверном проёме, у метки вызова транспорта и т.п.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.08 | Аморал. действия ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.08 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.08.[/COLOR] Запрещена любая форма аморальных действий сексуального характера в сторону игроков | Jail 30 минут / Warn[BR][BR]• [COLOR=#FF0000]Исключение:[/COLOR] обоюдное согласие обеих сторон.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.09 | Слив склада ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.09 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.09.[/COLOR] Запрещено сливать склад фракции / семьи путем взятия большого количества ресурсов или превышая допустимый лимит, установленный лидером | Ban 15 - 30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] в описании семьи должны быть указаны условия взаимодействия со складом. Если лидер семьи предоставил неограниченный доступ к складу и забыл снять его, администрация не несет ответственности за возможные последствия. Жалобы по данному пункту правил принимаются только от лидера семьи.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] исключение всех или части игроков из состава семьи без ведома лидера также считается сливом.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.10 | Обман в /do ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.10 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.10.[/COLOR] Запрещено в любой форме обманывать в /do, даже если это в дальнейшем негативно скажется на Вашем игровом персонаже | Jail 30 минут / Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.11 | Фракцион.ТС в ЛЦ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 1.08 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.08.[/COLOR] Запрещено использование фракционного транспорта в личных целях | Jail 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.12 | Помеха блогерам ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.12 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.12.[/COLOR] Запрещена помеха в работе блогеров, стримеров (медиа лиц), которые находятся на официальном сотрудничестве с проектом | Ban 7 дней[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] спам в чат оскорблениями и провокационными сообщениями, мешая работе блогера в проведении трансляции и взаимодействии с аудиторией.[BR]• [COLOR=#FF0000]Пример:[/COLOR] игрок умышленно убивает стримера в игре, создавая помеху в процессе стрима.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.13 | DB ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.13 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.13.[/COLOR] Запрещен DB (DriveBy) — намеренное убийство / нанесение урона без веской IC причины на любом виде транспорта | Jail 60 минут[BR][BR]• [COLOR=#FF0000]Исключение:[/COLOR] разрешается на территории проведения мероприятия по захвату упавшего семейного контейнера.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.15 | TK ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.15 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.15.[/COLOR] Запрещен TK (Team Kill) — убийство члена своей или союзной фракции, организации без наличия какой-либо IC причины | Jail 60 минут / Warn (за два и более убийства)[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.16 | SK ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.16 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.16.[/COLOR] Запрещен SK (Spawn Kill) — убийство или нанесение урона на титульной территории любой фракции / организации, на месте появления игрока, а также на выходе из закрытых интерьеров и около них | Jail 60 минут / Warn (за два и более убийства)[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.18 | MG ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.18 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.18.[/COLOR] Запрещён MG (MetaGaming) — использование OOC-информации, которую ваш персонаж никак не мог получить в IC-процессе | Mute 30 минут[BR][BR]• [COLOR=#FF0000]Исключение:[/COLOR] За однократное использование знаков «?» или «!», «))», а также отдельных слов (например, «скин», «донат», «вирты» и др.) в IC-чате, наказание не применяется.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.19 | DM ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.19 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.19.[/COLOR] Запрещён DM (DeathMatch) — убийство или нанесение урона без веской IC-причины | Jail 90 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] разрешён ответный DM в целях защиты, обязательно иметь видеодоказательство в случае наказания администрацией, нанесение урона по транспорту также является нарушением данного пункта правил.[BR][BR]• [COLOR=#FF0000]Исключение:[/COLOR] конфликт между игроками в игровом процессе, территории криминальных организаций, согласованные дуэли между игроками (если они не создают помеху другим игрокам), зона повышенной криминальной активности[BR][BR]На территориях повышенной криминальной активности допускается DM без IC-причины, однако:[BR]- запрещено создавать помехи игрокам, не вовлечённым в конфликт;[BR]- запрещён целенаправленный урон случайным игрокам (в том числе проезжающим мимо);[BR]- администрация оставляет за собой право вводить дополнительные ограничения или полностью приостанавливать действие зоны при поступлении массовых жалоб или выявлении злоупотреблений.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.20 | Mass DM ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.20 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.20.[/COLOR] Запрещен Mass DM (Mass DeathMatch) — убийство или нанесение урона без веской IC причины трем игрокам и более | Warn / Ban 3 - 7 дней[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'nRP ВЧ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан за нарушение правил нападения на воинскую часть.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3]За нарушение правил нападения на Войсковую Часть выдаётся предупреждение | Jail 30 минут (NonRP нападение) / Warn (Для сотрудников ОПГ)[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Использование формы ВЧ (NonRP) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан за использование формы военного и путевого листа в личных целях.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3]Участникам криминальных организаций запрещено использовать форму военного и путевой лист в личных целях | Warn NonRP В/Ч[BR][BR]• Примечание: форма военного и путевой лист предназначены исключительно для угона камаза для материалов.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Нападение на ВЧ не через КПП ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан за нападение на воинскую часть не через КПП.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3]Нападение на военную часть разрешено через блокпост "КПП" с последовательностью взлома или взрыва стены, заранее подготовленным динамитом | Warn NonRP В/Ч[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.47 | nRP drive ФУРЫ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.47 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.47.[/COLOR] Запрещено передвигаться по полям на рабочем грузовом транспорте, если это не обусловлено игровым процессом данной работы | Jail 60 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] курьер ПВЗ, дальнобойщик и инкассатор не имеют права сокращать маршрут через поля. В случае, если на них совершено нападение, они могут использовать поле для попытки скрыться от преследования. Сотрудники МЧС имеют право передвигаться по полям при необходимости оперативного выполнения своих задач.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.52 | nRP аксессуары ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.52 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.52.[/COLOR] Запрещено неадекватное использование аксессуаров: их неестественное расположение (создающее непристойные образы) или чрезмерное увеличение размера, мешающее игровому процессу (огромные объекты, закрывающие персонажа) | Обнуление аксессуаров / обнуление аксессуаров + Jail 30 минут (при повторном нарушении)[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] слишком большие аксессуары на голове персонажа, имитация гитарой половых органов и тому подобное.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.21 | Багоюз / обход системы ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.21 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.21.[/COLOR] Запрещено пытаться обходить игровую систему или использовать любые баги сервера | Warn / Ban 15 - 30 дней / PermBan (по согласованию с ГА, ЗГА, руководством тех. специалистов)[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] под игровой системой подразумеваются функции и возможности, которые реализованы в игре для взаимодействия между игроками, а также взаимодействия игроков с функциями, у которых есть свое конкретное предназначение.[BR]• [COLOR=#FF0000]Пример:[/COLOR] аптечка предназначена для пополнения уровня здоровья, доступна всем игрокам по фиксированной цене в любом магазине. Но она не предназначена для перепродажи по завышенной цене для передачи виртуальной валюты между игроками; Аксессуары предназначены для украшения внешнего вида персонажа, не предназначены для передачи виртуальной валюты между игроками; Банк и личные счета, система трейда предназначены для передачи денежных средств между игроками; Транспортное средство предназначено для передвижения игроков, не предназначено для передачи денег тем или иным способом, включая обмен с завышенными доплатами.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] в зависимости от степени нарушения администратор может ограничиться выдачей предупреждения (warn) без применения блокировки. Каждая ситуация рассматривается индивидуально. При принятии решения администратор должен опираться на правила проекта и имеющиеся доказательства.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.22 | Стороннее ПО ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.22 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.22.[/COLOR] Запрещено хранить / использовать / распространять стороннее программное обеспечение или иные средства, позволяющие получить преимущество над другими игроками, включая макросы (в том числе с эмуляторов) | Ban 15–30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] запрещено внесение любых изменений в оригинальные файлы игры.[BR]• [COLOR=#FF0000]Исключение:[/COLOR] разрешено изменение шрифта, его размера и длины чата (кол-во строк).[BR]• [COLOR=#FF0000]Исключение:[/COLOR] блокировка за включённый счётчик FPS не выдаётся.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.23 | Сокрытие ошибок системы ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.23 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.23.[/COLOR] Запрещено скрывать от администрации ошибки игровых систем, а также распространять их игрокам | Ban 15 - 30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] игрок, зная об ошибке, дающей преимущество, при обращении администрации вводит её в заблуждение, чтобы сохранить ошибку в тайне.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.24 | Сокрытие нарушителей ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.24 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.24.[/COLOR] Запрещено скрывать от администрации нарушителей или злоумышленников | Ban 15 - 30 дней / PermBan + ЧС проекта[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.25 | Вред репутации проекта ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.25 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.25.[/COLOR] Запрещены попытки или действия, которые могут навредить репутации проекта | PermBan + ЧС проекта[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.26 | Вред ресурсам проекта ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.26 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.26.[/COLOR] Запрещено намеренно наносить вред ресурсам проекта (игровые серверы, форум, официальные Discord-серверы и так далее) | PermBan + ЧС проекта[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.27 | Слив инф адм ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.27 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.27.[/COLOR] Запрещено распространение информации и материалов, непосредственно связанных с деятельностью администрации проекта, которые могут повлиять на работу и систему администрации | PermBan + ЧС проекта[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] публикация внутренней переписки администрации, использование и распространение внутренней информации, распространение видеозаписей, а также другие аналогичные действия.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.28 | П/П/И/В ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.28 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.28.[/COLOR] Запрещена покупка/продажа внутриигровой валюты за реальные деньги в любом виде | PermBan с обнулением аккаунта + ЧС проекта[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] любые попытки купить или продать внутриигровую валюту, интересоваться этим у других игроков или обсуждать это – наказуемо.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] нельзя обменивать донат валюту (например, рубли, пополненные через сайт) на игровые ценности и наоборот.[BR]• [COLOR=#FF0000]Пример:[/COLOR] пополнение донат-счёта другого игрока в обмен на игровую валюту или другие ценности запрещено.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] продавать или обменивать игровые ценности, которые были куплены за донат-валюту, не запрещено.[BR]• [COLOR=#FF0000]Исключение:[/COLOR] покупка игровой валюты или ценностей через официальный сайт разрешена.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.30 | Ущерб эко ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.30 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.30.[/COLOR] Запрещено пытаться нанести ущерб экономике сервера | Ban 15 - 30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] имея достаточное количество денег и имущества игрок начинает раздавать денежные средства и имущество другим игрокам.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.32 | Обман адм ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.32 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.32.[/COLOR] Запрещено введение в заблуждение, обман администрации на всех ресурсах проекта | Ban 7 - 15 дней[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] подделка доказательств, искажение информации в свою пользу, предоставление неполной информации о ситуации.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] по решению руководства сервера может быть выдана перманентная блокировка как на аккаунт, с которого совершен обман, так и на все аккаунты нарушителя. | PermBan[BR]• [COLOR=#FF0000]Примечание:[/COLOR] за предоставление услуг по прохождению обзвонов на различные должности, а также за услуги, облегчающие процесс обзвона, может быть выдан чёрный список проекта | PermBan + ЧС проекта[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.33 | Пользование уязв. правил. ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.33 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.33.[/COLOR] Запрещено пользоваться уязвимостью правил | Ban 15 - 30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] игрок объясняет свою невиновность тем, что какой-либо пункт правил недостаточно расписан, но вина очевидна. Либо его действия формально не нарушают конкретного пункта, но всё же наносят ущерб другим игрокам или игровой системе.[BR]• [COLOR=#FF0000]Пример:[/COLOR] игрок сознательно берёт долг через трейд, не планируя его возвращать, считая, что по правилам это не считается долгом и наказания не будет.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.38 | Распр. личной инфо ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.38 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.38.[/COLOR] Запрещено распространять личную информацию игроков и их родственников | Ban 15 - 30 дней / PermBan + ЧС проекта[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] распространение личной информации пользователя без его согласия запрещено.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.39 | Злоуп. наруш. ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.39 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.39.[/COLOR] Злоупотребление нарушениями правил сервера | Ban 7 - 15 дней[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] неоднократное (от шести и более) нарушение правил серверов, которые были совершены за прошедшие 7 дней, с момента проверки истории наказаний игрока.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] наказания выданные за нарушения правил текстовых чатов, помеху (kick) не учитываются.[BR]• [COLOR=#FF0000]Исключение:[/COLOR] пункты правил: 2.54, 3.04 учитываются в качестве злоупотребления нарушениями правил серверов.[BR]• [COLOR=#FF0000]Пример:[/COLOR] было получено пять наказаний за DM, шестое будет злоупотреблением. Если было получено одно наказание за упоминание родных, два наказания за DB и два наказания за DM, следующее будет считаться злоупотреблением.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.40 | Оск проекта ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.40 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.40.[/COLOR] Запрещены совершенно любые деструктивные действия по отношению к проекту: неконструктивная критика, призывы покинуть проект, попытки нарушить развитие проекта или любые другие действия, способные привести к помехам в игровом процессе | Mute 300 минут / Ban 30 дней (Ban выдается по согласованию с главным администратором)[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.42 | Продажа аккаунта ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.42 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.42.[/COLOR] Попытка продажи любого игрового имущества или игрового аккаунта за реальные деньги | PermBan[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.43 | Продажа промокодов ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.43 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.43.[/COLOR] Запрещена продажа / обмен / покупка поощрительной составляющей от лица проекта, будь то бонус-код, либо промокод, который выдается безвозмездно игрокам в целях промоакций | Mute 120 Minuten[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.50 | Задержания в интерьерах ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.50 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.50.[/COLOR] Запрещены задержания, аресты, а также любые действия со стороны игроков, состоящих во фракциях, в интерьере аукциона, казино, а также во время системных мероприятий | Warn / Ban 10 дней[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] наказание в виде блокировки аккаунта выдается в том случае, если игрок из-за данного нарушения понес ущерб, например, потерял ставку в казино.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.53 | Нецензурное название семьи биз и др. ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.53 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.53.[/COLOR] Запрещено устанавливать названия для внутриигровых ценностей (семей, бизнесов, компаний и др.) с использованием нецензурной лексики, оскорблений, слов политической или религиозной направленности | Принудительная смена названия семьи / Ban 1 день / При повторном нарушении – обнуление бизнеса[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] к данному пункту также приравнивается использование названий, которые содержат: любые виды рекламы: названия букмекерских контор, казино и игорных платформ; бренды и сервисы: названия реально существующих корпораций и сервисов; наименования и обозначения («администрация», «администрация сервера», «admins team» и др.), которые могут вводить игроков в заблуждение и создавать видимость принадлежности к игровой администрации сервера.[BR]• [COLOR=#FF0000]Примечание:[/COLOR] администрация оставляет за собой право ограничивать упоминание любых организаций, если их деятельность связана с насилием, экстремизмом или может вызывать конфликты между игроками.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.55 | Багоюз аним ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.55 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.55.[/COLOR] Запрещается багоюз, связанный с анимацией в любых проявлениях | Jail 120 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] наказание применяется в случаях, когда, используя ошибку, игрок получает преимущество перед другими игроками.[BR]• [COLOR=#FF0000]Исключение:[/COLOR] разрешается использование сбива темпа стрельбы в войне за бизнес при согласии обеих сторон и с предварительным уведомлением следящего администратора в соответствующей беседе.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    // ========== ИГРОВЫЕ ЧАТЫ ==========
    { title: '━━━━━━━━━━━ 💬 ИГРОВЫЕ ЧАТЫ ━━━━━━━━━━━', isHeader: true },

    { title: '3.02 | Caps Lock ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.02 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.02.[/COLOR] Запрещено использование верхнего регистра (Caps Lock) при написании любого текста в любом чате | Mute 30 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] "ПрОдАм", "куплю МАШИНУ".[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.03 | Оскорбления OOC ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.03 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.03.[/COLOR] Любые формы оскорблений, издевательств, расизма, дискриминации, религиозной враждебности, сексизма в OOC чате запрещены | Mute 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.04 | Упом/оск РОД ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.04 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.04.[/COLOR] Запрещено оскорбление или косвенное упоминание родных вне зависимости от чата (IC или OOC) | Mute 300 минут / Ban 7 дней[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] термины «MQ», «rnq» расцениваются как упоминание родных.[BR]• [COLOR=#FF0000]Исключение:[/COLOR] если упоминание родных было совершено в ходе Role Play процесса и не содержало в себе прямого или завуалированного оскорбления.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.05 | Флуд ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.05 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.05.[/COLOR] Запрещен флуд — 3 и более повторяющихся сообщений от одного и того же игрока | Mute 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.06 | Злоуп. символами ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.06 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.06.[/COLOR] Запрещено злоупотребление знаков препинания и прочих символов | Mute 30 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] «???????», «!!!!!!!», «Дааааааааааааааааааааааа» и так далее.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.08 | Слив глоб. чатов ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.08 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.08.[/COLOR] Запрещены любые формы «слива» посредством использования глобальных чатов | PermBan[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.10 | Выдача себя за админа ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.10 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.10.[/COLOR] Запрещена выдача себя за администратора, если игрок таковым не является | Ban 7–15 дней + ЧС сервера[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] наказание за данное нарушение применяется в случае, если игрок, притворяясь администратором, пытается получить выгоду или преимущество в игровом процессе.[BR]• [COLOR=#FF0000]Пример:[/COLOR] игрок, представившись администратором, угрожает блокировкой аккаунта с целью снижения цены при покупке чего-либо.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.11 | Ввод в заблуждение ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.11 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.11.[/COLOR] Запрещено введение игроков проекта в заблуждение путем злоупотребления командами | Ban 15 - 30 дней / PermBan[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] /me чтобы поднять кошелек введите /pay 228 5000. Для продажи автомобиля введите /sellmycar id 2828 (счёт в банке) цена.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.12 | ОФФТОП в реп ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.12 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.12.[/COLOR] Запрещено подавать репорт, написанный транслитом, с сообщением не по теме (Offtop), с включённым Caps Lock, с использованием нецензурной брани, и повторять обращение (если ответ уже был дан ранее) | Report Mute 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.14 | Музыка в Voice ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.14 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.14.[/COLOR] Запрещено включать музыку в Voice Chat | Mute 60 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.16 | Шум в voice ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.16 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.16.[/COLOR] Запрещено создавать посторонние шумы или звуки | Устное предупреждение / Mute 30 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] посторонние звуки на фоне речи, мешающие взаимодействию игроков посредством голосового чата. Сильное искажение звука, исходящее из микрофона. Намеренно портить игру другим игрокам (кричать, перебивать).[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.18 | Политика/религия ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.18 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.18.[/COLOR] Запрещены любые споры, конфликты и обсуждения на политические, религиозные, расовые и национальные темы, а также провокация игроков к коллективному флуду и токсичным беспорядкам в любом из чатов | Mute 180 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.19 | Софт для голоса ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.19 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.19.[/COLOR] Запрещено использование сторонних программ для изменения голоса | Mute 60 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.20 | Транслит ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.20 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.20.[/COLOR] Запрещено использование транслита в любом из чатов | Mute 30 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] «Privet», «Kak dela», «Narmalna».[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.22 | Объявления в гос. орг ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.22 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.22.[/COLOR] Запрещено публиковать любые объявления в помещениях государственных организаций вне зависимости от чата (IC или OOC) | Mute 30 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] в помещении центральной больницы писать в чат: "Продам эксклюзивную шапку дешево!!!"[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.24 | Оскорбление (Токсик) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.24 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.24.[/COLOR] Запрещено токсичное поведение в IC чате направленное на унижение чести и достоинства личности игрока. В частности, запрещены оскорбления, затрагивающие половую принадлежность, физические или речевые особенности, в том числе в завуалированной форме | Устное предупреждение / Mute 30 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] токсичным поведением считается если оно: носит навязчивый и регулярный характер (не разовая реплика, а поток оскорблений); не обусловлено игровым процессом (не имеет IC-логики или сильно выходит за её рамки); сопровождается обильным использованием нецензурной лексики; направлено на унижение личности, а не отыгрыш ситуации; продолжается после реакции/предупреждения со стороны других игроков или администрации; создает дискомфорт и мешают игровому процессу окружающих.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.23 | Мат в VIP чат ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.23 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.23.[/COLOR] Запрещено использование нецензурных слов, в том числе завуалированных и литературных в VIP чате | Mute 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.31 | Реклама ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.31 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.31.[/COLOR] Запрещено рекламировать на серверах любые проекты, серверы, сайты, сторонние Discord-серверы, YouTube-каналы и тому подобное | Ban 7 дней / PermBan[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] если игрок не использует глобальный чат, чтобы дать свои контактные данные для связи, это не будет являться рекламой.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.35 | Конфликты ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.35 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.35.[/COLOR] На игровых серверах запрещено устраивать IC и OOC конфликты на почве разногласия о национальности и / или религии совершенно в любом формате | Mute 120 минут / Ban 7 дней[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.37 | OOC угрозы ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.37 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.37.[/COLOR] Запрещены OOC-угрозы, в том числе и завуалированные, а также угрозы наказанием со стороны администрации | Mute 120 минут / Ban 7 - 15 дней[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] блокировка аккаунта выдаётся в случае, если есть прямые угрозы жизни, здоровью игрока или его близким. По решению главного администратора может быть выдана перманентная блокировка.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.54 | Оск адм ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.54 общих правил проекта.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.54.[/COLOR] Запрещено неуважительное обращение, оскорбление, неадекватное поведение, угрозы в любом их проявлении по отношению к администрации в любом из чатов | Mute 180 / 300 минут (при повторном нарушении)[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] оформление жалобы в игре с текстом: «Идиоты, когда работать будете?», «Ждите снятия клоуны. Меня тут ДБшат, я 3 жалобы уже подал!!!!!!!!», «МОЗГИ ВКЛЮЧИТЕ, Я УВОЛЮ ВАС ЩА» и аналогичные ситуации, а также при взаимодействии с другими игроками.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    // ========== ПРАВИЛА ГОСС ==========
    { title: '━━━━━━━━━━━ 🏛️ ПРАВИЛА ГОСС ━━━━━━━━━━━', isHeader: true },

    { title: '1.07 | Работа в форме ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 1.07 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.07.[/COLOR] Всем сотрудникам государственных организаций запрещено выполнять работы где-либо в форме, принадлежащей своей фракции | Jail 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '1.11 | Урон на терр. организации ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 1.11 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.11.[/COLOR] Всем силовым структурам запрещено наносить урон без IC причины на территории своей организации | Jail 60 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] За нарушение Mass DM игроку выдается предупреждение | Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '1.13 | Б/у, казино в форме госс ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 1.13 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.13.[/COLOR] Запрещено находиться в форме внутри казино, участвовать в битве за контейнеры, участвовать в семейных активностях, находится на Б/У рынке с целью покупки или продажи авто, находится на аукционе с целью покупки или продажи лота | Jail 30 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] Семейные активности — захват семейного контейнера, битва за территорию, битва семей[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] за участие в семейных активностях в форме организации, игроку по решению администрации может быть выдано предупреждение | Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '1.14 | Задерж до БВ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 1.14 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.14.[/COLOR] Сотрудникам правоохранительных органов запрещается задерживать состав участников войны за бизнес за 10 минут непосредственно до самого начала бизвара | Jail 30 Minuten[BR][BR]• [COLOR=#FF0000]Исключение:[/COLOR] в случае, если состав участников войны за бизнес первый начал совершать действия, которые нарушают закон.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '1.16 | Территория ОПГ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 1.16 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.16.[/COLOR] Игроки, состоящие в силовых структурах, не имеют права находиться и открывать огонь на территории ОПГ с целью поимки или ареста преступника вне проведения облавы | Warn[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] территория ОПГ — это место, где находятся автопарк криминальной организации и её штаб со складом.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.02 | Урон вне воинской части ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.02 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.02.[/COLOR] Наносить урон игрокам, которые находятся вне территории воинской части, запрещено | Jail 60 минут[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] За нарушение Mass DM игроку выдается предупреждение | Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '2.03 | Закрытие метки сбора ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 2.03 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.03.[/COLOR] Запрещено закрывать метку сбора автомобилями, с целью сохранения материалов на складе | Jail 30 минут[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '3.01 | Адвокат вне комнаты ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 3.01 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.01.[/COLOR] Запрещено оказывать услуги адвоката на территории ФСИН находясь вне комнаты свиданий | Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '4.01 | Редактирование обьяв (НПРО) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 4.01 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]4.01.[/COLOR] Запрещено редактирование объявлений, не соответствующих ПРО | Mute 30 минут[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] игрок отправил одно слово, а редактор вставил полноценное объявление.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '4.02 | Проведение эфиров ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 4.02 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]4.02.[/COLOR] Запрещено проведение эфиров, не соответствующих игровым правилам и логике | Mute 30 Minuten[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '4.03 | Реклама промокодов ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 4.03 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]4.03.[/COLOR] Запрещена реклама промокодов в объявлениях | Ban 30 дней[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '4.04 | Редакт обьяв в ЛЦ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 4.04 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]4.04.[/COLOR] Запрещено редактировать поданные объявления в личных целях заменяя текст объявления на несоответствующий отправленному игроком | Ban 7 дней + ЧС организации[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '5.01 | Оружие в рабочей форме ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 5.01 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]5.01.[/COLOR] Запрещено использование оружия в рабочей форме | Jail 30 минут[BR][BR]• [COLOR=#FF0000]Исключение:[/COLOR] защита в целях самообороны, обязательно иметь видео доказательство в случае наказания администрации.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '5.02 | Ввод в заблуждение ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 5.02 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]5.02.[/COLOR] Запрещено вводить в заблуждение игроков, путем злоупотребления фракционными командами | Ban 3-5 дней + ЧС организации[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] Игрок обращается к сотруднику больницы с просьбой о лечении. Сотрудник применяет команду лечения, а затем выполняет команду для смены пола.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '6.02 | Розыск без IC причины ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 6.02 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]6.02.[/COLOR] Запрещено выдавать розыск без IC причины | Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '6.03 | nRP поведение ГОСС ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 6.03 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]6.03.[/COLOR] Запрещено nRP поведение | Warn[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] поведение, не соответствующее сотруднику УМВД.[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR][BR]- открытие огня по игрокам без причины,[BR]- расстрел машин без причины,[BR]- нарушение ПДД без причины,[BR]- сотрудник на служебном транспорте кричит о наборе в свою семью на спавне,[BR]- сотрудник с целью облегчить процесс конвоирования, убивает преступника в наручниках.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: '7.02 | Розыск/штраф без IC причины ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Игрок будет наказан по пункту 7.02 общих правил государственных организаций.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]7.02.[/COLOR] Запрещено выдавать розыск, штраф без IC причины | Warn[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    // ========== РП БИОГРАФИИ НА ДОПОЛНЕНИЕ ==========
    { title: '━━━━━━━━━━━ 📖 РП БИОГРАФИИ НА ДОПОЛНЕНИЕ ━━━━━━━━━━━', isHeader: true },

    { title: 'Нет фото ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В вашей РП биографии отсутствуют фото и иные материалы, относящиеся к истории Вашего персонажа.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.7.[/COLOR] В биографии должны присутствовать фотографии и иные материалы, относящиеся к истории Вашего персонажа.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано по причине: отсутствуют фотографии/материалы.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Ошибки ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В Вашей РП биографии присутствуют грамматические ошибки.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано по причине: грамматические ошибки.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ОБЪЕМ ИНФ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша РП биография имеет не соответствующий объем информации.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.9.[/COLOR] Минимальный объём RP биографии — 200 слов, максимальный — 600.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано по причине: некорректный объём биографии.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ЗАГОЛОВОК ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Заголовок Вашей РП Биографии не соответствует правилам подачи.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.1.[/COLOR] Заголовок RP биографии должен быть составлен по следующей форме: Биография | Nick_Name[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано по причине: некорректный заголовок.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== РП БИОГРАФИИ ==========
    { title: '━━━━━━━━━━━ 📖 РП БИОГРАФИИ ━━━━━━━━━━━', isHeader: true },

    { title: 'nRP NickName ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
NickName Вашего персонажа не является RP ником.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Биография одобрена ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша РП биография одобрена.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: false, needPin: false },

    { title: 'Биография не по форме ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша РП биография составлена не по форме.[BR][BR]
Создайте новую Биографию по форме.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3]Имя и фамилия персонажа:[BR]Укажите полное имя (можно придумать необычное, но реалистичное).[BR]Пол:[BR]Мужской / Женский.[BR]Возраст:[BR]Реалистичный возраст, соответствующий опыту и занятиям персонажа.[BR]Национальность:[BR]Укажите страну или народ, к которому принадлежит персонаж.[BR]Образование:[BR]Опишите, где и чему учился персонаж: школа, колледж, университет, курсы или самообразование.[BR]Описание внешности:[BR]Рост, телосложение, цвет волос, глаз, особенности (шрамы, татуировки, манера одеваться).[BR]Характер:[BR]Опишите сильные и слабые стороны, темперамент, привычки.[BR]Пример: общительный и открытый, но быстро вспыхивает; спокойный и расчётливый, склонен к упрямству.[BR]Детство:[BR]Кратко опишите семью, условия жизни, важные события в ранние годы (бедность, переезд, утрата, дружба).[BR]Настоящее время:[BR]Чем персонаж занимается сейчас: работа, место жительства, социальный статус, круг общения.[BR]Итог:[BR]Опишите, какие качества и цели сформировались у персонажа после всех событий. Это подводит итог всей биографии.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Заголовок не по форме ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Заголовок Вашей РП Биографии не соответствует правилам подачи.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.1.[/COLOR] Заголовок RP биографии должен быть составлен по следующей форме: Биография | Nick_Name[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Мало информации ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В Вашей РП биографии недостаточно информации.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Ошибки в биографии ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В биографии содержится много грамматических ошибок.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Объем текста ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша РП биография имеет не соответствующий объем информации.[BR][BR]
Доведите объем до требуемого (200-600 слов)[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.9.[/COLOR] Минимальный объём RP биографии — 200 слов, максимальный — 600.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Логические ошибки ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Содержание биографии имеет логические противоречия.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.10.[/COLOR] В биографии не должно быть логических противоречий.[BR]Пример: в пункте «Возраст» Вы указываете, что Вам 16 лет, а дальше описываете, что окончили университет, открыли свой бизнес и зарабатываете миллионы рублей.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Суперспособности ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Вы присвоили своему персонажу супер-способности.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Копипаст (био) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша РП биография скопирована у другого пользователя.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.4.[/COLOR] Запрещено копировать чужие RP биографии.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Неадекватная биография ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В биографии присутствует нецензурная брань или оскорбления.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Повтор (биография) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ответ был дан в предыдущей теме.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ШРИФТ/РАЗМЕР ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша РП биография отказана по пункту 1.6.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.6.[/COLOR] Шрифт биографии должен быть Times New Roman либо Verdana, минимальный размер — 15.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.BIOGRAPHY}]Правила составления РП биографии[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== RP СИТУАЦИИ ==========
    { title: '━━━━━━━━━━━ 🎭 RP СИТУАЦИИ ━━━━━━━━━━━', isHeader: true },

    { title: 'Одобрено ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша RP ситуация одобрена.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Невнутриигр инфо ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.1.[/COLOR] В RP ситуации должна быть отражена только внутриигровая информация.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Не по форме (сит) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша RP ситуация составлена не по форме.[BR][BR]
Создайте новую RP ситуацию по форме.[BR][BR]
Форма подачи RP ситуации:[BR]
1. Название:[BR]
2. Пролог: (введение / предыстория)[BR]
3. Сюжет: (основная часть RP ситуации)[BR]
4. Эпилог: (заключение / итоги)[BR]
5. Ссылка на исходные материалы с отыгровками:[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Заголовок не по форме (сит) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.5.[/COLOR] Название темы с RP ситуацией оформляется по форме: [Краткое название события] Событие[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] [Катастрофа] Взрыв на химическом заводе[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'НА ФОТО ООС ИНФО ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.7.[/COLOR] Скриншоты не должны содержать OOC-информацию и интерфейс, кроме того, который нельзя убрать системно.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'НЕТ ССЫЛОК НА МАТЕРИАЛЫ C RP СИТ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.8.[/COLOR] В конце RP ситуации игрок должен предоставить ссылку на исходные материалы, где видны RP отыгровки.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Шрифт/размер (сит) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.9.[/COLOR] RP ситуация должна быть читабельной. Минимальный размер шрифта — 15. Разрешенные шрифты: Verdana, Times New Roman.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'КОПИПАСТ (сит) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.10.[/COLOR] Запрещено копировать чужие RP ситуации[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ИГРОК ОШИБСЯ РАЗДЕЛОМ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша тема не относится к данному разделу.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Неадекватная ситуация (сит) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В Вашей RP ситуации присутствует нецензурная брань или оскорбления.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.11.[/COLOR] При составлении RP ситуации запрещено нарушать правила форума.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.RP_SITUATION}]Правила составления RP ситуации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ПОВТОР (сит) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ответ был дан в предыдущей теме.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== НЕОФИЦИАЛЬНЫЕ РП ОРГАНИЗАЦИИ ==========
    { title: '━━━━━━━━━━━ 🏢 НЕОФИЦИАЛЬНЫЕ РП ОРГАНИЗАЦИИ ━━━━━━━━━━━', isHeader: true },

    { title: 'Нет активности (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша неофициальная RP организация закрыта из-за длительного отсутствия активности.[BR][BR]
Закрыто.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Одобрено (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша неофициальная RP организация одобрена.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.2.[/COLOR] После одобрения организация получает собственную тему на форуме, которая остаётся открытой. Лидер обязан публиковать отчёты о её деятельности.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] если в течение недели в теме не будет сообщений от лидера, организация считается распущенной, а тема закрывается.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Меньше 3х чел ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша неофициальная RP организация отказана. Минимальный состав — 3 человека.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'РОД ДЕЯТ/ИСТОРИЯ ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша неофициальная RP организация отказана. Организация должна иметь чёткий род деятельности и свою историю.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'ОШИБКИ (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша неофициальная RP организация отказана. Описание должно быть составлено грамотно и читабельно, с соблюдением норм русского языка.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Копипаст (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.5.[/COLOR] Запрещено копировать чужие неофициальные RP организации, а также воссоздавать собственные ранее созданные неофициальные RP организации, которые были распущены.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Заголовок не по форме (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.8.[/COLOR] Название темы должно быть оформлено по шаблону: Неофициальная RP организация [Название][/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Организация в форме ГОСС ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.6.[/COLOR] Запрещено создавать организации в форме государственных фракций.[BR][BR]• [COLOR=#FF0000]Пример:[/COLOR] неофициальная RP организация «Росгвардия».[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Отсутствуют фото (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.10.[/COLOR] Заявка на организацию должна сопровождаться фото- или видеоматериалами.[BR][BR]• [COLOR=#FF0000]Примечание:[/COLOR] скриншоты не должны содержать OOC-информацию и интерфейс (кроме тех элементов, которые невозможно убрать системно).[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Неадекватная организация ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
В Вашей неофициальной RP организации присутствует нецензурная брань и оскорбления, что нарушает правила форума.[BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]1.4.[/COLOR] При составлении заявки запрещено нарушать правила форума.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
❗[URL=${RULES_LINKS.UNOFF_ORG}]Правила создания неофициальной RP организации[/URL]❗[BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'OFFTOP (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ваша тема не относится к данному разделу.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    { title: 'Повтор (орг) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
Ответ был дан в предыдущей теме.[BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#FF0000]Отказано, закрыто[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.UNACCEPT, needClose: true, needPin: false },

    // ========== ПРАВИЛА ФОРУМА ==========
    { title: '━━━━━━━━━━━ 📜 ПРАВИЛА ФОРУМА ━━━━━━━━━━━', isHeader: true },

    { title: 'Неадекватное поведение (ф) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.02.[/COLOR] Запрещено неадекватное поведение в любой возможной форме, от оскорблений простых пользователей, до оскорбления администрации или других членов команды проекта.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Травля пользователя ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.03.[/COLOR] Запрещена массовая травля, то есть агрессивное преследование одного из пользователей данного форума.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Провокация/розжиг конфликта ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.04.[/COLOR] Запрещены латентные, то есть скрытные (завуалированные), саркастические сообщения/действия, созданные в целях оскорбления того или иного лица, либо для его провокации и дальнейшего розжига конфликта.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Реклама (ф) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.05.[/COLOR] Запрещена совершенно любая реклама любого направления.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: '18+ контент ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.06.[/COLOR] Запрещено размещение любого возрастного контента, которые несут в себе интимный, либо насильственный характер, также фотографии содержащие в себе шок-контент, на примере расчленения и тому подобного.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'FLOOD/OFFTOP (ф) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.07.[/COLOR] Запрещено флудить, оффтопить во всех разделах которые имеют строгое назначение.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Религия/политика (ф) ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.09.[/COLOR] Запрещены споры на тему религии/политики.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Помеха развитию проекта ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.14.[/COLOR] Запрещены деструктивные действия по отношению к проекту: неконструктивная критика, призывы покинуть проект, попытки нарушить развитие проекта или любые другие действия, способные привести к помехам в игровом процессе.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Злоупотребление капсом/транслитом ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]2.17.[/COLOR] Запрещено злоупотребление CapsLockoм или транслитом.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    { title: 'Бессмысленный никнейм ✈️', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[JUSTIFY][QUOTE][B][FONT=Verdana][SIZE=3][COLOR=#FF0000]3.02.[/COLOR] Запрещено регистрировать аккаунты с бессмысленными никнеймами и содержащие нецензурные выражения.[/SIZE][/FONT][/B][/QUOTE][/JUSTIFY][BR][BR]
[IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][BR][BR]
[COLOR=#00AA00]Одобрено[/COLOR][BR][BR]
[COLOR=#FFFFFF]Приятной игры[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: PREFIX.ACCEPT, needClose: true, needPin: false },

    // ========== ЗКА+ / ЗГА ==========
    { title: '━━━━━━━━━━━ ⭐ ЗКА+ / ЗГА ━━━━━━━━━━━', isHeader: true },

    { title: 'Не по теме раздела', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]Ваше обращение не относится к данному разделу.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Пожалуйста, создайте тему в соответствующем разделе.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Не по форме', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]Жалоба оформлена не по форме.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Ознакомьтесь с правилами раздела и создайте тему заново.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Нет /time', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]В доказательствах отсутствует команда /time.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Добавьте скриншот с /time и создайте тему повторно.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'От 3-го лица', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]Жалоба написана от третьего лица.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Опишите ситуацию от первого лица и создайте тему заново.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Док-ва не работают', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]Предоставленные доказательства не воспроизводятся.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Загрузите рабочие доказательства и создайте тему повторно.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Отсутствуют док-ва', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]К жалобе не приложены доказательства.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Добавьте доказательства и создайте тему заново.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Прошло 48 часов', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]С момента нарушения прошло более 48 часов.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Жалоба не подлежит рассмотрению.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Наказание верное', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#00AA00]Наказание выдано верно.[/COLOR][BR][BR]
[COLOR=#FFFFFF]Оснований для снятия нет.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Нет нарушений', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#00AA00]Нарушений со стороны игрока не выявлено.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Наказание по ошибке', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#00AA00]Наказание выдано по ошибке и будет снято.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Передано ГА', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FFA500]Ваше обращение передано Главному Администратору.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: false, needPin: true },

    { title: 'Одобрено (Снято)', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#00AA00]Наказание снято.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false },

    { title: 'Отказано', content: `
[CENTER][SIZE=4][FONT=Verdana]
[COLOR=#FFFFFF]{{greeting}}, уважаемый(ая) {{user.mention}}.[/COLOR][BR][BR]
[COLOR=#FF5555]В удовлетворении отказано.[/COLOR][BR][BR]
С уважением, [COLOR=#FF0000]администрация сервера[/COLOR]
[/FONT][/SIZE][/CENTER]
`, autoSend: true, prefixId: null, needClose: true, needPin: false }


];

  // ==================== ГРУППИРОВКА ОРИГИНАЛЬНЫХ КНОПОК ====================
  function buildGroups() {
    const groups = [];
    let current = null;
    buttons.forEach(function (btn, idx) {
      if (btn.isHeader) {
        current = {
          header: btn.title.replace(/━+/g, "").trim(),
          items: []
        };
        groups.push(current);
      } else if (current) {
        btn._idx = idx;
        current.items.push(btn);
      } else {
        // stray
        if (!groups.length) {
          groups.push({ header: "Прочее", items: [] });
          current = groups[0];
        }
        btn._idx = idx;
        current.items.push(btn);
      }
    });
    return groups;
  }

  const GROUPS = buildGroups();

  // Маппинг заголовков оригинала → категории нового меню
  const CAT_MAP = {
    "👋 ПРИВЕТСТВИЕ": "system",
    "🔄 ПЕРЕНАПРАВИТЬ В ДРУГИЕ РАЗДЕЛЫ": "complaints",
    "👥 ЖАЛОБЫ НА АДМИНИСТРАЦИЮ": "complaints_adm",
    "⚖️ ОБЖАЛОВАНИЯ": "complaints",
    "👥 ЖАЛОБЫ НА ИГРОКОВ": "complaints",
    "📷 ПРОБЛЕМЫ С ДОК-ВАМИ": "complaints",
    "⏱️ ТАЙМ-КОДЫ": "complaints",
    "🎭 ROLEPLAY": "gameplay",
    "💬 ИГРОВЫЕ ЧАТЫ": "chat",
    "🏛️ ПРАВИЛА ГОСС": "admin",
    "📖 РП БИОГРАФИИ НА ДОПОЛНЕНИЕ": "rp_bio",
    "📖 РП БИОГРАФИИ": "rp_bio",
    "🎭 RP СИТУАЦИИ": "rp_bio",
    "🏢 НЕОФИЦИАЛЬНЫЕ РП ОРГАНИЗАЦИИ": "rp_bio",
    "📜 ПРАВИЛА ФОРУМА": "rules",
    "⭐ ЗКА+ / ЗГА": "zka"
  };

  // ==================== STORAGE ====================
  const STORAGE_KEY = "km_mod_v2";
  const DEFAULTS = {
    signature: "[F] by K.Mansory",
    cmd: {
      mute: "/mute {id} {time} {reason} {sig}",
      jail: "/jail {id} {time} {reason} {sig}",
      ban: "/ban {id} {time} {reason} {sig}",
      permb: "/permban {id} {reason} {sig}",
      kick: "/kick {id} {reason} {sig}",
      warn: "/warn {id} {reason} {sig}",
      reportmute: "/reportmute {id} {time} {reason} {sig}"
    },
    frequent: [
      { label: "Mute 30", type: "mute", time: 30 },
      { label: "Mute 60", type: "mute", time: 60 },
      { label: "Mute 120", type: "mute", time: 120 },
      { label: "Mute 180", type: "mute", time: 180 },
      { label: "Mute 300", type: "mute", time: 300 },
      { label: "Jail 30", type: "jail", time: 30 },
      { label: "Jail 60", type: "jail", time: 60 },
      { label: "Jail 90", type: "jail", time: 90 },
      { label: "Jail 120", type: "jail", time: 120 },
      { label: "Warn", type: "warn", time: 0 },
      { label: "Ban 3", type: "ban", time: 3 },
      { label: "Ban 7", type: "ban", time: 7 },
      { label: "Ban 15", type: "ban", time: 15 },
      { label: "Ban 30", type: "ban", time: 30 },
      { label: "PermBan", type: "permb", time: 0 },
      { label: "Kick", type: "kick", time: 0 },
      { label: "ReportMute 30", type: "reportmute", time: 30 }
    ],
    favorites: [],
    recent: []
  };

  function loadS() {
    try {
      const r = localStorage.getItem(STORAGE_KEY);
      if (r) return Object.assign({}, DEFAULTS, JSON.parse(r));
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
  function saveS(s) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  let S = loadS();

  // ==================== ПРАВИЛА → ВАРИАНТЫ НАКАЗАНИЙ ====================
  const PUNISH = {
    "2.01": [{ l: "nRP поведение", t: "jail", time: 30, r: "nRP поведение" }],
    "2.02": [
      { l: "Уход от RP (Jail)", t: "jail", time: 30, r: "Уход от RP" },
      { l: "Уход от RP (Warn)", t: "warn", time: 0, r: "Уход от RP" },
      { l: "Повтор — Ban 3", t: "ban", time: 3, r: "Уход от RP (повтор)" }
    ],
    "2.03": [{ l: "NonRP Drive", t: "jail", time: 30, r: "NonRP Drive" }],
    "2.04": [{ l: "Помеха игр. процессу", t: "ban", time: 3, r: "Помеха игр. процессу" }],
    "2.05": [
      { l: "NonRP обман (PermBan)", t: "permb", time: 0, r: "NonRP обман" },
      { l: "Попытка NonRP обмана (Ban 15)", t: "ban", time: 15, r: "Попытка NonRP обмана" }
    ],
    "2.07": [{ l: "AFK с помехой", t: "kick", time: 0, r: "AFK с помехой" }],
    "2.08": [
      { l: "Сексуальные действия (Jail)", t: "jail", time: 30, r: "Сексуальные действия" },
      { l: "Сексуальные действия (Warn)", t: "warn", time: 0, r: "Сексуальные действия" }
    ],
    "2.09": [
      { l: "Слив склада Ban 15", t: "ban", time: 15, r: "Слив склада" },
      { l: "Слив склада Ban 30", t: "ban", time: 30, r: "Слив склада" },
      { l: "Слив склада PermBan", t: "permb", time: 0, r: "Слив склада" }
    ],
    "2.10": [
      { l: "Ложь в /do (Jail)", t: "jail", time: 30, r: "Ложь в /do" },
      { l: "Ложь в /do (Warn)", t: "warn", time: 0, r: "Ложь в /do" }
    ],
    "2.11": [{ l: "Фракц. ТС", t: "jail", time: 30, r: "Личное использование фракц. ТС" }],
    "2.12": [{ l: "Помеха блогерам", t: "ban", time: 7, r: "Помеха блогерам/стримерам" }],
    "2.13": [{ l: "DB", t: "jail", time: 60, r: "DB" }],
    "2.15": [
      { l: "TK Jail", t: "jail", time: 60, r: "TK" },
      { l: "TK 2+ Warn", t: "warn", time: 0, r: "TK" }
    ],
    "2.16": [
      { l: "SK Jail", t: "jail", time: 60, r: "SK" },
      { l: "SK 2+ Warn", t: "warn", time: 0, r: "SK" }
    ],
    "2.18": [{ l: "MG", t: "mute", time: 30, r: "MG" }],
    "2.19": [
      { l: "DM", t: "jail", time: 90, r: "DM" },
      { l: "Системный DM (Ban 3)", t: "ban", time: 3, r: "Системный DM" }
    ],
    "2.20": [
      { l: "Mass DM Warn", t: "warn", time: 0, r: "Mass DM" },
      { l: "Mass DM Ban 3", t: "ban", time: 3, r: "Mass DM" },
      { l: "Mass DM Ban 7", t: "ban", time: 7, r: "Mass DM" }
    ],
    "2.21": [
      { l: "Багоюз / обход системы Ban 15", t: "ban", time: 15, r: "Багоюз" },
      { l: "Багоюз / обход системы Ban 30", t: "ban", time: 30, r: "Багоюз" },
      { l: "Багоюз / обход системы PermBan", t: "permb", time: 0, r: "Багоюз" }
    ],
    "2.22": [
      { l: "Стороннее ПО Ban 15", t: "ban", time: 15, r: "Стороннее ПО" },
      { l: "Стороннее ПО Ban 30", t: "ban", time: 30, r: "Стороннее ПО" },
      { l: "Стороннее ПО PermBan", t: "permb", time: 0, r: "Стороннее ПО" }
    ],
    "2.23": [
      { l: "Сокрытие ошибок Ban 15", t: "ban", time: 15, r: "Сокрытие ошибок системы" },
      { l: "Сокрытие ошибок Ban 30", t: "ban", time: 30, r: "Сокрытие ошибок системы" },
      { l: "Сокрытие ошибок PermBan", t: "permb", time: 0, r: "Сокрытие ошибок системы" }
    ],
    "2.54": [
      { l: "Оск. администрации Mute 180", t: "mute", time: 180, r: "Оск. администрации" },
      { l: "Оск. администрации Mute 300", t: "mute", time: 300, r: "Оск. администрации" }
    ],
    "3.02": [{ l: "Caps", t: "mute", time: 30, r: "Caps" }],
    "3.03": [{ l: "OOC оскорбление", t: "mute", time: 30, r: "OOC оскорбление" }],
    "3.04": [
      { l: "Упоминание родных", t: "mute", time: 300, r: "Упом. родных" },
      { l: "Оскорбление родных", t: "ban", time: 7, r: "Оск. родных" }
    ],
    "3.05": [{ l: "Flood", t: "mute", time: 30, r: "Flood" }],
    "3.06": [{ l: "Злоуп. пунктуацией", t: "mute", time: 30, r: "Злоупотребление пунктуацией" }],
    "3.08": [{ l: "Слив глоб. чат", t: "permb", time: 0, r: "Слив в глобальный чат" }],
    "3.10": [
      { l: "Выдача за админа Ban 7", t: "ban", time: 7, r: "Представление себя администратором" },
      { l: "Выдача за админа Ban 15", t: "ban", time: 15, r: "Представление себя администратором" }
    ],
    "3.11": [
      { l: "Обман командами Ban 15", t: "ban", time: 15, r: "Введение в заблуждение через команды" },
      { l: "Обман командами PermBan", t: "permb", time: 0, r: "Введение в заблуждение через команды" }
    ],
    "3.12": [{ l: "Неправильная форма /report", t: "reportmute", time: 30, r: "Неправильная форма жалобы" }],
    "3.14": [{ l: "Музыка в Voice", t: "mute", time: 60, r: "Музыка в голосовом" }],
    "3.16": [
      { l: "Шум (пред.)", t: "warn", time: 0, r: "Шум" },
      { l: "Шум Mute 30", t: "mute", time: 30, r: "Шум" }
    ],
    "3.18": [{ l: "Политика/религия", t: "mute", time: 180, r: "Политика/религия/расовые конфликты" }],
    "3.19": [{ l: "Voice changer", t: "mute", time: 60, r: "Voice changer" }],
    "3.20": [{ l: "Транслит", t: "mute", time: 30, r: "Транслит" }],
    "3.21": [{ l: "Реклама промокода", t: "ban", time: 15, r: "Реклама промокода" }],
    "3.22": [{ l: "Реклама в гос. интерьере", t: "mute", time: 30, r: "Реклама в интерьере гос. орг." }],
    "3.23": [{ l: "Мат в VIP", t: "mute", time: 30, r: "Мат в VIP-чате" }],
    "3.24": [
      { l: "Токсичное IC (пред.)", t: "warn", time: 0, r: "Токсичное IC-поведение" },
      { l: "Токсичное IC Mute 30", t: "mute", time: 30, r: "Токсичное IC-поведение" }
    ]
  };

  function detectRule(title) {
    const m = title.match(/(\d+\.\d+)/);
    return m ? m[1] : null;
  }

  // ==================== UTILS ====================
  // Диагностическое синхронное копирование (iPhone Safari + userscript).
  // Без Promise / setTimeout — иначе Safari теряет user gesture.
  function copyPunishmentCommand(text, sourceLabel) {
    sourceLabel = sourceLabel || "unknown";
    console.log("[BR COPY] ===== START (" + sourceLabel + ") =====");
    console.log("[BR COPY] FINAL TEXT:", JSON.stringify(text));

    if (!text) {
      alert("❌ Пустая команда");
      return false;
    }

    var gmOk = false;
    var execOk = false;
    var clipOk = false;

    // 1) Clipboard API — на iOS работает по жесту пользователя
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(text).then(function () {
          console.log("[BR COPY] clipboard.writeText OK");
        }).catch(function (e) {
          console.log("[BR COPY] clipboard.writeText fail", e);
        });
        clipOk = true;
      } catch (e) { console.log("[BR COPY] clipboard throw", e); }
    }

    // 2) GM_setClipboard
    if (typeof GM_setClipboard === "function") {
      try { GM_setClipboard(text, "text"); gmOk = true; }
      catch (e) { try { GM_setClipboard(text); gmOk = true; } catch (e2) {} }
    }

    // 3) execCommand — без фокуса на видимое поле, чтобы не зумить
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;border:none;padding:0;margin:0;z-index:-1;";
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      if (ta.setSelectionRange) ta.setSelectionRange(0, text.length);
      execOk = !!document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e3) { console.error("[BR COPY] fallback", e3); }

    console.log("[BR COPY] RESULT: clip=", clipOk, "gm=", gmOk, "exec=", execOk);

    if (clipOk || gmOk || execOk) {
      alert("✅ Скопировано:\n" + text);
      return true;
    }

    alert("❌ Не удалось скопировать. Текст:\n" + text);
    return false;
  }

  function addRecent(item) {
    var id = item._idx != null ? "i" + item._idx : item.title;
    S.recent = S.recent.filter(function (r) { return r.id !== id; });
    S.recent.unshift({ id: id, title: item.title });
    if (S.recent.length > 40) S.recent.length = 40;
    saveS(S);
  }
  function toggleFav(item) {
    var id = item._idx != null ? "i" + item._idx : item.title;
    var idx = S.favorites.findIndex(function (f) { return f.id === id; });
    if (idx >= 0) S.favorites.splice(idx, 1);
    else S.favorites.push({ id: id, title: item.title, idx: item._idx });
    saveS(S);
  }
  function isFav(item) {
    var id = item._idx != null ? "i" + item._idx : item.title;
    return S.favorites.some(function (f) { return f.id === id; });
  }

  // ==================== UI ====================
  var panelEl = null;
  var nav = [];

  var CSS = [
    "#z-root *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}",
    "#z-fab{position:fixed;bottom:20px;right:16px;z-index:99999;width:56px;height:56px;border-radius:50%;background:#1a1a1a url('https://i.postimg.cc/d1NJmc3s/IMG-9347.jpg') center/cover;border:2px solid #dc2626;box-shadow:0 0 16px rgba(220,38,38,.6);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0}",
    "#z-pfab{position:fixed;bottom:86px;right:16px;z-index:99999;width:56px;height:56px;border-radius:50%;background:#1a1a1a;border:2px solid #dc2626;color:#fff;font-size:22px;box-shadow:0 0 12px rgba(220,38,38,.4);display:flex;align-items:center;justify-content:center;cursor:pointer}",
    "#z-ov{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center}",
    "#z-sheet{width:100%;max-width:460px;max-height:82vh;background:#0a0a0a;color:#fff;border-radius:12px;border:1px solid #dc2626;box-shadow:0 0 16px rgba(220,38,38,.3);zoom:1 !important;",
    "display:flex;flex-direction:column;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}",
    "#z-hd{flex-shrink:0;padding:14px 16px;background:#0a0a0a;display:flex;align-items:center;gap:10px;border-bottom:2px solid #dc2626}",
    "#z-hd .t{flex:1;font-size:17px;font-weight:700}",
    "#z-hd button{min-width:44px;min-height:44px;border:1px solid #dc2626;border-radius:6px;background:#1a1a1a;color:#dc2626;font-size:16px;cursor:pointer}",
    "#z-bd{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px}",
    ".z-btn{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;margin-bottom:8px;background:linear-gradient(90deg,#1a1a1a 70%,rgba(220,38,38,.15) 100%);border:1px solid #dc2626;border-radius:6px;color:#fff;position:relative;overflow:hidden;",
    "background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:14px;color:#fff;font-size:15px;text-align:left;cursor:pointer;min-height:52px;transition:background .15s,transform .1s}",
    ".z-btn:active{background:linear-gradient(90deg,#2a1a1a 70%,rgba(220,38,38,.3) 100%);transform:scale(.98)}",
    ".z-btn::after{content:'';position:absolute;right:0;top:0;bottom:0;width:40px;background:linear-gradient(90deg,transparent,rgba(220,38,38,.25));pointer-events:none}",
    ".z-btn .ic{color:#dc2626}",

    ".z-btn .ic{font-size:20px;width:28px;text-align:center}",
    ".z-btn .lb{flex:1}",
    ".z-card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:16px;margin-bottom:12px}",
    ".z-card h3{margin:0 0 8px;font-size:16px}",
    ".z-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}",
    ".z-act button{flex:1;min-width:110px;min-height:48px;padding:12px;border:none;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;pointer-events:auto;-webkit-user-select:none;user-select:none;touch-action:manipulation;position:relative;z-index:2}",
    ".z-p{background:#ffd700;color:#111}",
    ".z-s{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.1)}",
    ".z-in{width:100%;padding:12px 14px;margin:6px 0 12px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);border-radius:12px;color:#fff;font-size:16px;min-height:48px}",
    ".z-lb{font-size:13px;color:#999;margin-top:4px}",
    ".z-prev{background:#111;border-radius:10px;padding:12px;margin:12px 0;font-family:monospace;font-size:13px;word-break:break-all;color:#0f0}",
    ".z-sec{font-size:12px;color:#888;margin:14px 0 8px;text-transform:uppercase;letter-spacing:.4px}",
    ".z-chip{display:inline-block;padding:10px 14px;margin:4px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);border-radius:20px;font-size:14px;cursor:pointer}",
    ".z-chip:active{background:#555}"
  ].join("");

  function injectCSS() {
    if (document.getElementById("z-css")) return;
    var s = document.createElement("style");
    s.id = "z-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function closeP() {
    setSheetMode(false);
    if (panelEl) { panelEl.remove(); panelEl = null; }
    nav = [];
  }

  function openP(fn) {
    closeP();
    injectCSS();
    var ov = document.createElement("div");
    ov.id = "z-ov";
    ov.innerHTML = '<div id="z-sheet"><div id="z-hd"></div><div id="z-bd"></div></div>';
    document.body.appendChild(ov);
    panelEl = ov;
    ov.addEventListener("click", function (e) { if (e.target === ov) closeP(); });
    fn();
  }

  function openPlayer(fn) {
    closeP();
    injectCSS();
    var ov = document.createElement("div");
    ov.id = "z-ov";
    ov.style.cssText = "align-items:center;justify-content:center;background:rgba(0,0,0,.6)";
    ov.innerHTML = '<div id="z-sheet" style="width:min(96vw,720px);max-height:88vh;border-radius:16px;margin:auto;background:rgba(8,8,12,.95);border:1px solid rgba(0,255,255,.4);box-shadow:0 0 24px rgba(0,255,255,.15)"><div id="z-hd" style="background:rgba(0,255,255,.08);border-bottom:1px solid rgba(0,255,255,.3)"></div><div id="z-bd" style="max-height:75vh;overflow-y:auto"></div></div>';
    document.body.appendChild(ov);
    panelEl = ov;
    ov.addEventListener("click", function (e) { if (e.target === ov) closeP(); });
    fn();
  }

  function setHd(title, back) {
    var hd = document.getElementById("z-hd");
    hd.innerHTML = "";
    if (back) {
      var b = document.createElement("button");
      b.textContent = "←";
      b.onclick = function () {
        if (nav.length > 1) { nav.pop(); nav[nav.length - 1](); }
        else closeP();
      };
      hd.appendChild(b);
    }
    var t = document.createElement("div");
    t.className = "t";
    t.textContent = title;
    hd.appendChild(t);
    var c = document.createElement("button");
    c.textContent = "✕";
    c.onclick = closeP;
    hd.appendChild(c);
  }

  function setSheetMode(wide) {
    var sh = document.getElementById("z-sheet");
    if (!sh) return;
    if (wide) {
      sh.style.maxWidth = "min(96vw, 920px)";
      sh.style.width = "96vw";
      sh.style.maxHeight = "94vh";
      sh.style.borderRadius = "18px 18px 0 0";
    } else {
      sh.style.maxWidth = "";
      sh.style.width = "";
      sh.style.maxHeight = "";
      sh.style.borderRadius = "";
    }
  }

  // ---------- MAIN MENU ----------





  // ---------- СТИЛЬ ФОРУМА (широкая панель) ----------
  function renderForumStyle() {
    nav.push(function () { setSheetMode(false); renderForumStyle(); });
    // fix nav stack: push self without double mode
    nav.pop();
    nav.push(renderForumStyle);

    setSheetMode(true);
    setHd("🎨 Оформление", true);
    // back should leave wide mode
    var hd = document.getElementById("z-hd");
    var backBtn = hd && hd.querySelector("button");
    if (backBtn) {
      backBtn.onclick = function () {
        setSheetMode(false);
        if (nav.length > 1) { nav.pop(); nav[nav.length - 1](); }
        else closeP();
      };
    }

    var bd = document.getElementById("z-bd");
    var st = (window.__kmStyle && window.__kmStyle.get) ? window.__kmStyle.get() : {};
    function v(k, d) { return st[k] != null ? st[k] : d; }
    function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;"); }
    function colorRow(id, label, val) {
      var hex = String(val || "#ff3333");
      if (hex.charAt(0) !== "#") hex = "#" + hex;
      if (hex.length === 4) hex = "#" + hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) hex = "#ff3333";
      return '<div style="flex:1;min-width:120px"><div class="z-lb" style="margin-top:0">' + label + '</div>' +
        '<div style="display:flex;gap:6px;align-items:center">' +
        '<input type="color" id="' + id + '-pick" value="' + hex + '" style="width:42px;height:42px;border:none;border-radius:10px;padding:0;background:transparent">' +
        '<input class="z-in" id="' + id + '" value="' + esc(hex) + '" style="margin:0;width:0;height:0;opacity:0;position:absolute;pointer-events:none">' +
        '</div></div>';
    }

    var curBg = v("bg", "");

    bd.innerHTML =
      '<div id="y-preview-wrap" style="position:relative;width:100%;height:min(42vw,220px);border-radius:16px;overflow:hidden;margin-bottom:12px;background:#0a0a0e;border:1px solid rgba(255,255,255,.1)">' +
      '<img id="y-preview-img" src="' + esc(curBg) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:' + (curBg ? "block" : "none") + '">' +
      '<div id="y-preview-empty" style="display:' + (curBg ? "none" : "flex") + ';align-items:center;justify-content:center;height:100%;color:#666;font-size:13px;padding:16px;text-align:center">Выберите фон — здесь будет крупный просмотр</div>' +
      '</div>' +

      '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">' +
      '<button type="button" class="z-p" id="y-random-style" style="flex:1;min-width:140px;min-height:44px">🎲 Случайный баннер</button>' +
      '<button type="button" class="z-s" id="y-smart-colors" style="flex:1;min-width:140px;min-height:44px">✨ Цвета по фону</button>' +
      '</div>' +

      '<div class="z-sec" style="margin-top:0">Галерея — листайте вбок</div>' +
      '<div id="y-gal-cats" style="display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:10px;margin-bottom:8px;scrollbar-width:none"></div>' +
      '<div id="y-gal-grid" style="display:flex;gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:4px 2px 14px;margin-bottom:8px;scroll-snap-type:x mandatory">' +
      '<div style="color:#888;padding:24px;font-size:13px">Загрузка…</div></div>' +

      '<div class="z-lb">Своя ссылка / файл</div>' +
      '<input class="z-in" id="y-bg" value="' + esc(curBg) + '" placeholder="https://…">' +
      '<input class="z-in" id="y-bg-file" type="file" accept="image/*" style="padding:8px;font-size:13px">' +

      '<div class="z-sec">Текст на баннере</div>' +
      '<div class="z-lb">Что показывать</div>' +
      '<select class="z-in" id="y-banner-text">' +
      '<option value="none">Ничего</option>' +
      '<option value="title">Название сервера</option>' +
      '<option value="slogan">Слоган</option>' +
      '<option value="custom">Свой текст</option>' +
      '</select>' +
      '<input class="z-in" id="y-banner-custom" placeholder="Свой текст…" style="display:none">' +

      '<div class="z-sec">Пресеты</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
      '<button type="button" class="z-chip" data-preset="gold">Тёмный золотой</button>' +
      '<button type="button" class="z-chip" data-preset="red">Красный неон</button>' +
      '<button type="button" class="z-chip" data-preset="blue">Синий стекло</button>' +
      '<button type="button" class="z-chip" data-preset="black">Чёрный минимум</button>' +
      '<button type="button" class="z-chip" data-preset="purple">Фиолетовый</button>' +
      '</div>' +

      '<div class="z-sec">Прозрачность</div>' +
      '<div class="z-lb">Blur <span id="y-blur-v">' + v("blur",15) + '</span></div>' +
      '<input class="z-in" id="y-blur" type="range" min="0" max="40" value="' + v("blur",15) + '">' +
      '<label style="display:flex;align-items:center;gap:8px;color:#ccc;font-size:13px;margin:6px 0 10px">' +
      '<input type="checkbox" id="y-blur-on"' + (v("blurEnabled",true)?" checked":"") + '> Включить blur</label>' +
      '<div class="z-lb">Блоки <span id="y-l1-v">' + v("l1",0.5) + '</span></div>' +
      '<input class="z-in" id="y-l1" type="range" min="0" max="1" step="0.05" value="' + v("l1",0.5) + '">' +
      '<div class="z-lb">Сайдбар <span id="y-l2-v">' + v("l2",0.5) + '</span></div>' +
      '<input class="z-in" id="y-l2" type="range" min="0" max="1" step="0.05" value="' + v("l2",0.5) + '">' +
      '<div class="z-lb">Меню <span id="y-l3-v">' + v("l3",0.5) + '</span></div>' +
      '<input class="z-in" id="y-l3" type="range" min="0" max="1" step="0.05" value="' + v("l3",0.5) + '">' +

      '<div class="z-sec">Масштаб</div>' +
      '<div class="z-lb"><span id="y-scale-v">' + v("uiScale",100) + '</span>%</div>' +
      '<input class="z-in" id="y-scale" type="range" min="70" max="130" step="5" value="' + v("uiScale",100) + '">' +
      '<label style="display:flex;align-items:center;gap:8px;color:#ccc;font-size:13px;margin:8px 0 12px">' +
      '<input type="checkbox" id="y-scale-on"' + (v("uiScaleEnabled",false)?" checked":"") + '> Включить масштаб</label>' +

      '<div class="z-act" style="position:sticky;bottom:0;padding:10px 0 6px;background:linear-gradient(transparent,#121218 35%)">' +
      '<button type="button" class="z-p" id="y-style-save" style="min-height:48px">💾 Готово стиль</button>' +
      '</div>' +
      '<div style="margin-top:12px;padding:14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);text-align:center">' +
      '<div style="font-size:13px;font-weight:700;color:#fff;margin-bottom:6px">Ошибка или баг?</div>' +
      '<div style="font-size:12px;color:#999;line-height:1.45;margin-bottom:10px">Напишите во ВКонтакте — разберём и исправим.</div>' +
      '<a href="https://vk.com/id860948722" target="_blank" rel="noopener" style="display:inline-block;padding:10px 16px;border-radius:12px;background:#2787F5;color:#fff;font-size:13px;font-weight:700;text-decoration:none">Написать в VK</a>' +
      '</div>';

    function setPreview(url) {
      var img = document.getElementById("y-preview-img");
      var empty = document.getElementById("y-preview-empty");
      var bg = document.getElementById("y-bg");
      if (bg) bg.value = url || "";
      if (!url) {
        if (img) img.style.display = "none";
        if (empty) empty.style.display = "flex";
        return;
      }
      if (img) { img.src = url; img.style.display = "block"; }
      if (empty) empty.style.display = "none";
    }

    function bindRange(id, lab) {
      var el = document.getElementById(id), l = document.getElementById(lab);
      if (el) el.oninput = function () { if (l) l.textContent = el.value; };
    }
    [["y-blur","y-blur-v"],["y-l1","y-l1-v"],["y-l2","y-l2-v"],["y-l3","y-l3-v"],["y-scale","y-scale-v"]].forEach(function (x) { bindRange(x[0], x[1]); });

    function bindColor(id) {
      var p = document.getElementById(id + "-pick"), x = document.getElementById(id);
      if (!p || !x) return;
      p.oninput = function () { x.value = p.value; };
      x.onchange = function () {
        var h = x.value.trim();
        if (h.charAt(0) !== "#") h = "#" + h;
        if (/^#[0-9a-fA-F]{6}$/.test(h)) p.value = h;
      };
    }
    ["y-primary","y-accent","y-border"].forEach(bindColor);

    document.getElementById("y-bg").addEventListener("change", function () {
      setPreview(document.getElementById("y-bg").value.trim());
    });
    document.getElementById("y-bg-file").onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () { setPreview(r.result); };
      r.readAsDataURL(f);
    };

    function readForm(extra) {
      var patch = {
        bg: document.getElementById("y-bg").value.trim(),
        primary: GM_getValue("primary", "#ff3333"),
        accent: GM_getValue("accent", "#000000"),
        border: GM_getValue("border", "#ffffff"),
        blur: Number(document.getElementById("y-blur").value) || 0,
        blurEnabled: !!document.getElementById("y-blur-on").checked,
        l1: Number(document.getElementById("y-l1").value),
        l2: Number(document.getElementById("y-l2").value),
        l3: Number(document.getElementById("y-l3").value),
        uiScale: Number(document.getElementById("y-scale").value) || 100,
        uiScaleEnabled: !!document.getElementById("y-scale-on").checked,
        dockEnabled: false, chatEnabled: false, sigsEnabled: true, bioCheckEnabled: true
      };
      if (extra) Object.keys(extra).forEach(function (k) { patch[k] = extra[k]; });
      return patch;
    }
    function apply(extra, silent) {
      if (!window.__kmStyle || !window.__kmStyle.set) {
        alert("Стиль ещё загружается — обновите страницу");
        return;
      }
      window.__kmStyle.set(readForm(extra));
      if (!silent) alert("✅ Стиль сохранён");
    }
    function fillColors(smart) {
      if (!smart) return;
      if (smart.primary) {
        document.getElementById("y-primary").value = smart.primary;
        document.getElementById("y-primary-pick").value = smart.primary;
      }
      if (smart.accent) {
        document.getElementById("y-accent").value = smart.accent;
        document.getElementById("y-accent-pick").value = smart.accent;
      }
      if (smart.border) {
        document.getElementById("y-border").value = smart.border;
        document.getElementById("y-border-pick").value = smart.border;
      }
      if (smart.l1 != null) { document.getElementById("y-l1").value = smart.l1; document.getElementById("y-l1-v").textContent = smart.l1; }
      if (smart.l2 != null) { document.getElementById("y-l2").value = smart.l2; document.getElementById("y-l2-v").textContent = smart.l2; }
      if (smart.l3 != null) { document.getElementById("y-l3").value = smart.l3; document.getElementById("y-l3-v").textContent = smart.l3; }
    }
    function smartApply(url, thenAlert) {
      setPreview(url);
      if (!window.__kmSmartFromBg) {
        apply({ bg: url }, !thenAlert);
        return;
      }
      window.__kmSmartFromBg(url, function (smart) {
        fillColors(smart);
        apply(Object.assign({ bg: url }, smart || {}), true);
        if (thenAlert) alert("✅ Фон и цвета применены");
      });
    }

    document.getElementById("y-style-save").onclick = function () { apply(); };
    document.getElementById("y-smart-colors").onclick = function () {
      var url = document.getElementById("y-bg").value.trim();
      if (!url) { alert("Сначала выберите фон"); return; }
      smartApply(url, true);
    };
    function reapplyStyle() {
      var st = GM_getValue("km_style_cfg", null);
      if (!st) return;
      var r = document.documentElement.style;
      if (st.primary) r.setProperty("--km-primary", st.primary);
      if (st.accent) r.setProperty("--km-accent", st.accent);
      if (st.border) r.setProperty("--km-border", st.border);
      if (st.l1) r.setProperty("--km-l1", st.l1);
      if (st.l2) r.setProperty("--km-l2", st.l2);
      if (st.l3) r.setProperty("--km-l3", st.l3);
      setTimeout(function() {
        if (st.primary) r.setProperty("--km-primary", st.primary);
        if (st.accent) r.setProperty("--km-accent", st.accent);
        if (st.border) r.setProperty("--km-border", st.border);
      }, 200);
    }
    document.getElementById("y-random-style").onclick = function () {
      var g = window.__kmGalleryCache || {};
      var keys = Object.keys(g);
      if (!keys.length) { alert("Галерея ещё грузится"); return; }
      var cat = g[keys[Math.floor(Math.random() * keys.length)]] || [];
      if (!cat.length) return;
      var url = cat[Math.floor(Math.random() * cat.length)];
      setPreview(url);
      document.getElementById("y-bg").value = url;
      GM_setValue("bg", url);
      document.documentElement.style.setProperty("--km-bg", "url(" + url + ")");
      reapplyStyle();
    };
    // Пресеты стилей
    var presets = {
      gold: { primary: "#ffd700", accent: "#b8860b", border: "#ffffff", blur: 12, l1: 0.4, l2: 0.35, l3: 0.3 },
      red: { primary: "#ff3333", accent: "#990000", border: "#ff5555", blur: 8, l1: 0.5, l2: 0.4, l3: 0.35 },
      blue: { primary: "#38bdf8", accent: "#0ea5e9", border: "#7dd3fc", blur: 18, l1: 0.3, l2: 0.25, l3: 0.2 },
      black: { primary: "#ffffff", accent: "#333333", border: "#666666", blur: 4, l1: 0.7, l2: 0.6, l3: 0.5 },
      purple: { primary: "#a855f7", accent: "#7e22ce", border: "#c084fc", blur: 15, l1: 0.35, l2: 0.3, l3: 0.25 }
    };
    document.querySelectorAll("[data-preset]").forEach(function (btn) {
      btn.onclick = function () {
        var p = presets[btn.getAttribute("data-preset")];
        if (!p) return;
        ["primary","accent","border"].forEach(function (k) {
          var el = document.getElementById("y-" + k);
          if (el) { el.value = p[k]; el.dispatchEvent(new Event("input")); }
        });
        var blur = document.getElementById("y-blur");
        if (blur) { blur.value = p.blur; blur.dispatchEvent(new Event("input")); }
        ["l1","l2","l3"].forEach(function (k) {
          var el = document.getElementById("y-" + k);
          if (el) { el.value = p[k]; el.dispatchEvent(new Event("input")); }
        });
      };
    });
    // Показ своего текста
    var btSel = document.getElementById("y-banner-text");
    var btCustom = document.getElementById("y-banner-custom");
    if (btSel && btCustom) {
      btSel.onchange = function () {
        btCustom.style.display = btSel.value === "custom" ? "block" : "none";
      };
    }


    (async function () {
      var grid = document.getElementById("y-gal-grid");
      var cats = document.getElementById("y-gal-cats");
      if (!window.__kmLoadGallery) {
        grid.innerHTML = '<div style="color:#888;padding:16px">Галерея недоступна</div>';
        return;
      }
      var data = await window.__kmLoadGallery();
      window.__kmGalleryCache = data || {};
      var keys = Object.keys(data || {});
      if (!keys.length) {
        grid.innerHTML = '<div style="color:#888;padding:16px">Нет фонов</div>';
        return;
      }
      var active = keys[0];
      function paintCats() {
        cats.innerHTML = "";
        keys.forEach(function (k) {
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = k + " · " + (data[k] || []).length;
          b.style.cssText = "flex:0 0 auto;padding:8px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.12);font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;" +
            (k === active ? "background:#ff2d55;color:#fff;border-color:#ff2d55" : "background:rgba(255,255,255,.06);color:#ddd");
          b.onclick = function () { active = k; paintCats(); paintGrid(); };
          cats.appendChild(b);
        });
      }
      function paintGrid() {
        grid.innerHTML = "";
        (data[active] || []).forEach(function (url) {
          var d = document.createElement("button");
          d.type = "button";
          d.style.cssText = "flex:0 0 auto;width:min(72vw,280px);height:160px;padding:0;border:3px solid transparent;border-radius:14px;overflow:hidden;background:#0a0a0e;cursor:pointer;scroll-snap-align:start";
          d.innerHTML = '<img src="' + url + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block" loading="lazy">';
          d.onclick = function () {
            grid.querySelectorAll("button").forEach(function (x) { x.style.borderColor = "transparent"; });
            d.style.borderColor = "#ff2d55";
            setPreview(url);
            document.getElementById("y-bg").value = url;
            GM_setValue("bg", url);
            document.documentElement.style.setProperty("--km-bg", "url(" + url + ")");
            reapplyStyle();
          };
          grid.appendChild(d);
        });
      }
      paintCats();
      paintGrid();
    })();
  }


  // ---------- РАЗДЕЛЫ СЕРВЕРА ----------
  var SERVER_SECTIONS = {
    "87|PODOLSK": { name: "Подольск", adm: 3835, leaders: 3836, players: 3837, appeal: 3838 },
    "1|RED": { name: "Red", adm: 86, leaders: 87, players: 88, appeal: 89 },
    "2|GREEN": { name: "Green", adm: 117, leaders: 118, players: 119, appeal: 120 },
    "3|BLUE": { name: "Blue", adm: 154, leaders: 155, players: 156, appeal: 157 },
    "23|MOSCOW": { name: "Moscow", adm: 1080, leaders: 1081, players: 1082, appeal: 1083 },
    "24|SPB": { name: "SPB", adm: 1122, leaders: 1123, players: 1124, appeal: 1125 }
  };
  function getChosenServer() {
    try { return localStorage.getItem("km_chosen_server") || "87|PODOLSK"; } catch(e) { return "87|PODOLSK"; }
  }
  function setChosenServer(k) {
    try { localStorage.setItem("km_chosen_server", k); } catch(e) {}
  }
  function renderServerSections() {
    nav.push(renderServerSections);
    setHd("📂 РАЗДЕЛЫ СЕРВЕРА", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var cur = getChosenServer();
    var srv = SERVER_SECTIONS[cur] || SERVER_SECTIONS["87|PODOLSK"];

    var sel = document.createElement("select");
    sel.className = "z-in";
    sel.id = "x-server-sel";
    Object.keys(SERVER_SECTIONS).forEach(function (k) {
      var o = document.createElement("option");
      o.value = k; o.textContent = SERVER_SECTIONS[k].name;
      if (k === cur) o.selected = true;
      sel.appendChild(o);
    });
    sel.onchange = function () { setChosenServer(sel.value); renderServerSections(); };
    bd.appendChild(sel);

    var links = [
      ["👮", "ЖБ на админов", srv.adm],
      ["👑", "ЖБ на лидеров", srv.leaders],
      ["👤", "ЖБ на игроков", srv.players],
      ["⚖️", "Обжалования", srv.appeal]
    ];
    links.forEach(function (l) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="ic">' + l[0] + '</span><span class="lb">' + l[1] + '</span>';
      b.onclick = function () { window.location.href = "https://forum.blackrussia.online/forums/." + l[2] + "/"; };
      bd.appendChild(b);
    });
  }


  // ---------- ЗКА+ меню с подразделами ----------
  function renderZkaMenu() {
    nav.push(renderZkaMenu);
    setHd("⭐ ЗКА+ / ЗГА", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var cats = [
      { ic: "⚖️", title: "Обжалования", key: "appeal" },
      { ic: "👮", title: "Жалобы на администрацию", key: "adm" },
      { ic: "👑", title: "Жалобы на лидеров", key: "leaders" },
      { ic: "🔄", title: "Перенаправления и отказы", key: "redirect" }
    ];
    cats.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="ic">' + c.ic + '</span><span class="lb">' + c.title + '</span>';
      b.onclick = function () { renderZkaCat(c.key, c.title); };
      bd.appendChild(b);
    });
  }

  function renderZkaCat(key, title) {
    nav.push(function () { renderZkaCat(key, title); });
    setHd(title, true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    // Фильтр по ключевым словам в названии шаблона
    var filters = {
      appeal: ["обжал", "одобрен", "отказан", "снят", "снижен", "ошибк", "верное", "нарушен"],
      adm: ["адм", "га ", "спец", "кп", "бесед", "работ"],
      leaders: ["лидер", "госс", "орг"],
      redirect: ["не по", "нет /time", "3-го", "док-ва", "отсутств", "48", "дубл", "передано"]
    };
    var words = filters[key] || [];
    var shown = 0;
    buttons.forEach(function (item, idx) {
      if (item.isHeader) return;
      var t = (item.title || "").toLowerCase();
      var match = words.some(function (w) { return t.indexOf(w) >= 0; });
      // Также показываем шаблоны из секции ЗКА+
      if (!match && item._zka) match = true;
      if (!match) return;
      shown++;
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="lb">' + item.title + '</span>';
      b.onclick = function () { renderCard(item); };
      bd.appendChild(b);
    });
    if (!shown) {
      bd.innerHTML = '<div style="padding:20px;color:#888;text-align:center">В этом разделе пока нет шаблонов</div>';
    }
  }


  // ---------- ДЛЯ ИГРОКОВ ----------

  function renderStyleSettings() {
    nav.push(renderStyleSettings);
    setHd("✨ НАСТРОЙКИ СТИЛЯ", true);
    var bd = document.getElementById("z-bd");
    var st = GM_getValue("km_style_cfg", {
      primary: "#dc2626", accent: "#1a1a1a", border: "#333",
      blur: 15, noise: false, glow: false, rgb: false,
      l1: 0.25, l2: 0.2, l3: 0.18, randBanner: false
    });

    function apply() {
      GM_setValue("km_style_cfg", st);
      var r = document.documentElement.style;
      r.setProperty("--km-primary", st.primary);
      r.setProperty("--km-accent", st.accent);
      r.setProperty("--km-border", st.border);
      r.setProperty("--km-l1", st.l1);
      r.setProperty("--km-l2", st.l2);
      r.setProperty("--km-l3", st.l3);
      if (st.blockBg) {
        var hex = st.blockBg.replace("#","");
        var rgb = parseInt(hex,16);
        r.setProperty("--km-bbg-r", (rgb>>16)&255);
        r.setProperty("--km-bbg-g", (rgb>>8)&255);
        r.setProperty("--km-bbg-b", rgb&255);
      }
      if (st.noise) document.body.classList.add("x-noise-on");
      else document.body.classList.remove("x-noise-on");
      if (st.glow) document.body.style.textShadow = "0 0 " + (st.blur||5) + "px " + st.primary;
      else document.body.style.textShadow = "";
      if (st.rgb) {
        if (!window.__rgbIv) {
          var h = 0;
          window.__rgbIv = setInterval(function() {
            h = (h + 5) % 360;
            document.documentElement.style.setProperty("--km-primary", "hsl(" + h + ",100%,60%)");
          }, 100);
        }
      } else {
        if (window.__rgbIv) { clearInterval(window.__rgbIv); window.__rgbIv = null; }
      }
    }

    bd.innerHTML = '<div class="z-sec">Цвета</div>' +
      '<div class="z-lb">Основной цвет</div><input type="color" id="st-p" value="' + st.primary + '" style="width:100%;height:40px;border:none;border-radius:8px;margin-bottom:8px">' +
      '<div class="z-lb">Акцентный цвет</div><input type="color" id="st-a" value="' + st.accent + '" style="width:100%;height:40px;border:none;border-radius:8px;margin-bottom:8px">' +
      '<div class="z-lb">Цвет границ</div><input type="color" id="st-b" value="' + st.border + '" style="width:100%;height:40px;border:none;border-radius:8px;margin-bottom:8px">' +
      '<div class="z-lb">Цвет блоков</div><input type="color" id="st-bbg" value="' + (st.blockBg || "#1a1a1a") + '" style="width:100%;height:40px;border:none;border-radius:8px;margin-bottom:8px">' +
      '<div class="z-sec">Эффекты</div>' +
      '<div class="z-lb">Размытие: <b id="st-blur-v">' + st.blur + '</b></div><input type="range" id="st-blur" min="0" max="30" value="' + st.blur + '" style="width:100%;margin-bottom:8px">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:rgba(255,255,255,.05);border-radius:8px;margin:6px 0"><span>Шум (Noise)</span><label style="position:relative;width:50px;height:26px"><input type="checkbox" id="st-noise"' + (st.noise ? " checked" : "") + ' style="opacity:0;width:0;height:0"><span style="position:absolute;cursor:pointer;inset:0;background:' + (st.noise ? "#4ade80" : "#333") + ';border-radius:26px;transition:.3s"></span><span style="position:absolute;height:20px;width:20px;left:' + (st.noise ? "26px" : "3px") + ';bottom:3px;background:#fff;border-radius:50%;transition:.3s"></span></label></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:rgba(255,255,255,.05);border-radius:8px;margin:6px 0"><span>Свечение текста</span><label style="position:relative;width:50px;height:26px"><input type="checkbox" id="st-glow"' + (st.glow ? " checked" : "") + ' style="opacity:0;width:0;height:0"><span style="position:absolute;cursor:pointer;inset:0;background:' + (st.glow ? "#4ade80" : "#333") + ';border-radius:26px;transition:.3s"></span><span style="position:absolute;height:20px;width:20px;left:' + (st.glow ? "26px" : "3px") + ';bottom:3px;background:#fff;border-radius:50%;transition:.3s"></span></label></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:rgba(255,255,255,.05);border-radius:8px;margin:6px 0"><span>RGB Mode</span><label style="position:relative;width:50px;height:26px"><input type="checkbox" id="st-rgb"' + (st.rgb ? " checked" : "") + ' style="opacity:0;width:0;height:0"><span style="position:absolute;cursor:pointer;inset:0;background:' + (st.rgb ? "#4ade80" : "#333") + ';border-radius:26px;transition:.3s"></span><span style="position:absolute;height:20px;width:20px;left:' + (st.rgb ? "26px" : "3px") + ';bottom:3px;background:#fff;border-radius:50%;transition:.3s"></span></label></div>' +
      '<div class="z-sec">Прозрачность</div>' +
      '<div class="z-lb">Фон: <b id="st-l1-v">' + st.l1 + '</b></div><input type="range" id="st-l1" min="0" max="1" step="0.05" value="' + st.l1 + '" style="width:100%;margin-bottom:8px">' +
      '<div class="z-lb">Блоки: <b id="st-l2-v">' + st.l2 + '</b></div><input type="range" id="st-l2" min="0" max="1" step="0.05" value="' + st.l2 + '" style="width:100%;margin-bottom:8px">' +
      '<div class="z-lb">Меню: <b id="st-l3-v">' + st.l3 + '</b></div><input type="range" id="st-l3" min="0" max="1" step="0.05" value="' + st.l3 + '" style="width:100%;margin-bottom:8px">' +
      '<div class="z-sec">Рандом</div>' +
      '' +
      '<button class="z-btn" id="st-rand" style="margin-top:8px"><span class="ic">🎲</span><span class="lb">Рандом</span></button>' +
      '<button class="z-btn" id="st-rand-ban"><span class="ic">🖼️</span><span class="lb">Случайный баннер</span></button>' +
      '<button class="z-btn" id="st-save"><span class="ic">💾</span><span class="lb">Готово стиль</span></button>' +
      '<button class="z-btn" id="st-reset"><span class="ic">↩️</span><span class="lb">Сбросить</span></button>';

    document.getElementById("st-p").oninput = function() { st.primary = this.value; apply(); };
    document.getElementById("st-a").oninput = function() { st.accent = this.value; apply(); };
    document.getElementById("st-b").oninput = function() { st.border = this.value; apply(); };
    document.getElementById("st-bbg").oninput = function() { st.blockBg = this.value; apply(); };
    document.getElementById("st-blur").oninput = function() { st.blur = +this.value; document.getElementById("st-blur-v").textContent = st.blur; apply(); };
    function setupToggle(id, key) {
      var cb = document.getElementById(id);
      if (!cb) return;
      cb.onchange = function() {
        st[key] = this.checked;
        apply();
        var track = this.nextElementSibling;
        var thumb = track ? track.nextElementSibling : null;
        if (track) track.style.background = this.checked ? "#4ade80" : "#333";
        if (thumb) thumb.style.left = this.checked ? "26px" : "3px";
      };
    }
    setupToggle("st-noise", "noise");
    setupToggle("st-glow", "glow");
    setupToggle("st-rgb", "rgb");
    document.getElementById("st-l1").oninput = function() { st.l1 = +this.value; document.getElementById("st-l1-v").textContent = st.l1; apply(); };
    document.getElementById("st-l2").oninput = function() { st.l2 = +this.value; document.getElementById("st-l2-v").textContent = st.l2; apply(); };
    document.getElementById("st-l3").oninput = function() { st.l3 = +this.value; document.getElementById("st-l3-v").textContent = st.l3; apply(); };


    document.getElementById("st-rand-ban").onclick = function() {
      if (window.__kmLoadGallery) {
        window.__kmLoadGallery().then(function(g) {
          var keys = Object.keys(g || {});
          if (keys.length) {
            var cat = g[keys[Math.floor(Math.random()*keys.length)]];
            if (cat && cat.length) {
              var url = cat[Math.floor(Math.random()*cat.length)];
              GM_setValue("bg", url);
              document.documentElement.style.setProperty("--km-bg", "url(" + url + ")");
              alert("Баннер изменён");
            }
          }
        });
      } else alert("Галерея загружается...");
    };
    document.getElementById("st-rand").onclick = function() {
      var palettes = [
        {p:"#ff3333",a:"#1a0a0a",b:"#ff6666"},
        {p:"#00d4ff",a:"#0a1a1a",b:"#66e5ff"},
        {p:"#7c3aed",a:"#1a0a1a",b:"#a78bfa"},
        {p:"#10b981",a:"#0a1a0a",b:"#34d399"},
        {p:"#f59e0b",a:"#1a1a0a",b:"#fbbf24"},
        {p:"#ec4899",a:"#1a0a0a",b:"#f472b6"},
        {p:"#6366f1",a:"#0a0a1a",b:"#818cf8"},
        {p:"#14b8a6",a:"#0a1a1a",b:"#2dd4bf"}
      ];
      var pal = palettes[Math.floor(Math.random()*palettes.length)];
      st.primary = pal.p;
      st.accent = pal.a;
      st.border = pal.b;
      st.blockBg = pal.a;
      st.blur = Math.floor(Math.random()*20)+5;
      st.l1 = +(Math.random()*0.5+0.1).toFixed(2);
      st.l2 = +(Math.random()*0.4+0.1).toFixed(2);
      st.l3 = +(Math.random()*0.3+0.1).toFixed(2);
      apply();
      renderStyleSettings();
    };
    document.getElementById("st-save").onclick = function() { apply(); alert("Стиль сохранён"); };
    document.getElementById("st-reset").onclick = function() {
      st = { primary: "#dc2626", accent: "#1a1a1a", border: "#333", blur: 15, noise: false, glow: false, rgb: false, l1: 0.25, l2: 0.2, l3: 0.18, randBanner: false };
      apply();
      renderStyleSettings();
    };
  }

  function renderPlayerMenu() {
    nav.push(renderPlayerMenu);
    setHd("🎨 ОФОРМЛЕНИЕ", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var pinned = [
      { ic: "🎨", title: "Стиль / баннеры", key: "forumstyle" },
      { ic: "✨", title: "Параметры стиля", key: "style" },
      { ic: "📝", title: "Мои ответы", key: "myanswers" }
    ];
    var cats = [
      { ic: "🖼️", title: "Баннеры / рамки", key: "frames" },
      { ic: "➖", title: "Разделители", key: "dividers" },
      { ic: "ℹ️", title: "IC INFORMATION", key: "ic" },
      { ic: "💬", title: "OOC INFORMATION", key: "ooc" },
      { ic: "🏛️", title: "Госс. организации", key: "gov" },
      { ic: "🖼️", title: "Обычные", key: "normal" },
      { ic: "✅", title: "Одобрено / Отказано", key: "status" },
      { ic: "🌸", title: "Аниме", key: "anime" },
      { ic: "🎁", title: "Гифт росписи", key: "gifts" },
      { ic: "✍️", title: "Моя роспись", key: "sig" }
    ];
    function makeBtn(c) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="ic">' + c.ic + '</span><span class="lb">' + c.title + '</span>';
      b.onclick = function () {
        if (c.key === "gov") renderGovMenu();
        else if (c.key === "status") renderStatusMenu();
        else if (c.key === "sig") { closeP(); setTimeout(function(){ if(window.__kmOpenSig) window.__kmOpenSig(); else alert("Росписи загружаются..."); }, 100); }
        else if (c.key === "style") renderStyleSettings();
        else if (c.key === "forumstyle") renderForumStyle();
        else if (c.key === "myanswers") renderMyAnswers();
        else renderPlayerGallery(c.key, c.title);
      };
      bd.appendChild(b);
    }
    pinned.forEach(makeBtn);
    var sep = document.createElement("div");
    sep.className = "z-sec";
    sep.textContent = "Галерея";
    sep.style.marginTop = "16px";
    bd.appendChild(sep);
    cats.forEach(makeBtn);
  }

  // Галерея: картинки с превью, клик = копировать ссылку
  var PLAYER_GALLERY = {
    normal: [],
    gov: {
      fsb: [
        { name: "ФСБ 1", url: "https://i.postimg.cc/V6qGYGFc/IMG-9425.jpg" },
        { name: "ФСБ 2", url: "https://i.postimg.cc/zBCtJtk8/IMG-9437.jpg" },
        { name: "ФСБ 3", url: "https://i.postimg.cc/V6qGYGFs/IMG-9441.jpg" },
        { name: "ФСБ 4", url: "https://i.postimg.cc/bJxCzCRN/IMG-9445.webp" },
        { name: "ФСБ 5", url: "https://i.postimg.cc/0j9trYt1/IMG-9447.jpg" },
        { name: "ФСБ 6", url: "https://i.postimg.cc/tT3SXSz9/IMG-9451.jpg" },
        { name: "ФСБ 7", url: "https://i.postimg.cc/7hqBb3By/IMG-9461.jpg" },
        { name: "ФСБ 8", url: "https://i.postimg.cc/qqpmgsmT/IMG-9464.jpg" },
        { name: "ФСБ 9", url: "https://i.postimg.cc/7hqBb3B4/IMG-9470.jpg" },
        { name: "ФСБ 10", url: "https://i.postimg.cc/d3JWD2Ww/IMG-9480.jpg" }
      ],
      gibdd: [
        { name: "ГИБДД 1", url: "https://i.postimg.cc/hGkmCKTW/IMG-9425.jpg" },
        { name: "ГИБДД 2", url: "https://i.postimg.cc/MGCBszR4/IMG-9426.jpg" },
        { name: "ГИБДД 3", url: "https://i.postimg.cc/BvrFhJDr/IMG-9427.jpg" },
        { name: "ГИБДД 4", url: "https://i.postimg.cc/1zkFWy6L/IMG-9428.jpg" },
        { name: "ГИБДД 5", url: "https://i.postimg.cc/XvR52ndM/IMG-9435.webp" },
        { name: "ГИБДД 6", url: "https://i.postimg.cc/6QkZHBnx/IMG-9441.jpg" },
        { name: "ГИБДД 7", url: "https://i.postimg.cc/j5N7BCr6/IMG-9491.jpg" },
        { name: "ГИБДД 8", url: "https://i.postimg.cc/nz7DNMt1/IMG-9492.jpg" }
      ],
      army: [
        { name: "Армия 1", url: "https://i.postimg.cc/v8gYY5Jg/IMG-9432.jpg" },
        { name: "Армия 2", url: "https://i.postimg.cc/sfQjj5k5/IMG-9438.jpg" },
        { name: "Армия 3", url: "https://i.postimg.cc/3r4882sg/IMG-9450.webp" },
        { name: "Армия 4", url: "https://i.postimg.cc/BZLSS2rT/IMG-9485.png" }
      ],
      smi: [
        { name: "СМИ 1", url: "https://i.postimg.cc/QM26pGMr/IMG-9444.jpg" },
        { name: "СМИ 2", url: "https://i.postimg.cc/TPzkrMPR/IMG-9453.webp" },
        { name: "СМИ 3", url: "https://i.postimg.cc/zfsdnZfD/IMG-9454.webp" },
        { name: "СМИ 4", url: "https://i.postimg.cc/d0bW8P0V/IMG-9465.jpg" },
        { name: "СМИ 5", url: "https://i.postimg.cc/N03N1q0F/IMG-9472.png" },
        { name: "СМИ 6", url: "https://i.postimg.cc/yNMfF4NW/IMG-9473.png" },
        { name: "СМИ 7", url: "https://i.postimg.cc/Pqg6msqP/IMG-9474.png" },
        { name: "СМИ 8", url: "https://i.postimg.cc/vmJPWFmf/IMG-9475.png" },
        { name: "СМИ 9", url: "https://i.postimg.cc/25sH4R5W/IMG-9476.png" },
        { name: "СМИ 10", url: "https://i.postimg.cc/tgKrhQg1/IMG-9477.png" },
        { name: "СМИ 11", url: "https://i.postimg.cc/FKMPj5K0/IMG-9478.png" },
        { name: "СМИ 12", url: "https://i.postimg.cc/cJpDQyJJ/IMG-9486.jpg" }
      ],
      hospital: [
        { name: "Больница 1", url: "https://i.postimg.cc/9QvPkPjc/IMG-9431.png" },
        { name: "Больница 2", url: "https://i.postimg.cc/qv9cFcdB/IMG-9433.webp" },
        { name: "Больница 3", url: "https://i.postimg.cc/mrC3Wcbf/IMG-9458.jpg" },
        { name: "Больница 4", url: "https://i.postimg.cc/QM1gZBXr/IMG-9466.png" },
        { name: "Больница 5", url: "https://i.postimg.cc/BvH5f8qq/IMG-9481.gif" },
        { name: "Больница 6", url: "https://i.postimg.cc/rpxG2d8q/IMG-9482.png" }
      ],
      govt: [
        { name: "Правительство 1", url: "https://i.postimg.cc/02zwq6fV/IMG-9440.jpg" },
        { name: "Правительство 2", url: "https://i.postimg.cc/fTV9h3Kr/IMG-9448.jpg" },
        { name: "Правительство 3", url: "https://i.postimg.cc/c4vnNKmk/IMG-9449.jpg" },
        { name: "Правительство 4", url: "https://i.postimg.cc/5NXCMH3G/IMG-9452.png" },
        { name: "Правительство 5", url: "https://i.postimg.cc/8P76VFHn/IMG-9460.webp" },
        { name: "Правительство 6", url: "https://i.postimg.cc/DySXKW63/IMG-9467.gif" },
        { name: "Правительство 7", url: "https://i.postimg.cc/ZKWdh9Hk/IMG-9468.png" },
        { name: "Правительство 8", url: "https://i.postimg.cc/CLRqVZ7T/IMG-9483.webp" }
      ],
      opg: [
        { name: "ОПГ 1", url: "https://i.postimg.cc/jdfSXyvd/IMG-9441.jpg" },
        { name: "ОПГ 2", url: "https://i.postimg.cc/jdfSXyvT/IMG-9455.webp" },
        { name: "ОПГ 3", url: "https://i.postimg.cc/rF4wJ5g8/IMG-9459.jpg" },
        { name: "ОПГ 4", url: "https://i.postimg.cc/YqFC3Q8r/IMG-9479.jpg" },
        { name: "ОПГ 5", url: "https://i.postimg.cc/qRkrHZP2/IMG-9439.jpg" },
        { name: "ОПГ 6", url: "https://i.postimg.cc/hG8nwq52/IMG-9487.jpg" },
        { name: "ОПГ 7", url: "https://i.postimg.cc/R01m8zDT/IMG-9497.jpg" },
        { name: "ОПГ 8", url: "https://i.postimg.cc/W4mVKPHS/IMG-9498.jpg" },
        { name: "ОПГ 9", url: "https://i.postimg.cc/vm7yjdNP/IMG-9499.jpg" },
        { name: "ОПГ 10", url: "https://i.postimg.cc/nLKx5tPY/IMG-9500.gif" },
        { name: "ОПГ 11", url: "https://i.postimg.cc/hjSnR3kT/IMG-9501.jpg" },
        { name: "ОПГ 12", url: "https://i.postimg.cc/CKC0tVQm/IMG-9502.jpg" }
      ],
      fsin: [
        { name: "ФСИН 1", url: "https://i.postimg.cc/76C5rd1Q/IMG-9446.jpg" },
        { name: "ФСИН 2", url: "https://i.postimg.cc/HxJr1R0F/IMG-9451.jpg" },
        { name: "ФСИН 3", url: "https://i.postimg.cc/fL3VQp76/IMG-9462.png" }
      ],
      umvd: [
        { name: "УМВД 1", url: "https://i.postimg.cc/jdfSXyvd/IMG-9441.jpg" },
        { name: "УМВД 2", url: "https://i.postimg.cc/3JhxtdqG/IMG-9425.jpg" },
        { name: "УМВД 3", url: "https://i.postimg.cc/WbV15hyM/IMG-9456.jpg" },
        { name: "УМВД 4", url: "https://i.postimg.cc/hPnt2fYV/IMG-9469.jpg" }
      ],
      leaders: [
        { name: "Лидер 1", url: "https://i.postimg.cc/hG8nwq52/IMG-9487.jpg" },
        { name: "Лидер 2", url: "https://i.postimg.cc/mr795t43/IMG-9503.jpg" },
        { name: "Лидер 3", url: "https://i.postimg.cc/XJ35S4NQ/IMG-9506.png" },
        { name: "Лидер 4", url: "https://i.postimg.cc/Y9kFKMqK/IMG-9507.gif" },
        { name: "Лидер 5", url: "https://i.postimg.cc/sXyWdsDz/IMG-9508.gif" },
        { name: "Лидер 6", url: "https://i.postimg.cc/MTDQzNvK/IMG-9509.gif" },
        { name: "Лидер 7", url: "https://i.postimg.cc/MTxB2qKp/IMG-9511.gif" },
        { name: "Лидер 8", url: "https://i.postimg.cc/tT5x9wYk/IMG-9512.gif" },
        { name: "Лидер 9", url: "https://i.postimg.cc/fbYdrJsB/IMG-9513.png" },
        { name: "Лидер 10", url: "https://i.postimg.cc/RFRHvyNT/IMG-9514.gif" },
        { name: "Лидер 11", url: "https://i.postimg.cc/NFjrFDHX/IMG-9515.gif" },
        { name: "Лидер 12", url: "https://i.postimg.cc/KYtTHRbQ/IMG-9516.jpg" },
        { name: "Лидер 13", url: "https://i.postimg.cc/QMc7yHDP/IMG-9517.jpg" },
        { name: "Лидер 14", url: "https://i.postimg.cc/76V2qdfZ/IMG-9518.gif" },
        { name: "Лидер 15", url: "https://i.postimg.cc/sXch3qvZ/IMG-9519.gif" }
      ]
    },
    frames: [
      { name: "Рамка 1", url: "https://i.postimg.cc/XNk6sp3Y/IMG-9407.png" },
      { name: "Рамка 2", url: "https://i.postimg.cc/jd80rmLX/IMG-9408.jpg" },
      { name: "Рамка GIF", url: "https://i.postimg.cc/G2PVgSWS/IMG-2272.gif" },
      { name: "Рамка 4", url: "https://i.postimg.cc/056q7m0H/IMG-9532.png" },
      { name: "Рамка 5", url: "https://i.postimg.cc/056q7m04/IMG-9533.png" },
      { name: "Рамка 6", url: "https://i.postimg.cc/WpDP0rwB/IMG-9534.png" },
      { name: "Рамка 7", url: "https://i.postimg.cc/jqWryN4G/IMG-9535.png" },
      { name: "Рамка 8", url: "https://i.postimg.cc/L4qMjf3w/IMG-9536.png" },
      { name: "Рамка 9", url: "https://i.postimg.cc/BZ8G2DC9/IMG-9537.png" },
      { name: "Рамка 10", url: "https://i.postimg.cc/8kFVLWbg/IMG-9538.png" },
      { name: "Рамка 11", url: "https://i.postimg.cc/NGywRTxw/IMG-9539.png" },
      { name: "Рамка 12", url: "https://i.postimg.cc/mZcG7MSB/IMG-9540.png" },
      { name: "Рамка 13", url: "https://i.postimg.cc/mZcG7MST/IMG-9540.png" },
      { name: "Рамка 14", url: "https://i.postimg.cc/WpDP0r7p/IMG-9541.png" },
      { name: "Рамка 15", url: "https://i.postimg.cc/gk8FTW5n/IMG-9542.png" },
      { name: "Рамка 16", url: "https://i.postimg.cc/G3B1vYjc/IMG-9544.png" },
      { name: "Рамка 17", url: "https://i.postimg.cc/BZdfp6hW/IMG-9545.png" },
      { name: "Рамка 18", url: "https://i.postimg.cc/FF2XpRPQ/IMG-9546.png" },
      { name: "Рамка 19", url: "https://i.postimg.cc/FF2XpRP5/IMG-9547.png" },
      { name: "Рамка 20", url: "https://i.postimg.cc/7Ppr96Bw/IMG-9548.png" },
      { name: "Рамка 21", url: "https://i.postimg.cc/Y2JBR9X7/IMG-9549.png" },
      { name: "Рамка 22", url: "https://i.postimg.cc/WpQc839j/IMG-9550.png" },
      { name: "Рамка 23", url: "https://i.postimg.cc/T2Zv0wkR/IMG-9551.png" },
      { name: "Рамка 24", url: "https://i.postimg.cc/h4HRsjC4/IMG-9552.png" },
      { name: "Рамка 25", url: "https://i.postimg.cc/HWf1zxSk/IMG-9553.png" },
      { name: "Рамка 26", url: "https://i.postimg.cc/xjWV5CsC/IMG-9554.png" },
      { name: "Рамка 27", url: "https://i.postimg.cc/MZhJ5TsX/IMG-9555.png" },
      { name: "Рамка 28", url: "https://i.postimg.cc/CMWp71vR/IMG-9556.png" },
      { name: "Рамка 29", url: "https://i.postimg.cc/J79CxnTy/IMG-9557.webp" },
      { name: "Рамка 30", url: "https://i.postimg.cc/dQzc61WT/IMG-9558.png" },
      { name: "Рамка 31", url: "https://i.postimg.cc/mZ0WjDdz/IMG-9559.gif" },
      { name: "Рамка 32", url: "https://i.postimg.cc/1RL1BtW6/IMG-9560.png" },
      { name: "Рамка 33", url: "https://i.postimg.cc/Dft36ZCL/IMG-9561.png" },
      { name: "Рамка 34", url: "https://i.postimg.cc/bYKfgJ61/IMG-9562.png" },
      { name: "Рамка 35", url: "https://i.postimg.cc/XNT6LJ25/IMG-9563.png" },
      { name: "Рамка 36", url: "https://i.postimg.cc/G3ZnK2MF/IMG-9564.png" },
      { name: "Рамка 37", url: "https://i.postimg.cc/y8LffpVJ/IMG-9565.gif" },
      { name: "Рамка 38", url: "https://i.postimg.cc/VkK77ZYC/IMG-9566.png" },
      { name: "Рамка 39", url: "https://i.postimg.cc/4xW882Jh/IMG-9567.gif" },
      { name: "Рамка 40", url: "https://i.postimg.cc/4xW882Jc/IMG-9568.gif" },
      { name: "Рамка 41", url: "https://i.postimg.cc/9QLxxgWT/IMG-9569.png" },
      { name: "Рамка 42", url: "https://i.postimg.cc/sgTnnHV5/IMG-9570.png" },
      { name: "Рамка 43", url: "https://i.postimg.cc/FHTPPC93/IMG-9571.gif" },
      { name: "Рамка 44", url: "https://i.postimg.cc/y8LffpVF/IMG-9572.gif" },
      { name: "Рамка 45", url: "https://i.postimg.cc/pLs00c2f/IMG-9573.png" },
      { name: "Рамка 46", url: "https://i.postimg.cc/DwxCCp2Q/IMG-9574.png" },
      { name: "Рамка 47", url: "https://i.postimg.cc/t4BrrvXt/IMG-9575.png" }
    ],
    dividers: [
      { name: "Разделитель 1", url: "https://i.postimg.cc/HWf1zxSk/IMG-9553.png" },
      { name: "Разделитель 2", url: "https://i.postimg.cc/FRTs14m9/IMG-9576.png" },
      { name: "Разделитель 3", url: "https://i.postimg.cc/26083DmS/IMG-9577.gif" },
      { name: "Разделитель 4", url: "https://i.postimg.cc/k4TXDm9J/IMG-9578.png" },
      { name: "Разделитель 5", url: "https://i.postimg.cc/Jnp4tLm7/IMG-9579.png" },
      { name: "Разделитель 6", url: "https://i.postimg.cc/QtfxV3sM/IMG-9580.png" },
      { name: "Разделитель 7", url: "https://i.postimg.cc/zBxX3r5v/IMG-9581.gif" },
      { name: "Разделитель 8", url: "https://i.postimg.cc/85ZPsSD5/IMG-9582.png" },
      { name: "Разделитель 9", url: "https://i.postimg.cc/d15tDYvD/IMG-9583.gif" },
      { name: "Разделитель 10", url: "https://i.postimg.cc/mDm2hsRF/IMG-9584.gif" },
      { name: "Разделитель 11", url: "https://i.postimg.cc/Hx6sjgHV/IMG-9586.png" },
      { name: "Разделитель 12", url: "https://i.postimg.cc/SsgNjhq9/IMG-9587.png" },
      { name: "Разделитель 13", url: "https://i.postimg.cc/tTBC7jyP/IMG-9588.png" },
      { name: "Разделитель 14", url: "https://i.postimg.cc/50sNjV1C/IMG-9589.png" },
      { name: "Разделитель 15", url: "https://i.postimg.cc/hj2PhBgb/IMG-9590.png" },
      { name: "Разделитель 16", url: "https://i.postimg.cc/TwtYh6Gj/IMG-9591.gif" },
      { name: "Разделитель 17", url: "https://i.postimg.cc/G2Xh9Crv/IMG-9592.png" },
      { name: "Разделитель 18", url: "https://i.postimg.cc/26083DmT/IMG-9593.png" },
      { name: "Разделитель 19", url: "https://i.postimg.cc/RFgVqB9T/IMG-9595.png" },
      { name: "Разделитель 20", url: "https://i.postimg.cc/zBxX3r5d/IMG-9596.png" },
      { name: "Разделитель 21", url: "https://i.postimg.cc/ydLYWHBL/IMG-9597.gif" },
      { name: "Разделитель 22", url: "https://i.postimg.cc/RFgVqB9d/IMG-9598.gif" },
      { name: "Разделитель 23", url: "https://i.postimg.cc/PJNfwRrW/IMG-9599.gif" },
      { name: "Разделитель 24", url: "https://i.postimg.cc/Fz1FLBsj/IMG-9600.gif" },
      { name: "Разделитель 25", url: "https://i.postimg.cc/hvh4d5PV/IMG-9601.gif" }
    ],
    ic: [
      { name: "IC 1", url: "https://i.postimg.cc/L6HwN1t2/IMG-9602.gif" },
      { name: "IC 2", url: "https://i.postimg.cc/TYCSS30w/IMG-9603.gif" },
      { name: "IC 3", url: "https://i.postimg.cc/RVMyXH7W/IMG-9604.gif" },
      { name: "IC 4", url: "https://i.postimg.cc/fTwpB9c3/IMG-9604.gif" },
      { name: "IC 5", url: "https://i.postimg.cc/HspRBywp/IMG-9605.gif" },
      { name: "IC 6", url: "https://i.postimg.cc/Dy2HBXrw/IMG-9607.webp" },
      { name: "IC 7", url: "https://i.postimg.cc/L6HwN1tg/IMG-9608.png" },
      { name: "IC 8", url: "https://i.postimg.cc/QxXw0TQW/IMG-9609.jpg" }
    ],
    ooc: [
      { name: "OOC 1", url: "https://i.postimg.cc/qMSczfvd/IMG-9610.gif" },
      { name: "OOC 2", url: "https://i.postimg.cc/DwGrGCSF/IMG-9611.gif" },
      { name: "OOC 3", url: "https://i.postimg.cc/8P9dj8z1/IMG-9612.png" },
      { name: "OOC 4", url: "https://i.postimg.cc/BQk5XWns/IMG-9613.gif" },
      { name: "OOC 5", url: "https://i.postimg.cc/bwnxn6Zf/IMG-9614.gif" },
      { name: "OOC 6", url: "https://i.postimg.cc/qvKsKmNV/IMG-9615.gif" },
      { name: "OOC 7", url: "https://i.postimg.cc/jSfHf8DV/IMG-9616.gif" },
      { name: "OOC 8", url: "https://i.postimg.cc/x1mvmsXC/IMG-9617.webp" },
      { name: "OOC 9", url: "https://i.postimg.cc/52zBzPXN/IMG-9618.png" },
      { name: "OOC 10", url: "https://i.postimg.cc/x1mvmsXS/IMG-9619.png" }
    ],
    status: {
      approved: [
        { name: "Одобрено 1", url: "https://i.postimg.cc/d1v5Wbb8/IMG-9520.webp" },
        { name: "Одобрено 2", url: "https://i.postimg.cc/J0zP8b7S/IMG-9521.gif" },
        { name: "Одобрено 3", url: "https://i.postimg.cc/ryffJYQy/IMG-9522.gif" },
        { name: "Одобрено 4", url: "https://i.postimg.cc/zX30PSck/IMG-9523.gif" },
        { name: "Одобрено 5", url: "https://i.postimg.cc/ZRcVXfmF/IMG-9524.gif" },
        { name: "Одобрено 6", url: "https://i.postimg.cc/c4jXqgpb/IMG-9525.gif" },
        { name: "Одобрено 7", url: "https://i.postimg.cc/rsZgwKKd/IMG-9526.gif" }
      ],
      rejected: [
        { name: "Отказ 1", url: "https://i.postimg.cc/vmjVTfzg/IMG-9527.gif" },
        { name: "Отказ 2", url: "https://i.postimg.cc/vBV6VTq4/IMG-9528.webp" },
        { name: "Отказ 3", url: "https://i.postimg.cc/762T2hsJ/IMG-9529.gif" },
        { name: "Отказ 4", url: "https://i.postimg.cc/qR3C3qbt/IMG-9530.jpg" },
        { name: "Отказ 5", url: "https://i.postimg.cc/mDHFHkXz/IMG-9531.gif" }
      ]
    },
    anime: [
      { name: "Аниме 1", url: "https://i.postimg.cc/SNmBx1NT/IMG-9655.gif" },
      { name: "Аниме 2", url: "https://i.postimg.cc/Hs3fc0VZ/IMG-9656.gif" },
      { name: "Аниме 3", url: "https://i.postimg.cc/TYQZLjp9/IMG-9657.jpg" },
      { name: "Аниме 4", url: "https://i.postimg.cc/Hs3fc0VP/IMG-9658.gif" },
      { name: "Аниме 5", url: "https://i.postimg.cc/ncT6jKC0/IMG-9659.jpg" },
      { name: "Аниме 6", url: "https://i.postimg.cc/5NpZY5Xd/IMG-9660.gif" },
      { name: "Аниме 7", url: "https://i.postimg.cc/cLb2Ts7c/IMG-9661.gif" },
      { name: "Аниме 8", url: "https://i.postimg.cc/CxQXJFCb/IMG-9662.gif" },
      { name: "Аниме 9", url: "https://i.postimg.cc/JznSbyX0/IMG-9663.gif" },
      { name: "Аниме 10", url: "https://i.postimg.cc/T3wBrybJ/IMG-9664.gif" },
      { name: "Аниме 11", url: "https://i.postimg.cc/Jz2vK13f/IMG-9665.gif" },
      { name: "Аниме 12", url: "https://i.postimg.cc/RZDyGM1y/IMG-9666.gif" },
      { name: "Аниме 13", url: "https://i.postimg.cc/T34FQRjy/IMG-9667.gif" },
      { name: "Аниме 14", url: "https://i.postimg.cc/vZNkXQ7C/IMG-9668.gif" },
      { name: "Аниме 15", url: "https://i.postimg.cc/6Q4SmDzS/IMG-9669.gif" },
      { name: "Аниме 16", url: "https://i.postimg.cc/bvSMBKLK/IMG-9670.gif" }
    ],
    gifts: [
      { name: "Гифт 1", url: "https://i.postimg.cc/DZSb3PRX/IMG-9671.gif" },
      { name: "Гифт 2", url: "https://i.postimg.cc/vB46wtCS/IMG-9672.gif" },
      { name: "Гифт 3", url: "https://i.postimg.cc/SsHYSzpZ/IMG-9673.gif" },
      { name: "Гифт 4", url: "https://i.postimg.cc/V620fbcg/IMG-9674.gif" },
      { name: "Гифт 5", url: "https://i.postimg.cc/SsnzbfHf/IMG-9675.webp" },
      { name: "Гифт 6", url: "https://i.postimg.cc/W3xqNJP5/IMG-9676.jpg" },
      { name: "Гифт 7", url: "https://i.postimg.cc/yd231Szv/IMG-9677.gif" },
      { name: "Гифт 8", url: "https://i.postimg.cc/HxF8Y7C0/IMG-9678.jpg" },
      { name: "Гифт 9", url: "https://i.postimg.cc/C5DBzLhy/IMG-9679.gif" },
      { name: "Гифт 10", url: "https://i.postimg.cc/sXbGjZRq/IMG-9680.jpg" },
      { name: "Гифт 11", url: "https://i.postimg.cc/4djHfhgR/IMG-9681.gif" },
      { name: "Гифт 12", url: "https://i.postimg.cc/c4ytPYh8/IMG-9682.gif" },
      { name: "Гифт 13", url: "https://i.postimg.cc/D0sJ8yvk/IMG-9683.gif" },
      { name: "Гифт 14", url: "https://i.postimg.cc/fL1Sz0NW/IMG-9684.gif" }
    ],
  };

  function renderStatusMenu() {
    nav.push(renderStatusMenu);
    setHd("✅ Одобрено / Отказ", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var items = [
      { ic: "✅", title: "Одобрено", key: "approved" },
      { ic: "❌", title: "Отказ", key: "rejected" }
    ];
    items.forEach(function (o) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="ic">' + o.ic + '</span><span class="lb">' + o.title + '</span>';
      b.onclick = function () { renderPlayerGallery("status." + o.key, o.title); };
      bd.appendChild(b);
    });
  }

  function renderGovMenu() {
    nav.push(renderGovMenu);
    setHd("🏛️ Госс. организации", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var orgs = [
      { ic: "🔒", title: "ФСБ", key: "fsb" },
      { ic: "🚔", title: "ГИБДД", key: "gibdd" },
      { ic: "🎖️", title: "Армия", key: "army" },
      { ic: "📺", title: "СМИ", key: "smi" },
      { ic: "🏥", title: "Больница", key: "hospital" },
      { ic: "🏛️", title: "Правительство", key: "govt" },
      { ic: "💀", title: "ОПГ", key: "opg" },
      { ic: "⛓️", title: "ФСИН", key: "fsin" },
      { ic: "👮", title: "УМВД", key: "umvd" },
      { ic: "👑", title: "Лидерский", key: "leaders" }
    ];
    orgs.forEach(function (o) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="ic">' + o.ic + '</span><span class="lb">' + o.title + '</span>';
      b.onclick = function () { renderPlayerGallery("gov." + o.key, o.title); };
      bd.appendChild(b);
    });
  }

  function renderPlayerGallery(key, title) {
    nav.push(function () { renderPlayerGallery(key, title); });
    setHd(title, true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var list = key.indexOf(".") >= 0
      ? ((PLAYER_GALLERY[key.split(".")[0]] || {})[key.split(".")[1]] || [])
      : (PLAYER_GALLERY[key] || []);
    if (!list.length) {
      bd.innerHTML = '<div style="padding:24px;color:#888;text-align:center">Пока пусто.<br>Картинки добавим, когда пришлёшь.</div>';
      return;
    }
    var grid = document.createElement("div");
    grid.style.cssText = "display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-start";
    list.forEach(function (item) {
      var wrap = document.createElement("div");
      wrap.style.cssText = "width:200px;cursor:pointer;text-align:center";
      var img = document.createElement(item.url ? "img" : "div");
      if (item.url) {
        img.src = item.url;
        img.style.cssText = "width:200px;height:150px;object-fit:contain;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:#111";
      } else {
        img.textContent = item.name;
        img.style.cssText = "width:90px;height:90px;display:flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);font-size:12px;color:#fff;text-align:center;padding:4px";
      }
      img.title = item.name || "";
      var cap = document.createElement("div");
      cap.textContent = item.name || "";
      cap.style.cssText = "font-size:11px;color:#aaa;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
      wrap.appendChild(img);
      wrap.appendChild(cap);
      wrap.onclick = function () {
        // Полный просмотр
        var full = document.createElement("div");
        full.style.cssText = "position:fixed;inset:0;z-index:200000;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px";
        var big = document.createElement("img");
        // Для гифок добавляем параметр чтобы iOS не кэшировал статичный кадр
        var src = item.url;
        if (src.toLowerCase().indexOf(".gif") >= 0) {
          src = src + (src.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now();
        }
        big.src = src;
        big.style.cssText = "max-width:96vw;max-height:78vh;object-fit:contain;border-radius:8px";
        big.setAttribute("loading", "eager");
        var row = document.createElement("div");
        row.style.cssText = "display:flex;gap:10px;margin-top:14px";
        var hint = document.createElement("div");
        hint.innerHTML = "<b>Для форума</b> — вставь в сообщение<br><b>Для настроек</b> — вставь в Параметры ответов";
        hint.style.cssText = "font-size:11px;color:#888;margin-bottom:8px;text-align:center";
        var copyBB = document.createElement("button");
        copyBB.textContent = "📋 Для форума";
        copyBB.style.cssText = "padding:10px 16px;border-radius:10px;border:none;background:#a855f7;color:#fff;font-weight:700;font-size:13px";
        var copyUrl = document.createElement("button");
        copyUrl.textContent = "🔗 Для настроек";
        copyUrl.style.cssText = "padding:10px 16px;border-radius:10px;border:none;background:#10b981;color:#fff;font-weight:700;font-size:13px";
        var closeBtn = document.createElement("button");
        closeBtn.textContent = "✕";
        closeBtn.style.cssText = "padding:10px 16px;border-radius:10px;border:none;background:#333;color:#fff;font-weight:700;font-size:13px";
        copyBB.onclick = function (e) {
          e.stopPropagation();
          var bb = "[IMG]" + item.url + "[/IMG]";
          if (navigator.clipboard) navigator.clipboard.writeText(bb).then(function () { alert("Скопировано для форума"); });
        };
        copyUrl.onclick = function (e) {
          e.stopPropagation();
          if (navigator.clipboard) navigator.clipboard.writeText(item.url).then(function () { alert("Скопировано для ответов"); });
        };
        closeBtn.onclick = function (e) { e.stopPropagation(); full.remove(); };
        full.onclick = function () { full.remove(); };
        row.appendChild(copyBB);
        row.appendChild(copyUrl);
        row.appendChild(closeBtn);
        full.appendChild(big);
        full.appendChild(hint);
        full.appendChild(row);
        document.body.appendChild(full);
      };
      grid.appendChild(wrap);
    });
    bd.appendChild(grid);
  }

  var PLAYER_TPLS = {
    gov: [
      { title: "Обращение в ФСБ", content: "[CENTER][SIZE=5][B][COLOR=#1a365d]ФЕДЕРАЛЬНАЯ СЛУЖБА БЕЗОПАСНОСТИ[/COLOR][/B][/SIZE][/CENTER]\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\n\n[CENTER]Обращение[/CENTER]\n\nТекст...\n\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\n" },
      { title: "Обращение в МВД", content: "[CENTER][SIZE=5][B][COLOR=#1e3a5f]МИНИСТЕРСТВО ВНУТРЕННИХ ДЕЛ[/COLOR][/B][/SIZE][/CENTER]\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\n\nТекст заявления...\n\n" },
      { title: "Обращение в больницу", content: "[CENTER][SIZE=4][B]Медицинское учреждение[/B][/SIZE][/CENTER]\n\nПрошу оказать помощь...\n\n" }
    ],
    deco: [
      { title: "Гифка-разделитель", content: "[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\n" },
      { title: "Рамка", content: "[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\n[CENTER]Текст[/CENTER]\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\n" }
    ],
    settings: [
      { title: "Жирный + центр", content: "[CENTER][B]Текст[/B][/CENTER]\n" },
      { title: "Цветной заголовок", content: "[CENTER][SIZE=5][COLOR=#FFD700][B]Заголовок[/B][/COLOR][/SIZE][/CENTER]\n\n" }
    ],
    banner: [
      { title: "Баннер (пример)", content: "[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n\\n" },
      { title: "Баннер + текст", content: "[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n\\n[CENTER]Ваш текст здесь[/CENTER]\\n\\n" }
    ],
    divider: [
      { title: "Полоска", content: "[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n\\n" },
      { title: "Двойная полоска", content: "[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n\\n" }
    ],
    appeal: [
      { title: "Обращение в ФСБ (пример)", content: "[CENTER][SIZE=4][B]Обращение в ФСБ[/B][/SIZE][/CENTER]\\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n\\nТекст обращения...\\n\\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n" },
      { title: "Заявление (пример)", content: "[CENTER][SIZE=4][B]Заявление[/B][/SIZE][/CENTER]\\n\\nЯ, [ник], прошу...\\n\\n" }
    ],
    thanks: [
      { title: "За прочтение", content: "[CENTER][SIZE=3]Спасибо за прочтение![/SIZE][/CENTER]\\n[CENTER][IMG]https://i.postimg.cc/ZR4vSyp5/image-%281%29.png[/IMG][/CENTER]\\n" },
      { title: "С уважением", content: "[CENTER]С уважением,[/CENTER]\\n[CENTER][B][COLOR=#FF0000]Ваш ник[/COLOR][/B][/CENTER]\\n" }
    ]
  };

  function renderPlayerCat(key, title) {
    nav.push(function () { renderPlayerCat(key, title); });
    setHd(title, true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var list = PLAYER_TPLS[key] || [];
    if (!list.length) {
      bd.innerHTML = '<div style="padding:20px;color:#888;text-align:center">Пока пусто</div>';
      return;
    }
    list.forEach(function (tpl) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="lb">' + tpl.title + '</span>';
      b.onclick = function () {
        insertWithBanners(tpl.content);
      };
      bd.appendChild(b);
    });
  }

  function renderMain() {
    nav = [renderMain];
    setHd("⚡ МЕНЮ", false);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    
    var tabs = ["Ответы", "Инструменты", "Стиль"];
    var tabHtml = '<div style="display:flex;background:rgba(255,255,255,.08);border-radius:12px;padding:4px;margin-bottom:16px">';
    tabs.forEach(function(t, i) {
      tabHtml += '<button class="z-tab" data-tab="' + i + '" style="flex:1;padding:10px;border:none;background:' + (i===0?"rgba(124,58,237,.8)":"transparent") + ';color:#fff;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer">' + t + '</button>';
    });
    tabHtml += '</div><div id="z-tab-content"></div>';
    bd.innerHTML = tabHtml;
    
    var tabData = [
      [
        { ic: "📋", title: "Жалобы", cat: "complaints", color: "#ef4444" },
        { ic: "👤", title: "RP Био", cat: "rp_bio", color: "#a855f7" },
        { ic: "💬", title: "Чат", cat: "chat", color: "#3b82f6" },
        { ic: "📜", title: "Правила", cat: "rules", color: "#22c55e" },
        { ic: "⭐", title: "ЗКА+", fn: renderZkaMenu, color: "#f59e0b" },
        { ic: "🎮", title: "Игровой", cat: "gameplay", color: "#06b6d4" }
      ],
      [
        { ic: "⚖️", title: "Наказание", fn: function(){ renderPunish(null); }, color: "#ef4444" },
        { ic: "📌", title: "Префиксы", fn: renderPrefixes, color: "#a855f7" },
        { ic: "🔎", title: "Поиск", fn: renderSearch, color: "#3b82f6" },
        { ic: "📊", title: "Отчет КФ", fn: function() { 
          var btn = document.getElementById("x-cur-btn");
          if (btn) { btn.click(); closeP(); return; }
          if (window.__kmOpenCurator) { window.__kmOpenCurator(); closeP(); return; }
          alert("Перейди на страницу жалоб для доступа к отчету");
        }, color: "#f59e0b" },
        { ic: "⚙️", title: "Параметры ответов", fn: renderAnswerSettings, color: "#6366f1" },
        { ic: "📝", title: "Мои ответы", fn: renderMyAnswers, color: "#10b981" },
        { ic: "⚙️", title: "Параметры", fn: renderSettings, color: "#6b7280" },

      ],
      [
        { ic: "🎨", title: "Параметры стиля", fn: renderStyleSettings, color: "#a855f7" },
        { ic: "🖼️", title: "Баннеры", fn: renderForumStyle, color: "#f59e0b" },
        { ic: "🎮", title: "Для игроков", fn: renderPlayerMenu, color: "#3b82f6" }
      ]
    ];
    
    function showTab(idx) {
      document.querySelectorAll(".z-tab").forEach(function(b, i) {
        b.style.background = i === idx ? "rgba(124,58,237,.8)" : "transparent";
      });
      var content = document.getElementById("z-tab-content");
      content.innerHTML = "";
      var grid = document.createElement("div");
      grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:12px";
      tabData[idx].forEach(function(item) {
        var btn = document.createElement("button");
        btn.style.cssText = "background:linear-gradient(135deg," + item.color + "22," + item.color + "11);border:1px solid " + item.color + "44;border-radius:16px;padding:20px 12px;color:#fff;font-size:14px;font-weight:600;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px";
        btn.innerHTML = '<span style="font-size:28px">' + item.ic + '</span><span>' + item.title + '</span>';
        btn.onclick = function() {
          if (item.fn) item.fn();
          else if (item.cat) renderCat(item.cat, item.title);
        };
        grid.appendChild(btn);
      });
      content.appendChild(grid);
    }
    
    document.querySelectorAll(".z-tab").forEach(function(b) {
      b.onclick = function() { showTab(+b.dataset.tab); };
    });
    showTab(0);
  }

  function renderCat(catKey, title) {
    nav.push(function () { renderCat(catKey, title); });
    setHd(title, true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";

    // Общий блок выбора нарушителя — ПЕРЕД списком ответов
    if (catKey === "chat" || catKey === "gameplay" || catKey === "complaints" || catKey === "complaints_adm" || catKey === "rules" || catKey === "admin") {
      renderOffenderPicker(bd);
    }

    // Collect groups matching this cat
    var shown = false;
    GROUPS.forEach(function (g) {
      var key = CAT_MAP[g.header];
      // flexible match
      var match = false;
      if (catKey === "rp_bio" && (g.header.indexOf("БИОГРАФ") >= 0 || g.header.indexOf("СИТУАЦ") >= 0 || g.header.indexOf("ОРГАНИЗАЦ") >= 0)) match = true;
      else if (catKey === "complaints" && (g.header.indexOf("ЖАЛОБ") >= 0 || g.header.indexOf("ОБЖАЛОВ") >= 0 || g.header.indexOf("ДОК-ВА") >= 0 || g.header.indexOf("ТАЙМ") >= 0 || g.header.indexOf("ПЕРЕНАПРАВ") >= 0) && g.header.indexOf("АДМИНИСТРАЦ") < 0) match = true;
      else if (catKey === "complaints_adm" && g.header.indexOf("АДМИНИСТРАЦ") >= 0) match = true;
      else if (catKey === "chat" && g.header.indexOf("ЧАТ") >= 0) match = true;
      else if (catKey === "gameplay" && g.header.indexOf("ROLEPLAY") >= 0) match = true;
      else if (catKey === "admin" && g.header.indexOf("ГОСС") >= 0) match = true;
      else if (catKey === "rules" && g.header.indexOf("ФОРУМА") >= 0) match = true;
      else if (catKey === "zka" && g.header.indexOf("ЗКА") >= 0) match = true;
      else if (key === catKey) match = true;

      if (!match) return;
      shown = true;
      var sec = document.createElement("div");
      sec.className = "z-sec";
      sec.textContent = g.header;
      bd.appendChild(sec);
      g.items.forEach(function (item) {
        var b = document.createElement("button");
        b.className = "z-btn";
        b.innerHTML = '<span class="lb">' + item.title + '</span>';
        b.onclick = function () { renderCard(item); };
        bd.appendChild(b);
      });
    });
    if (!shown) {
      bd.innerHTML = '<div style="padding:20px;color:#888;text-align:center">В этой категории нет пунктов</div>';
    }
  }

  function renderCard(item) {
    nav.push(function () { renderCard(item); });
    setHd(item.title.replace(/✈️/g, "").trim(), true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";

    var rule = detectRule(item.title);
    var card = document.createElement("div");
    card.className = "z-card";

    var info = "";
    if (rule && PUNISH[rule]) {
      info = '<div style="color:#aaa;font-size:14px;margin:8px 0;line-height:1.45"><b>Варианты наказания:</b><br>';
      PUNISH[rule].forEach(function (v) {
        var tt = v.t === "permb" ? "PermBan" : (v.t + " " + (v.time || ""));
        info += "• " + v.l + " → " + tt + "<br>";
      });
      info += "</div>";
    }

    // Заголовок из ВЫБРАННОГО ника (блок выбора остаётся в списке ответов)
    var selectedNick = getSelectedOffenderNick();
    var violLabel = getViolationLabel(item.title);
    var suggestedTitle = selectedNick ? (selectedNick + " | " + violLabel) : "";

    var titleBlock =
      '<div style="margin:10px 0 4px;font-size:13px;color:#999">Заголовок темы</div>' +
      '<input class="z-in" id="x-title-input" type="text" placeholder="' +
      (selectedNick ? "" : "сначала выберите нарушителя в списке ответов") +
      '" value="' + (suggestedTitle ? suggestedTitle.replace(/"/g, "&quot;") : "") + '">' +
      '<div style="font-size:12px;color:#777;margin-bottom:8px">' +
      (selectedNick
        ? "На основе выбранного ника. Можно править перед вставкой."
        : "Ник не выбран — заголовок не будет применён автоматически.") +
      "</div>";

    card.innerHTML = "<h3>" + item.title + "</h3>" + info + titleBlock +
      '<div class="z-act">' +
      '<button class="z-p" id="x-ins">📋 ВСТАВИТЬ ОТВЕТ</button>' +
      '<button class="z-s" id="x-pun">⚖️ НАКАЗАНИЕ</button>' +
      '<button class="z-s" id="x-fav">' + (isFav(item) ? "★ В ИЗБРАННОМ" : "☆ В ИЗБРАННОЕ") + "</button>" +
      "</div>";
    bd.appendChild(card);

    document.getElementById("x-ins").onclick = function () {
      var threadData = getThreadData();
      var titleInput = document.getElementById("x-title-input");
      var manualTitle = titleInput ? String(titleInput.value || "").trim() : "";
      var cfg = {
      top: localStorage.getItem("brAnswerBanTop") || "",
      mid: localStorage.getItem("brAnswerImage") || "",
      bot: localStorage.getItem("brAnswerBanBot") || "",
      font: "Arial",
      align: "left"
    };
      var content = item.content;
      function cleanUrl(u) { return (u||"").replace(/\[\/?IMG\]/gi, "").trim(); }
      var top = cleanUrl(cfg.top);
      var bot = cleanUrl(cfg.bot);
      if (top) content = "[IMG]" + top + "[/IMG]\n" + content;
      if (bot) content = content + "\n[IMG]" + bot + "[/IMG]";
      var btnCopy = {
        content: content,
        autoSend: item.autoSend,
        prefixId: item.prefixId,
        needClose: item.needClose,
        needPin: item.needPin,
        _customTitle: manualTitle || ""
      };
      pasteContent(content, item.autoSend, btnCopy, threadData);
      addRecent(item);
      closeP();
    };
    document.getElementById("x-pun").onclick = function () {
      addRecent(item);
      renderPunish(rule);
    };
    document.getElementById("x-fav").onclick = function () {
      toggleFav(item);
      renderCard(item);
    };
  }

  // ---------- SEARCH ----------
  function renderSearch() {
    nav.push(renderSearch);
    setHd("🔎 ПОИСК", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = '<input class="z-in" id="x-q" type="search" placeholder="родных, 3.04, flood, caps…" autocomplete="off"><div id="x-res"></div>';
    var q = document.getElementById("x-q");
    var res = document.getElementById("x-res");
    q.focus();
    q.oninput = function () {
      var s = q.value.trim().toLowerCase();
      res.innerHTML = "";
      if (s.length < 2) return;
      var found = 0;
      buttons.forEach(function (item) {
        if (item.isHeader) return;
        var hay = (item.title || "").toLowerCase();
        if (hay.indexOf(s) >= 0) {
          found++;
          var b = document.createElement("button");
          b.className = "z-btn";
          b.innerHTML = '<span class="lb">' + item.title + "</span>";
          b.onclick = function () { renderCard(item); };
          res.appendChild(b);
        }
      });
      if (!found) res.innerHTML = '<div style="padding:16px;color:#888">Ничего не найдено</div>';
    };
  }

  // ---------- FAV / RECENT ----------
  function renderFav() {
    nav.push(renderFav);
    setHd("⭐ ИЗБРАННОЕ", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    if (!S.favorites.length) {
      bd.innerHTML = '<div style="padding:20px;color:#888;text-align:center">Пусто. Добавляйте ★ на карточках.</div>';
      return;
    }
    S.favorites.forEach(function (f) {
      var item = f.idx != null ? buttons[f.idx] : null;
      if (!item || item.isHeader) return;
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="lb">' + item.title + "</span>";
      b.onclick = function () { renderCard(item); };
      bd.appendChild(b);
    });
  }

  function renderRecent() {
    nav.push(renderRecent);
    setHd("🕘 ПОСЛЕДНИЕ", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    if (!S.recent.length) {
      bd.innerHTML = '<div style="padding:20px;color:#888;text-align:center">Пусто</div>';
      return;
    }
    S.recent.forEach(function (f) {
      var item = null;
      if (f.id && f.id.charAt(0) === "i") {
        var ix = parseInt(f.id.slice(1), 10);
        item = buttons[ix];
      }
      if (!item || item.isHeader) return;
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="lb">' + item.title + "</span>";
      b.onclick = function () { renderCard(item); };
      bd.appendChild(b);
    });
  }

  // ---------- НАКАЗАНИЕ ----------
  function renderPunish(rule) {
    nav.push(function () { renderPunish(rule); });
    setHd("⚖️ НАКАЗАНИЕ", true);
    var bd = document.getElementById("z-bd");

    var selT = "mute", selTime = 30, selR = "";
    if (rule && PUNISH[rule]) {
      selT = PUNISH[rule][0].t;
      selTime = PUNISH[rule][0].time;
      selR = PUNISH[rule][0].r;
    }

    bd.innerHTML =
      '<div class="z-lb">ID игрока</div>' +
      '<div style="display:flex;gap:8px;align-items:center">' +
      '<input class="z-in" id="p-id" type="text" inputmode="numeric" placeholder="123456" style="flex:1;font-size:16px !important;margin:0">' +
      '<button type="button" class="z-s" id="p-paste-id" style="min-width:110px;min-height:48px;font-size:13px;font-weight:700">📋 Вставить ID</button>' +
      '</div>' +
      '<div class="z-lb">Тип</div><select class="z-in" id="p-type">' +
      '<option value="mute">Mute</option><option value="jail">Jail</option><option value="ban">Ban (дни)</option>' +
      '<option value="permb">PermBan</option><option value="kick">Kick</option><option value="warn">Warn</option>' +
      '<option value="reportmute">Report Mute</option></select>' +
      '<div class="z-lb">Срок (мин / дни)</div><input class="z-in" id="p-time" type="number" value="' + selTime + '">' +
      '<div class="z-lb">Причина</div><input class="z-in" id="p-reason" type="text" value="' + selR + '">' +
      '<div class="z-sec">⭐ Частые</div><div id="p-freq"></div>' +
      '<div class="z-sec">Предпросмотр</div><div class="z-prev" id="p-prev">—</div>' +
      '<div class="z-act">' +
      '<button type="button" class="z-p" id="p-copy">📋 СКОПИРОВАТЬ КОМАНДУ</button>' +
      '</div>' +
      '<div class="z-act" style="margin-top:8px">' +
      '<button type="button" class="z-s" id="p-test-copy">📋 ТЕСТ КОПИРОВАНИЯ</button>' +
      '</div>' +
      '<div id="p-diag" style="margin-top:10px;padding:10px;background:#111;border-radius:8px;font-size:12px;color:#8f8;font-family:monospace;white-space:pre-wrap">[diag] waiting click…</div>';

    var elId = document.getElementById("p-id");
    var elType = document.getElementById("p-type");
    var pasteBtn = document.getElementById("p-paste-id");
    if (pasteBtn) {
      pasteBtn.onclick = function (e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        function fill(txt) {
          txt = String(txt || "").replace(/\D/g, "").trim();
          if (!txt) { alert("В буфере нет числа"); return; }
          elId.value = txt;
          elId.dispatchEvent(new Event("input", {bubbles:true}));
          upd();
        }
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(fill).catch(function () {
            var t = prompt("Вставьте ID:", "");
            if (t) fill(t);
          });
        } else {
          var t = prompt("Вставьте ID:", "");
          if (t) fill(t);
        }
      };
    }
    var elTime = document.getElementById("p-time");
    var elReason = document.getElementById("p-reason");
    var elPrev = document.getElementById("p-prev");
    var elDiag = document.getElementById("p-diag");
    elType.value = selT;

    function build() {
      var id = elId.value.trim() || "ID";
      var type = elType.value;
      var time = elTime.value.trim() || "0";
      var reason = elReason.value.trim() || "причина";
      var sig = S.signature || "";
      var fmt = (S.cmd && S.cmd[type]) || ("/" + type + " {id} {time} {reason} {sig}");
      return fmt.replace(/\{id\}/g, id).replace(/\{time\}/g, time).replace(/\{reason\}/g, reason).replace(/\{sig\}/g, sig).trim();
    }
    function upd() { elPrev.textContent = build(); }
    [elId, elType, elTime, elReason].forEach(function (el) {
      el.addEventListener("input", upd);
      el.addEventListener("change", upd);
    });
    upd();

    S.frequent.forEach(function (fp) {
      var ch = document.createElement("span");
      ch.className = "z-chip";
      ch.textContent = fp.label;
      ch.onclick = function () {
        elType.value = fp.type;
        elTime.value = fp.time;
        upd();
      };
      document.getElementById("p-freq").appendChild(ch);
    });

    if (rule && PUNISH[rule]) {
      var box = document.createElement("div");
      box.innerHTML = '<div class="z-sec">Варианты ' + rule + "</div>";
      PUNISH[rule].forEach(function (v) {
        var ch = document.createElement("span");
        ch.className = "z-chip";
        ch.textContent = v.l;
        ch.onclick = function () {
          elType.value = v.t;
          elTime.value = v.time;
          elReason.value = v.r;
          upd();
        };
        box.appendChild(ch);
      });
      var firstSec = bd.querySelector(".z-sec");
      if (firstSec) bd.insertBefore(box, firstSec);
    }

    // ---- Привязка кнопок с диагностикой (click + touchend, без двойного срабатывания) ----
    var btnCopy = document.getElementById("p-copy");
    var btnTest = document.getElementById("p-test-copy");

    console.log("[BR COPY] bind: btnCopy=", !!btnCopy, "btnTest=", !!btnTest);

    function setDiag(msg) {
      console.log(msg);
      if (elDiag) elDiag.textContent = msg;
    }

    var lastFire = 0;
    function bindOnce(btn, handler) {
      if (!btn) {
        setDiag("[BR COPY] BUTTON NOT FOUND");
        return;
      }
      // сброс старых
      btn.onclick = null;
      var locked = false;
      function run(e, via) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        var now = Date.now();
        if (locked || (now - lastFire < 600)) {
          console.log("[BR COPY] skip double fire via=" + via);
          return;
        }
        locked = true;
        lastFire = now;
        try {
          handler(via);
        } finally {
          setTimeout(function () { locked = false; }, 400);
        }
      }
      btn.addEventListener("touchend", function (e) { run(e, "touchend"); }, { passive: false });
      btn.addEventListener("click", function (e) { run(e, "click"); }, false);
    }

    bindOnce(btnCopy, function (via) {
      setDiag("[BR COPY] CLICK via=" + via + "\nBUTTON ok\nGM=" + (typeof GM_setClipboard));
      console.log("[BR COPY] CLICK");
      console.log("[BR COPY] BUTTON:", btnCopy);
      console.log("[BR COPY] via:", via);
      console.log("[BR COPY] GM:", typeof GM_setClipboard);

      if (!elId.value.trim()) {
        setDiag("[BR COPY] CLICK ok, but ID empty");
        alert("Введите ID игрока");
        return;
      }

      var cmd = build();
      console.log("[BR COPY] TEXT:", cmd);
      console.log("[BR COPY] FINAL TEXT:", JSON.stringify(cmd));
      setDiag("[BR COPY] CLICK via=" + via + "\nTEXT=" + cmd + "\nGM=" + (typeof GM_setClipboard));

      copyPunishmentCommand(cmd, "punish-button");
    });

    // Независимая тестовая кнопка — фиксированный текст
    bindOnce(btnTest, function (via) {
      var testText = "TEST COPY 123456";
      setDiag("[BR COPY] TEST via=" + via + "\nTEXT=" + testText + "\nGM=" + (typeof GM_setClipboard));
      console.log("[BR COPY] TEST CLICK via=" + via);
      console.log("[BR COPY] FINAL TEXT:", JSON.stringify(testText));
      console.log("[BR COPY] GM:", typeof GM_setClipboard);
      copyPunishmentCommand(testText, "test-button");
    });
  }

  // ---------- BLACK LOG ----------
  function moscowNow() {
    var now = new Date();
    var utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc + 3 * 3600000);
  }
  function toLocalVal(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    var h = String(d.getHours()).padStart(2, "0");
    var min = String(d.getMinutes()).padStart(2, "0");
    return y + "-" + m + "-" + day + "T" + h + ":" + min;
  }

  function renderBlackLog() {
    nav.push(renderBlackLog);
    setHd("🖤 BLACK LOG", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";

    // 1. Добавляем блок выбора ника (как в наказаниях)
    renderOffenderPicker(bd);
    var autoNick = getSelectedOffenderNick() || "";

    // Функция принудительного расчета времени по МСК (без сдвигов таймзоны)
    function getMoscowString(d) {
        var utc = d.getTime() + d.getTimezoneOffset() * 60000;
        var msk = new Date(utc + 3 * 3600000);
        var y = msk.getUTCFullYear();
        var m = String(msk.getUTCMonth() + 1).padStart(2, "0");
        var day = String(msk.getUTCDate()).padStart(2, "0");
        var h = String(msk.getUTCHours()).padStart(2, "0");
        var min = String(msk.getUTCMinutes()).padStart(2, "0");
        return y + "-" + m + "-" + day + "T" + h + ":" + min;
    }

    var now = new Date();
    var startD = new Date(now.getTime() - 6 * 3600000);

    // 2. Создаем отдельный блок для инпутов, чтобы не сломать выбор ника
    var formWrap = document.createElement("div");
    formWrap.innerHTML =
      '<div class="z-lb">Ник</div><input class="z-in" id="bl-nick" type="text" placeholder="Nickname" value="' + autoNick.replace(/"/g, '&quot;') + '">' +
      '<div class="z-lb">Начало (МСК)</div><input class="z-in" id="bl-start" type="datetime-local" value="' + getMoscowString(startD) + '">' +
      '<div class="z-lb">Конец (МСК)</div><input class="z-in" id="bl-end" type="datetime-local" value="' + getMoscowString(now) + '">' +
      '<div class="z-sec">Быстрые</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">' +
      '<button class="z-s" id="bl-6" style="flex:1;min-width:90px">6 ЧАСОВ</button>' +
      '<button class="z-s" id="bl-24" style="flex:1;min-width:90px">24 ЧАСА</button>' +
      '<button class="z-s" id="bl-td" style="flex:1;min-width:90px">СЕГОДНЯ</button>' +
      '<button class="z-s" id="bl-3" style="flex:1;min-width:90px">3 ДНЯ</button></div>' +
      '<div class="z-act"><button class="z-p" id="bl-go">🔎 ПЕРЕЙТИ В ЛОГ</button></div>';
    bd.appendChild(formWrap);

    // 3. Исправляем кнопки быстрого выбора (теперь они 100% меняют время)
    function setH(hours) {
      var n = new Date();
      var st = new Date(n.getTime() - hours * 3600000);
      document.getElementById("bl-start").value = getMoscowString(st);
      document.getElementById("bl-end").value = getMoscowString(n);
    }
    document.getElementById("bl-6").onclick = function () { setH(6); };
    document.getElementById("bl-24").onclick = function () { setH(24); };
    document.getElementById("bl-3").onclick = function () { setH(72); };
    document.getElementById("bl-td").onclick = function () {
      var n = new Date();
      var utc = n.getTime() + n.getTimezoneOffset() * 60000;
      var msk = new Date(utc + 3 * 3600000);
      msk.setUTCHours(0, 0, 0, 0);
      var startOfDayMsk = new Date(msk.getTime() - 3 * 3600000);
      document.getElementById("bl-start").value = getMoscowString(startOfDayMsk);
      document.getElementById("bl-end").value = getMoscowString(n);
    };

    function normalizeLogDT(raw) {
      if (!raw) return "";
      var s = String(raw).trim().replace("T", " ");
      s = s.replace(/\.\d+/, "").replace(/Z$/i, "").replace(/[+-]\d{2}:?\d{2}$/, "");
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s = s + " 00:00";
      var m = s.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})(?::\d{2})?/);
      if (m) {
        var hh = m[2].length === 1 ? "0" + m[2] : m[2];
        s = m[1] + " " + hh + ":" + m[3];
      }
      return s;
    }

    function encodeLogDT(s) {
      return String(s).replace(/ /g, "%20");
    }

    // 4. Переход в логи
    document.getElementById("bl-go").onclick = function () {
      var nick = document.getElementById("bl-nick").value.trim();
      if (!nick) { alert("Введите ник"); return; }
      var rawStart = document.getElementById("bl-start").value;
      var rawEnd = document.getElementById("bl-end").value;
      var tstart = normalizeLogDT(rawStart);
      var tend = normalizeLogDT(rawEnd);
      if (!tstart || !tend) { alert("Укажите дату и время начала/окончания"); return; }

      // ISO с зоной МСК (+03:00) — сайт логов часто ждёт именно такой формат
      function toIsoMsk(s) {
        return s.replace(" ", "T") + ":00+03:00";
      }
      var isoStart = toIsoMsk(tstart);
      var isoEnd = toIsoMsk(tend);

      var url = "https://logs.blackrussia.online/gslogs/87/?" +
        "tstart=" + encodeURIComponent(isoStart) +
        "&tend=" + encodeURIComponent(isoEnd) +
        "&time__gte=" + encodeURIComponent(isoStart) +
        "&time__lte=" + encodeURIComponent(isoEnd) +
        "&ci=-1" +
        "&pname=" + encodeURIComponent(nick);

      window.location.href = url;
    };
  }

  // ---------- ПРЕФИКСЫ ----------
  function renderPrefixes() {
    nav.push(renderPrefixes);
    setHd("📌 ПРЕФИКСЫ", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML = "";
    var list = [
      { id: PREFIX.WATCHED, name: "На рассмотрении" },
      { id: PREFIX.ACCEPT, name: "Одобрено" },
      { id: PREFIX.UNACCEPT, name: "Отказано" },
      { id: PREFIX.CLOSE, name: "Закрыто" },
      { id: PREFIX.RESHENO, name: "Решено" },
      { id: PREFIX.MAIN_ADMIN, name: "Главному администратору" },
      { id: PREFIX.TECH, name: "Тех. специалисту" },
      { id: PREFIX.COMMAND, name: "Команда проекта" },
      { id: PREFIX.MODERATION, name: "Руководству модерации" },
      { id: PREFIX.SPECIAL_ADMIN, name: "Специальному администратору" }
    ];
    list.forEach(function (p) {
      var b = document.createElement("button");
      b.className = "z-btn";
      b.innerHTML = '<span class="lb">' + p.name + "</span>";
      b.onclick = function () {
        editThreadData(p.id, false);
        alert("Префикс «" + p.name + "» установлен");
        closeP();
      };
      bd.appendChild(b);
    });
  }

  // ---------- НАСТРОЙКИ ----------
  function renderMyAnswers() {
    nav.push(renderMyAnswers);
    setHd("📝 МОИ ОТВЕТЫ", true);
    var bd = document.getElementById("z-bd");
    var list = []; try { list = JSON.parse(localStorage.getItem("km_custom_answers") || GM_getValue("km_custom_answers", "[]")); } catch(e) { list = []; }
    bd.innerHTML = '<div id="my-list"></div>' +
      '<button class="z-btn" id="add-ans" style="margin-top:12px"><span class="ic">➕</span><span class="lb">Добавить новый ответ</span></button>';
    document.getElementById("add-ans").onclick = function() { renderEditAnswer(-1); };
    var el = document.getElementById("my-list");
    if (!list.length) { el.innerHTML = '<div style="color:#888;padding:10px">Нет ответов</div>'; return; }
    list.forEach(function(a, i) {
      var d = document.createElement("div");
      d.style.cssText = "padding:12px;background:rgba(255,255,255,.05);border-radius:10px;margin:8px 0";
      d.innerHTML = '<div style="font-weight:bold">' + a.name + '</div>' +
        '<div style="font-size:11px;color:#888;margin:4px 0">Баннер: ' + (a.banner ? "✅" : "❌") + '</div>' +
        '<button class="ins" style="background:#10b981;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer;margin-right:4px">Вставить</button>' +
        '<button class="ed" style="background:#3b82f6;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer;margin-right:4px">Изменить</button>' +
        '<button class="del" style="background:#ef4444;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer">Удалить</button>';
      d.querySelector(".del").onclick = function() { list.splice(i,1); var j = JSON.stringify(list); GM_setValue("km_custom_answers", j); localStorage.setItem("km_custom_answers", j); renderMyAnswers(); };
      d.querySelector(".ed").onclick = function() { renderEditAnswer(i); };
      d.querySelector(".ins").onclick = function() {
        var content = a.text || "";
        var banner = (a.banner || "").trim();
        var bannerBot = (a.bannerBot || "").trim();
        if (banner) content = "[IMG]" + banner + "[/IMG]\n" + content;
        if (bannerBot) content = content + "\n[IMG]" + bannerBot + "[/IMG]";
        if (a.align === "center") content = "[CENTER]" + content + "[/CENTER]";
        else if (a.align === "right") content = "[RIGHT]" + content + "[/RIGHT]";
        if (a.font && a.font !== "Arial") content = "[FONT=" + a.font + "]" + content + "[/FONT]";
        var ed = document.querySelector('.fr-element.fr-view') || document.querySelector('textarea[name="message"]');
        if (ed) {
          ed.focus();
          if (ed.tagName === "TEXTAREA") { ed.value = (ed.value || "") + content; ed.dispatchEvent(new Event("input")); }
          else { document.execCommand("insertText", false, content); }
          alert("Вставлено: " + (banner ? "с баннером" : "без"));
        } else { if (navigator.clipboard) navigator.clipboard.writeText(content); alert("Скопировано"); }
        closeP();
      };
      el.appendChild(d);
    });
  }

  function renderEditAnswer(idx) {
    nav.push(function() { renderEditAnswer(idx); });
    setHd(idx < 0 ? "➕ НОВЫЙ ОТВЕТ" : "✏️ ИЗМЕНИТЬ", true);
    var bd = document.getElementById("z-bd");
    var list = []; try { list = JSON.parse(localStorage.getItem("km_custom_answers") || GM_getValue("km_custom_answers", "[]")); } catch(e) { list = []; }
    var a = idx >= 0 ? list[idx] : { name: "", text: "", banner: "", bannerBot: "", font: "Arial", align: "left" };
    bd.innerHTML = 
      '<div class="z-lb">Название</div><input class="z-in" id="a-name" value="' + (a.name||"") + '">' +
      '<div class="z-lb">Текст</div><textarea class="z-in" id="a-text" rows="4">' + (a.text||"") + '</textarea>' +
      '<div class="z-sec">Параметры этого ответа</div>' +
      '<div class="z-lb">Верхний баннер (URL)</div><input class="z-in" id="a-banner" value="' + (a.banner||"") + '" placeholder="https://...">' +
      '<div class="z-lb">Нижний баннер (URL)</div><input class="z-in" id="a-banner-bot" value="' + (a.bannerBot||"") + '" placeholder="https://...">' +
      '<div class="z-lb">Шрифт</div><select class="z-in" id="a-font"><option value="Arial">Arial</option><option value="Times New Roman">Times</option><option value="Verdana">Verdana</option><option value="Georgia">Georgia</option><option value="Courier New">Courier</option></select>' +
      '<div class="z-lb">Выравнивание</div><select class="z-in" id="a-align"><option value="left">Слева</option><option value="center">По центру</option><option value="right">Справа</option></select>' +
      '<div class="z-act" style="margin-top:16px"><button class="z-p" id="a-save">💾 Готово</button></div>';
    document.getElementById("a-font").value = a.font || "Arial";
    document.getElementById("a-align").value = a.align || "left";
    document.getElementById("a-save").onclick = function() {
      var name = document.getElementById("a-name").value.trim();
      var txt = document.getElementById("a-text").value.trim();
      if (!name || !txt) { alert("Заполните название и текст"); return; }
      var item = { name: name, text: txt, banner: document.getElementById("a-banner").value.trim(), bannerBot: document.getElementById("a-banner-bot").value.trim(), font: document.getElementById("a-font").value, align: document.getElementById("a-align").value };
      if (idx >= 0) list[idx] = item; else list.push(item);
      var json = JSON.stringify(list); GM_setValue("km_custom_answers", json); localStorage.setItem("km_custom_answers", json);
      alert("Сохранено");
      renderMyAnswers();
    };
  }

  function renderAnswerSettings() {
    nav.push(renderAnswerSettings);
    setHd("⚙️ НАСТРОЙКИ ОТВЕТОВ", true);
    var bd = document.getElementById("z-bd");
    var cfg = {
      top: localStorage.getItem("brAnswerBanTop") || "",
      mid: localStorage.getItem("brAnswerImage") || "",
      bot: localStorage.getItem("brAnswerBanBot") || ""
    };
    bd.innerHTML = 
      '<div style="background:rgba(59,130,246,.1);padding:12px;border-radius:8px;margin-bottom:12px;font-size:12px;color:#93c5fd">Как скопировать ссылку: открой галерею → нажми на картинку → "Чистая ссылка". Вставь сюда.</div>' +
      '<div class="z-sec">Баннеры для всех шаблонов</div>' +
      '<div class="z-lb">Верхний баннер (URL)</div><input class="z-in" id="g-top" value="' + (cfg.top||"") + '" placeholder="https://...">' +
      '<div class="z-lb">Разделитель (URL)</div><input class="z-in" id="g-mid" value="' + (cfg.mid||"") + '" placeholder="https://...">' +
      '<div class="z-lb">Нижний баннер (URL)</div><input class="z-in" id="g-bot" value="' + (cfg.bot||"") + '" placeholder="https://...">' +
      '<div class="z-sec">Форматирование</div>' +
      '<div class="z-lb">Шрифт</div><select class="z-in" id="g-font"><option value="Arial">Arial</option><option value="Times New Roman">Times</option><option value="Verdana">Verdana</option><option value="Georgia">Georgia</option><option value="Courier New">Courier</option></select>' +
      '<div class="z-lb">Выравнивание</div><select class="z-in" id="g-align"><option value="left">Слева</option><option value="center">По центру</option><option value="right">Справа</option></select>' +
      '<div class="z-act" style="margin-top:16px"><button class="z-p" id="g-save">💾 Готово</button></div>';
    document.getElementById("g-font").value = cfg.font || "Arial";
    document.getElementById("g-align").value = cfg.align || "left";
    document.getElementById("g-save").onclick = function() {
      function stripImg(u) { return (u||"").replace(/\[IMG\]/gi, "").replace(/\[\/IMG\]/gi, "").trim(); }
      var newCfg = {
        top: stripImg(document.getElementById("g-top").value),
        mid: stripImg(document.getElementById("g-mid").value),
        bot: stripImg(document.getElementById("g-bot").value),
        font: document.getElementById("g-font").value,
        align: document.getElementById("g-align").value
      };
      GM_setValue("km_global_answer_cfg", JSON.stringify(newCfg));
      localStorage.setItem("brAnswerBanTop", newCfg.top);
      localStorage.setItem("brAnswerImage", newCfg.mid);
      localStorage.setItem("brAnswerBanBot", newCfg.bot);
      alert("Сохранено!");
    };
  }

    function renderSettings() {
    nav.push(renderSettings);
    setHd("⚙️ НАСТРОЙКИ", true);
    var bd = document.getElementById("z-bd");
    bd.innerHTML =
      '<div class="z-lb">Подпись (signature)</div><input class="z-in" id="s-sig" value="' + (S.signature || "") + '">' +
      '<div class="z-lb">Формат Mute</div><input class="z-in" id="s-mute" value="' + (S.cmd.mute || "") + '">' +
      '<div class="z-lb">Формат Jail</div><input class="z-in" id="s-jail" value="' + (S.cmd.jail || "") + '">' +
      '<div class="z-lb">Формат Ban</div><input class="z-in" id="s-ban" value="' + (S.cmd.ban || "") + '">' +
      '<div class="z-lb">Формат PermBan</div><input class="z-in" id="s-permb" value="' + (S.cmd.permb || "") + '">' +
      '<div class="z-sec">Свой ответ</div>' +
      '<div class="z-lb">Баннер сверху (URL)</div><input class="z-in" id="s-banner-top" placeholder="https://…">' +
      '<div class="z-lb">Приветствие</div><input class="z-in" id="s-greet" placeholder="Здравствуйте, {{user.mention}}!">' +
      '<div class="z-lb">Баннер снизу / разделитель (URL)</div><input class="z-in" id="s-banner-bot" placeholder="https://…">' +
      '<div class="z-act" style="margin-top:16px"><button class="z-p" id="s-save">💾 СОХРАНИТЬ</button></div>' +
      '<p style="color:#888;font-size:12px;margin-top:10px">Плейсхолдеры: {id} {time} {reason} {sig}</p>';
    // load custom reply settings
    try {
      var cr = JSON.parse(localStorage.getItem("km_custom_reply") || "{}");
      document.getElementById("s-banner-top").value = cr.top || "";
      document.getElementById("s-greet").value = cr.greet || "";
      document.getElementById("s-banner-bot").value = cr.bot || "";
    } catch(e) {}
    document.getElementById("s-save").onclick = function () {
      S.signature = document.getElementById("s-sig").value.trim();
      S.cmd.mute = document.getElementById("s-mute").value.trim();
      S.cmd.jail = document.getElementById("s-jail").value.trim();
      S.cmd.ban = document.getElementById("s-ban").value.trim();
      S.cmd.permb = document.getElementById("s-permb").value.trim();
      saveS(S);
      try {
        localStorage.setItem("km_custom_reply", JSON.stringify({
          top: document.getElementById("s-banner-top").value.trim(),
          greet: document.getElementById("s-greet").value.trim(),
          bot: document.getElementById("s-banner-bot").value.trim()
        }));
      } catch(e) {}
      alert("✅ Сохранено");
    };
  }

  // ---------- LAUNCH ----------
  function addUI() {
    if (document.getElementById("z-fab")) return;
    injectCSS();
    var fab = document.createElement("button");
    fab.id = "z-fab";
    fab.innerHTML = "";
    fab.title = "Панель";
    fab.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      openP(renderMain);
    };
    document.body.appendChild(fab);

    var pfab = document.createElement("button");
    pfab.id = "z-pfab";
    pfab.innerHTML = "🎨";
    pfab.title = "Оформление";
    pfab.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      openPlayer(renderPlayerMenu);
    };
    document.body.appendChild(pfab);

    var reply = document.querySelector(".button--icon--reply");
    if (reply && !document.getElementById("z-quick")) {
      var q = document.createElement("button");
      q.id = "z-quick";
      q.type = "button";
      q.innerHTML = "⚡ МЕНЮ";
      q.style.cssText = "margin-left:8px;padding:8px 14px;background:#1a1a1a;border:1px solid #dc2626;border-radius:6px;color:#fff;font-weight:bold;cursor:pointer;font-size:13px";
      q.onclick = function (e) { e.preventDefault(); openP(renderMain); };
      reply.parentNode.insertBefore(q, reply.nextSibling);
    }
    // Кнопка оформления для игроков рядом с ответом
    if (reply && !document.getElementById("z-player-btn")) {
      var pb = document.createElement("button");
      pb.id = "z-player-btn";
      pb.type = "button";
      pb.innerHTML = "🎨 ОФОРМЛЕНИЕ";
      pb.style.cssText = "margin-left:8px;padding:8px 14px;background:linear-gradient(135deg,#00d4ff,#7c3aed);border:none;border-radius:12px;color:#fff;font-weight:bold;cursor:pointer;font-size:13px;box-shadow:0 0 12px rgba(0,212,255,.4)";
      pb.onclick = function (e) { e.preventDefault(); openPlayer(renderPlayerMenu); };
      reply.parentNode.insertBefore(pb, reply.nextSibling);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addUI);
  } else {
    addUI();
  }
  setInterval(function () {
    if (!document.getElementById("z-fab")) addUI();
  }, 2500);

})();
// ==================== iOS / SCROLL / SIZE FIX ====================
(function(){
    'use strict';
    if (window.__brIosFix) return;
    window.__brIosFix = true;

    // ---------- CSS ----------
    var st = document.createElement('style');
    st.id = 'x-ios-fix-css';
    st.textContent = `
        /* Жёсткий лок скролла за модалками (работает на iOS Safari) */
        html.x-lock #z-fab, html.x-lock #z-ov, html.x-lock .x-dock {
            position: fixed !important;
            z-index: 100001;
        }
        html.x-lock, body.x-lock {
            overflow: hidden !important;
            position: fixed !important;
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
            touch-action: none;
        }
        body.x-lock { overscroll-behavior: contain; }

        /* Меню модератора — шире на больших экранах, ниже по высоте */
        #z-ov {
            align-items: flex-end !important;
            padding: 0 4px env(safe-area-inset-bottom, 0) !important;
        }
        #z-sheet {
            width: min(94vw, 480px) !important;
            max-width: min(94vw, 480px) !important;
            max-height: 78vh;
            max-height: 78dvh;
            zoom: 1 !important;
            position: relative !important;
        }
        #z-bd {
            overflow-y: auto !important;
            -webkit-overflow-scrolling: touch;
            max-height: calc(78vh - 60px);
        }
        #z-ov {
            position: fixed !important;
            inset: 0 !important;
            z-index: 100000 !important;
        }
        #z-fab {
            position: fixed !important;
            z-index: 99999 !important;
        }
        /* Шапка меню всегда сверху и не уезжает */
        #z-hd {
            position: sticky !important;
            top: 0 !important;
            z-index: 50;
            flex-shrink: 0;
        }

        /* Панель «Оформление» — ниже и не на весь экран */
        .x-ui .x-box {
            width: min(96vw, 760px) !important;
            max-height: 80vh;
            max-height: 80dvh;
        }

        /* iOS: запрет авто-зума на инпутах (иначе крестик уезжает и страница приближается) */
        @supports (-webkit-touch-callout: none) {
            #z-ov input, #z-ov select, #z-ov textarea,
            .x-ui input, .x-ui select, .x-ui textarea,
            #z-ov input[type="file"], .x-ui input[type="file"] {
                font-size: 16px !important;
                -webkit-text-size-adjust: 100% !important;
                touch-action: manipulation;
            }
        }
        #z-ov input[type="text"], #z-ov input[type="datetime-local"],
        #z-ov input[type="number"], #z-ov input[type="search"] {
            font-size: 16px !important;
        }
        /* Пока открыта панель — запрещаем дополнительный зум от фокуса */
        html.x-lock meta[name="viewport"] { }
    `;
    (document.head || document.documentElement).appendChild(st);

    // ---------- Лок body-scroll ----------
    var locked = false, savedY = 0;
    function pinMenus(y) {
        // Только FAB и док. Оверлей меню не сдвигаем — иначе при прокрутке
        // вниз он уезжает и открывается наполовину.
        ['#z-fab', '.x-dock'].forEach(function (sel) {
            var el = document.querySelector(sel);
            if (!el) return;
            if (!el.getAttribute('data-km-pin')) {
                el.setAttribute('data-km-pin', el.style.transform || '');
            }
            el.style.transform = 'translateY(' + y + 'px)';
        });
        var ov = document.getElementById('z-ov');
        if (ov) ov.style.transform = '';
    }
    function unpinMenus() {
        ['#z-fab', '.x-dock'].forEach(function (sel) {
            var el = document.querySelector(sel);
            if (!el) return;
            var prev = el.getAttribute('data-km-pin');
            if (prev != null) el.style.transform = prev;
            el.removeAttribute('data-km-pin');
        });
        var ov = document.getElementById('z-ov');
        if (ov) ov.style.transform = '';
    }
    function lock() {
        if (locked) return;
        savedY = window.scrollY || window.pageYOffset || 0;
        document.body.style.top = '-' + savedY + 'px';
        document.documentElement.classList.add('x-lock');
        document.body.classList.add('x-lock');
        locked = true;
        pinMenus(savedY);
        // Запрещаем iOS зумить при фокусе инпута
        var m = document.querySelector('meta[name="viewport"]');
        if (m && !m.getAttribute('data-km-orig')) {
            m.setAttribute('data-km-orig', m.content || '');
        }
        function forceNoZoom() {
            var meta = document.querySelector('meta[name="viewport"]');
            if (!meta) return;
            var c = meta.content || '';
            // Берём текущий initial-scale и ставим maximum равным ему —
            // страница не может приблизиться больше текущего масштаба.
            var mInit = c.match(/initial-scale=([0-9.]+)/);
            var sc = mInit ? mInit[1] : '1.0';
            var fixed = c
                .replace(/maximum-scale=[^,]*/g, 'maximum-scale=' + sc)
                .replace(/user-scalable=[^,]*/g, 'user-scalable=no');
            if (fixed.indexOf('maximum-scale') === -1) fixed += ', maximum-scale=' + sc;
            if (fixed.indexOf('user-scalable') === -1) fixed += ', user-scalable=no';
            if (meta.content !== fixed) meta.content = fixed;
        }
        forceNoZoom();
        // Глушим наблюдатель масштаба, пока меню открыто
        if (window.brScaleObserver) { try { window.brScaleObserver.disconnect(); } catch (e) {} }
        if (!window.__brNoZoomIv) {
            window.__brNoZoomIv = setInterval(function () {
                if (document.documentElement.classList.contains('x-lock')) forceNoZoom();
            }, 200);
        }
    }
    function unlock() {
        if (!locked) return;
        document.documentElement.classList.remove('x-lock');
        document.body.classList.remove('x-lock');
        document.body.style.top = '';
        locked = false;
        unpinMenus();
        window.scrollTo(0, savedY);
        var m = document.querySelector('meta[name="viewport"]');
        if (m && m.getAttribute('data-km-orig')) {
            m.content = m.getAttribute('data-km-orig');
            m.removeAttribute('data-km-orig');
        }
        // Сброс возможного зума: переустановка viewport заставляет iOS вернуться
        setTimeout(function () {
            var meta = document.querySelector('meta[name="viewport"]');
            if (!meta) return;
            var c = meta.content;
            meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0';
            setTimeout(function () { meta.content = c; }, 50);
        }, 30);
    }

    // ---------- Синк с visualViewport (клавиатура/зум на iPhone) ----------
    var vv = window.visualViewport;
    function vvSync() {
        if (!vv) return;
        var sheet = document.getElementById('z-sheet');
        var box = document.querySelector('.x-ui.active .x-box');
        var maxH = Math.max(240, Math.min(vv.height - 20, window.innerHeight * 0.8));
        if (sheet) sheet.style.setProperty('max-height', maxH + 'px', 'important');
        if (box) box.style.setProperty('max-height', maxH + 'px', 'important');
    }
    if (vv) {
        vv.addEventListener('resize', vvSync);
        vv.addEventListener('scroll', vvSync);
    }

    // ---------- Наблюдение за открытием/закрытием ----------
    function sync() {
        var hasOv = !!document.getElementById('z-ov');
        var hasUi = !!document.querySelector('.x-ui.active');
        if (hasOv || hasUi) lock(); else unlock();
        vvSync();
    }
    new MutationObserver(sync).observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'id']
    });
    sync();
})();
// ==================== / iOS / SCROLL / SIZE FIX ====================
// ==================== SCALE + MOD MENU PATCH v3 ====================
(function(){
    'use strict';
    if (window.__brScaleModPatch) return;
    window.__brScaleModPatch = true;

    // ---------- 1. Масштаб: по умолчанию 80, всегда включён ----------
    var MIGRATED = 'km_scale_migrated_v4';
    if (!GM_getValue(MIGRATED, false)) {
        var curScale   = GM_getValue('uiScale', 100);
        var curEnabled = GM_getValue('uiScaleEnabled', false);
        var needReload = false;

        // Для новых установок и старого дефолта 100% ставим 80%
        if (curScale === 100 || curScale === 75) {
            GM_setValue('uiScale', 80);
            needReload = true;
        }
        if (!curEnabled) {
            GM_setValue('uiScaleEnabled', true);
            needReload = true;
        }
        GM_setValue(MIGRATED, true);

        if (needReload) {
            setTimeout(function(){ location.reload(); }, 200);
            return;
        }
    }

    // ---------- 2. Убираем тумблер «Включить масштабирование» ----------
    function hideScaleToggle() {
        var tog = document.getElementById('ui-scale-on');
        if (!tog) return;
        var row = tog.closest('.x-row');
        if (row) row.remove();
        var grp = document.getElementById('set-scale-group');
        if (grp) grp.style.display = 'block';
    }

    // ---------- 3. Меню: «МОЙ VK» → «БАГИ / ПРЕДЛОЖЕНИЯ (VK)» ----------
    function patchModMenu() {
        var ov = document.getElementById('z-ov');
        if (!ov) return;
        var btns = ov.querySelectorAll('.z-btn');
        for (var i = 0; i < btns.length; i++) {
            var lbl = btns[i].querySelector('.lb');
            if (!lbl) continue;
            var t = lbl.textContent.trim();
            if (t === 'МОЙ VK' || t === 'МОЙ ВК') {
                lbl.textContent = 'БАГИ / ПРЕДЛОЖЕНИЯ (VK)';
                var ic = btns[i].querySelector('.ic');
                if (ic) ic.textContent = '🐞';
                btns[i].onclick = function(e) {
                    if (e) { e.preventDefault(); e.stopPropagation(); }
                    window.open('https://vk.com/id860948722', '_blank');
                };
            }
        }
    }

    // ---------- 4. Наблюдатель ----------
    function all() { hideScaleToggle(); patchModMenu(); }
    var mo = new MutationObserver(all);

    mo.observe(document.body, { childList: true, subtree: true });
    all();
    setInterval(all, 800);

// Apply saved style on page load
(function() {
  function applyStyle() {
    var st = GM_getValue("km_style_cfg", null);
    if (!st) return;
    var r = document.documentElement.style;
    if (st.primary) r.setProperty("--km-primary", st.primary);
    if (st.accent) r.setProperty("--km-accent", st.accent);
    if (st.border) r.setProperty("--km-border", st.border);
    if (st.l1) r.setProperty("--km-l1", st.l1);
    if (st.l2) r.setProperty("--km-l2", st.l2);
    if (st.l3) r.setProperty("--km-l3", st.l3);
    if (st.blockBg) {
      var hex = st.blockBg.replace("#","");
      var rgb = parseInt(hex,16);
      r.setProperty("--km-bbg-r", (rgb>>16)&255);
      r.setProperty("--km-bbg-g", (rgb>>8)&255);
      r.setProperty("--km-bbg-b", rgb&255);
    }
  }
  applyStyle();
  setTimeout(applyStyle, 500);
  setTimeout(applyStyle, 1500);
})();

})();
// ==================== / SCALE + MOD MENU PATCH v3 ====================

// Random banner from selected category
(function() {
    window.kmSelectedCat = 'Аниме (ПК)';
    
    // Track category clicks
    document.addEventListener('click', function(e) {
        var el = e.target;
        var t = el.textContent || '';
        // Check if clicked on category button
        if (t.includes('(ПК)') || t.includes('(Тел)')) {
            var name = t.split('·')[0].split('-')[0].trim();
            window.kmSelectedCat = name;
            console.log('[KM] Cat:', name);
        }
    }, true);
    
    // Random from selected category
    document.addEventListener('click', function(e) {
        var btn = e.target.closest('#ui-rand-btn');
        if (!btn) return;
        e.stopPropagation();
        setTimeout(function() {
            var cat = window.kmSelectedCat;
            var list = WALLPAPER_GALLERY[cat];
            if (!list) {
                // Try partial match
                for (var k in WALLPAPER_GALLERY) {
                    if (k.includes(cat.split(' ')[0])) { list = WALLPAPER_GALLERY[k]; break; }
                }
            }
            if (list && list.length) {
                var el = document.getElementById('ui-bg');
                if (el) {
                    el.value = list[Math.floor(Math.random() * list.length)];
                    console.log('[KM] Random from', cat);
                }
            }
        }, 50);
    });
    
    // Add toggle buttons
    setInterval(function() {
        var r = document.getElementById('ui-rand-btn');
        if (!r || document.getElementById('km-dev-btns')) return;
        var d = document.createElement('div');
        d.id = 'km-dev-btns';
        d.style.cssText = 'display:flex;gap:4px;margin-top:8px;';
        var pcActive = window.kmDevMode === 'pc';
        d.innerHTML = '<button id="km-pc" style="padding:6px 12px;background:' + (pcActive?'#3b82f6':'#333') + ';color:#fff;border:none;border-radius:6px;font-size:11px;cursor:pointer">💻 ПК</button><button id="km-ph" style="padding:6px 12px;background:' + (!pcActive?'#10b981':'#333') + ';color:#fff;border:none;border-radius:6px;font-size:11px;cursor:pointer">📱 ТЕЛ</button>';
        r.parentNode.appendChild(d);
        
        document.getElementById('km-pc').onclick = function() {
            window.kmDevMode = 'pc';
            localStorage.setItem('km_dev', 'pc');
            this.style.background = '#3b82f6';
            document.getElementById('km-ph').style.background = '#333';
        };
        document.getElementById('km-ph').onclick = function() {
            window.kmDevMode = 'phone';
            localStorage.setItem('km_dev', 'phone');
            this.style.background = '#10b981';
            document.getElementById('km-pc').style.background = '#333';
        };
    }, 1500);
})();

// Filter buttons for categories
(function() {
    var mode = 'all';
    setInterval(function() {
        var cats = document.getElementById('x-gal-cats');
        if (!cats || document.getElementById('km-filter')) return;
        
        var filter = document.createElement('div');
        filter.id = 'km-filter';
        filter.style.cssText = 'display:flex;gap:6px;margin-bottom:8px;';
        filter.innerHTML = '<button data-m="phone" style="padding:6px 12px;background:#10b981;color:#fff;border:none;border-radius:6px;font-size:11px;cursor:pointer">📱 ТЕЛ</button><button data-m="pc" style="padding:6px 12px;background:#3b82f6;color:#fff;border:none;border-radius:6px;font-size:11px;cursor:pointer">💻 ПК</button><button data-m="all" style="padding:6px 12px;background:#666;color:#fff;border:none;border-radius:6px;font-size:11px;cursor:pointer">ВСЕ</button>';
        cats.parentNode.insertBefore(filter, cats);
        
        filter.onclick = function(e) {
            var m = e.target.dataset.m;
            if (!m) return;
            mode = m;
            var btns = cats.querySelectorAll('.x-cat-btn');
            btns.forEach(function(b) {
                var t = b.textContent;
                if (m === 'all') b.style.display = '';
                else if (m === 'phone' && t.includes('Тел')) b.style.display = '';
                else if (m === 'pc' && t.includes('ПК')) b.style.display = '';
                else b.style.display = 'none';
            });
        };
    }, 500);
})();

// Force category wrap
(function() {
    setInterval(function() {
        var cats = document.getElementById('x-gal-cats');
        if (!cats) return;
        cats.style.cssText = 'display:flex !important; flex-wrap:wrap !important; gap:6px; overflow:visible !important; padding:4px 0;';
    }, 500);
})();
