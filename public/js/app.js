
const API = '/api';
const money = value => new Intl.NumberFormat('cs-CZ',{style:'currency',currency:'CZK',maximumFractionDigits:0}).format(value);
const getCart = () => JSON.parse(localStorage.getItem('bytezone-cart') || '[]');
const saveCart = cart => { localStorage.setItem('bytezone-cart', JSON.stringify(cart)); updateCartCount(); };

function updateCartCount(){
    const count=getCart().reduce((s,p)=>s+p.quantity,0);
    document.querySelectorAll('#cart-count').forEach(el=>el.textContent=count);
}

function addToCart(product){
    const cart=getCart();
    const existing=cart.find(p=>p.productId===product._id);
    if(existing)existing.quantity=Math.min(99,existing.quantity+1);
    else cart.push({productId:product._id,name:product.name,price:product.price,image:product.image,quantity:1});
    saveCart(cart);
    alert('Produkt byl přidán do košíku.');
}

function productCard(p){
    return `<article class="product-card"><a href="/product.html?id=${p._id}"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/600x400/19202b/b7f36b?text=ByteZone'"></a><div class="product-info"><span class="product-category">${p.category}</span><h3><a href="/product.html?id=${p._id}">${p.name}</a></h3><p>${p.description.slice(0,85)}${p.description.length>85?'…':''}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-small" data-add="${p._id}">+ Košík</button></div></div></article>`;
}

async function loadProducts(){
    try{
        const [all,popular]=await Promise.all([
            fetch(`${API}/products`).then(r=>r.json()),
            fetch(`${API}/products/popular`).then(r=>r.json())
        ]);
        const allEl=document.getElementById('all-products');
        const popEl=document.getElementById('popular-products');
        if(allEl)allEl.innerHTML=all.map(productCard).join('');
        if(popEl)popEl.innerHTML=popular.map(productCard).join('');
    }catch{
        ['all-products','popular-products'].forEach(id=>{
            const el=document.getElementById(id);
            if(el)el.innerHTML='<p class="muted">Produkty se nepodařilo načíst. Zkontroluj, zda běží server a MongoDB.</p>';
        });
    }
}

document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-add]');
    if(btn){
        fetch(`${API}/products/${btn.dataset.add}`)
            .then(r=>r.json())
            .then(addToCart)
            .catch(()=>alert('Produkt se nepodařilo přidat.'));
    }
});

async function loadDetail(){
    const el=document.getElementById('product-detail');
    if(!el)return;
    const id=new URLSearchParams(location.search).get('id');
    if(!id){
        el.innerHTML='<p>Chybí ID produktu. <a class="text-link" href="/products.html">Zpět na produkty</a></p>';
        return;
    }
    try{
        const r=await fetch(`${API}/products/${encodeURIComponent(id)}`);
        const p=await r.json();
        if(!r.ok)throw Error(p.message);
        document.title=`${p.name} | ByteZone`;
        el.innerHTML=`<p class="eyebrow">${p.category}</p><div class="detail-layout"><img src="${p.image}" alt="${p.name}" onerror="this.src='https://placehold.co/700x500/19202b/b7f36b?text=ByteZone'"><div><p class="eyebrow">BYTEZONE / PRODUKT</p><h2>${p.name}</h2><p class="detail-description">${p.description}</p><p class="detail-price">${money(p.price)}</p><button class="btn" id="detail-add">Vložit do košíku ↗</button></div></div>`;
        document.getElementById('detail-add').onclick=()=>addToCart(p);
    }catch{
        el.innerHTML='<p class="muted">Produkt nebyl nalezen.</p>';
    }
}

function renderCart(){
    const el=document.getElementById('cart-content');
    if(!el)return;
    const cart=getCart();
    const form=document.getElementById('order-form');
    if(!cart.length){
        el.innerHTML='<p class="muted">Košík je zatím prázdný.</p><a class="btn" href="/products.html">Vybrat produkty ↗</a>';
        form.classList.add('hidden');
        return;
    }
    const total=cart.reduce((s,p)=>s+p.price*p.quantity,0);
    el.innerHTML=`<table class="cart-table"><thead><tr><th>Produkt</th><th>Cena</th><th>Množství</th><th>Celkem</th><th></th></tr></thead><tbody>${cart.map(p=>`<tr><td>${p.name}</td><td>${money(p.price)}</td><td><div class="qty-control"><button data-qty="${p.productId}" data-delta="-1">−</button>${p.quantity}<button data-qty="${p.productId}" data-delta="1">+</button></div></td><td>${money(p.price*p.quantity)}</td><td><button class="remove-btn" data-remove="${p.productId}">×</button></td></tr>`).join('')}</tbody></table><div class="cart-total">Celkem: ${money(total)}</div><div class="cart-actions"><a class="secondary-btn" href="/products.html">Pokračovat v nákupu</a><button class="btn" id="checkout-btn">Objednat ↗</button></div>`;
    form.classList.add('hidden');
    document.getElementById('checkout-btn').onclick=()=>{
        form.classList.remove('hidden');
        form.scrollIntoView({behavior:'smooth'});
    };
}

document.addEventListener('click',e=>{
    const qty=e.target.closest('[data-qty]');
    const remove=e.target.closest('[data-remove]');
    if(qty){
        const cart=getCart(),p=cart.find(x=>x.productId===qty.dataset.qty);
        p.quantity+=Number(qty.dataset.delta);
        saveCart(cart.filter(x=>x.quantity>0));
        renderCart();
    }
    if(remove){
        saveCart(getCart().filter(x=>x.productId!==remove.dataset.remove));
        renderCart();
    }
});

async function submitOrder(e){
    e.preventDefault();
    const form=e.currentTarget,msg=document.getElementById('form-message');
    msg.textContent='';
    if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form).entries());
    const items=getCart().map(p=>({productId:p.productId,quantity:p.quantity}));
    try{
        const response=await fetch(`${API}/orders`,{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({customer:data,items})
        });
        const result=await response.json();
        if(!response.ok){
            msg.textContent=result.message+(result.errors?' '+Object.values(result.errors).join(' '):'');
            return;
        }
        localStorage.removeItem('bytezone-cart');
        updateCartCount();
        document.getElementById('cart-content').innerHTML=`<div class="info-card"><p class="eyebrow">OBJEDNÁVKA ODESLÁNA</p><h2>Děkujeme za objednávku!</h2><p>${result.message}</p><p>Číslo objednávky: ${result.orderId}</p><p>Celková cena: <strong>${money(result.total)}</strong></p><p class="muted">Jde o školní demonstraci – žádná skutečná platba ani expedice neprobíhá.</p><a class="btn" href="/products.html">Zpět do obchodu</a></div>`;
        form.classList.add('hidden');
    }catch{
        msg.textContent='Server není dostupný. Zkus to prosím znovu.';
    }
}

const orderForm=document.getElementById('order-form');
if(orderForm)orderForm.addEventListener('submit',submitOrder);


// ========================================
// COOKIE DARK PATTERNS
// ========================================

const cookieBanner=document.getElementById('cookie-banner');

if(cookieBanner){
    const cookieChoice=localStorage.getItem('bytezone-cookie-ok');

    if(cookieChoice==='yes' || cookieChoice==='no'){
        cookieBanner.remove();
    }else{
        const cookieAccept=document.getElementById('cookie-accept');
        const cookieReject=document.getElementById('cookie-reject');

        if(cookieAccept){
            cookieAccept.onclick=()=>{
                localStorage.setItem('bytezone-cookie-ok','yes');
                cookieBanner.remove();
            };
        }

        if(cookieReject){
            cookieReject.onclick=()=>{
                const confirmReject=confirm(
                    'Opravdu chceš odmítnout cookies? 😢 Naše sušenka bude opravdu smutná!'
                );

                if(confirmReject){
                    localStorage.setItem('bytezone-cookie-ok','no');
                    cookieBanner.remove();
                }
            };
        }
    }
}

updateCartCount();
loadProducts();
loadDetail();
renderCart();
