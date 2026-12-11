/* Royal Reloj basket: shared by index.html and checkout.html */
(function(){
  var C = {
    SHIP_FEE: 10,           // home delivery (€); showroom pickup is free
    PAY_DISCOUNT: 0,        // e.g. 0.05 = 5% off for Bizum / transferencia; 0 = off
    OFFER_END: new Date('2026-12-14T23:59:59+01:00').getTime(),
    OFFER_N: 5              // compra 4, el 5º AAA+ gratis
  };
  C.load = function(){ try { var c = JSON.parse(localStorage.getItem('rr_cart') || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } };
  C.save = function(c){ try { localStorage.setItem('rr_cart', JSON.stringify(c)); } catch (e) {} };
  C.add = function(l){ var c = C.load(), ex = c.filter(function(x){ return x.id === l.id; })[0]; if (ex) ex.q++; else c.push(l); C.save(c); return c; };
  C.count = function(c){ return (c || C.load()).reduce(function(a, l){ return a + l.q; }, 0); };
  C.eur = function(v){ return Number(v).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €'; };
  C.totals = function(cart, method, mode){
    var sub = 0, ask = false, units = [];
    cart.forEach(function(l){
      if (l.price == null) ask = true; else sub += l.price * l.q;
      if (l.aaa && l.price != null) for (var i = 0; i < l.q; i++) for (var j = 0; j < l.aaa; j++) units.push(l.price / l.aaa);
    });
    var gift = 0, need = 0, on = Date.now() < C.OFFER_END;
    if (on) { if (units.length >= C.OFFER_N) gift = Math.min.apply(null, units); else need = C.OFFER_N - units.length; }
    var after = sub - gift;
    var disc = (C.PAY_DISCOUNT && (method === 'bizum' || method === 'transfer')) ? Math.round(after * C.PAY_DISCOUNT) : 0;
    var ship = mode === 'pickup' || !cart.length ? 0 : C.SHIP_FEE;
    return { sub: sub, gift: gift, need: need, offerOn: on, disc: disc, ship: ship, total: after - disc + ship, ask: ask, count: C.count(cart) };
  };
  // build a basket line from a catalogue item (grade 'aaa'|'sc', opt 'aaa'|'box'|'two'|'sc')
  C.line = function(item, grade, opt){
    var p = item.p, sc = grade === 'sc', price, v;
    if (item.moissanite) { price = opt === 'box' ? p.box : p.sc; v = opt === 'box' ? 'Con caja y GRA' : 'Superclone'; }
    else if (sc) { price = p.sc; v = 'Superclone'; }
    else { price = opt === 'box' ? p.box : opt === 'two' ? p.two : p.aaa; v = opt === 'box' ? 'AAA+ con caja y docs' : opt === 'two' ? 'AAA+ · 2 unidades' : 'AAA+ sin caja'; }
    var aaa = (!item.moissanite && !sc) ? (opt === 'two' ? 2 : 1) : 0;
    var img = 'img/thumb/' + ((sc && item.scPics) ? 'sc-' : '') + item.photo + '.webp';
    var num = function(x){ return x == null ? null : +x; }, opts = null;
    // box / no box choice the customer can change in the basket
    if (item.moissanite) opts = [{ k: 'Sin caja', v: 'Superclone', price: num(p.sc) }, { k: 'Con caja y GRA', v: 'Con caja y GRA', price: num(p.box) }];
    else if (!sc && opt !== 'two') opts = [{ k: 'Sin caja', v: 'AAA+ sin caja', price: num(p.aaa) }, { k: 'Con caja', v: 'AAA+ con caja y docs', price: num(p.box) }];
    if (opts && opts.some(function(o){ return o.price == null; })) opts = null;
    return { id: item.photo + '|' + v, slug: item.photo, name: item.name, v: v, price: num(price), aaa: aaa, img: img, q: 1, opts: opts };
  };
  // switch a basket line between its options (e.g. sin caja / con caja)
  C.setOpt = function(cart, i, k){
    var l = cart[i], o = l && l.opts && l.opts[k]; if (!o) return cart;
    var id = l.slug + '|' + o.v; if (id === l.id) return cart;
    var dup = cart.filter(function(x){ return x.id === id; })[0];
    if (dup) { dup.q += l.q; cart.splice(i, 1); }
    else { l.v = o.v; l.price = o.price; l.id = id; }
    return cart;
  };
  C.optsHTML = function(l, i){
    if (!l.opts) return '';
    var base = l.opts[0].price;
    return '<span class="copts" role="group" aria-label="Caja">' + l.opts.map(function(o, k){
      var on = o.v === l.v, diff = o.price - base;
      return '<button type="button" data-opt-i="' + i + '" data-opt-k="' + k + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + o.k + (k && diff > 0 ? ' +' + diff + ' €' : '') + '</button>';
    }).join('') + '</span>';
  };
  window.RRC = C;
})();
