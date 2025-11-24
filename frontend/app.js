
const API = '/api';

function el(id){return document.getElementById(id);}

async function post(path, body){
  const res = await fetch(API+path, {
    method:'POST',
    headers: {'Content-Type':'application/json'},
    credentials: 'include',
    body: JSON.stringify(body)
  });
  return res.json();
}
async function get(path){
  const res = await fetch(API+path, {credentials:'include'});
  return res.json();
}

document.addEventListener('DOMContentLoaded', () => {
  const auth = el('auth'), main = el('main');
  const email = el('email'), password = el('password'), btnLogin = el('btnLogin'), btnRegister = el('btnRegister'), authMsg = el('authMsg');
  const userName = el('userName'), btnLogout = el('btnLogout');
  const btnRefresh = el('btnRefresh'), productList = el('productList'), movementList = el('movementList');
  const m_product = el('m_product'), m_type = el('m_type'), m_qty = el('m_qty'), m_note = el('m_note');
  const btnCreateMovement = el('btnCreateMovement'), movementMsg = el('movementMsg');
  const p_sku = el('p_sku'), p_name = el('p_name'), p_qty = el('p_qty'), p_loc = el('p_loc'), btnCreateProduct = el('btnCreateProduct'), productMsg = el('productMsg');

  async function refreshProducts(){
    const prods = await get('/products');
    if (prods.error){ productList.innerHTML = '<li>Error: ' + prods.error + '</li>'; return; }
    productList.innerHTML = '';
    m_product.innerHTML = '';
    prods.forEach(p => {
      const li = document.createElement('li');
      li.textContent = p.id + ' | ' + p.sku + ' | ' + p.name + ' | qty:' + p.quantity;
      productList.appendChild(li);
      const opt = document.createElement('option'); opt.value = p.id; opt.text = p.name + ' (qty:'+p.quantity+')';
      m_product.appendChild(opt);
    });
  }

  async function refreshMovements(){
    const movs = await get('/movements');
    if (movs.error){ movementList.innerHTML = '<li>Error: ' + movs.error + '</li>'; return; }
    movementList.innerHTML = '';
    movs.forEach(m => {
      const li = document.createElement('li');
      li.textContent = new Date(m.created_at).toLocaleString() + ' | ' + m.product_name + ' | ' + m.type + ' | ' + m.quantity + ' | by:' + (m.user_name||'N/A');
      movementList.appendChild(li);
    });
  }

  btnLogin.onclick = async () => {
    authMsg.textContent = 'Iniciando...';
    const res = await post('/auth/login', {email: email.value, password: password.value});
    if (res.error){ authMsg.textContent = res.error; return; }
    auth.style.display = 'none';
    main.style.display = 'block';
    userName.textContent = res.name || res.email;
    authMsg.textContent = '';
    await refreshProducts();
    await refreshMovements();
  };

  btnRegister.onclick = async () => {
    authMsg.textContent = 'Registrando...';
    const res = await post('/auth/register', {name:'Demo User', email: email.value || 'demo@example.com', password: password.value || '123456'});
    if (res.error){ authMsg.textContent = res.error; return; }
    authMsg.textContent = 'Registrado. Inicia sesión.';
  };

  btnLogout.onclick = async () => {
    await post('/auth/logout', {});
    main.style.display = 'none';
    auth.style.display = 'block';
  };

  btnRefresh.onclick = async () => { await refreshProducts(); await refreshMovements(); };

  btnCreateProduct.onclick = async () => {
    productMsg.textContent = 'Creando...';
    const res = await post('/products', { sku: p_sku.value, name: p_name.value, quantity: Number(p_qty.value||0), location: p_loc.value });
    if (res.error){ productMsg.textContent = res.error; return; }
    productMsg.textContent = 'Creado ID: ' + res.id;
    await refreshProducts();
  };

  btnCreateMovement.onclick = async () => {
    movementMsg.textContent = 'Procesando...';
    const res = await post('/movements', { product_id: Number(m_product.value), type: m_type.value, quantity: Number(m_qty.value), note: m_note.value });
    if (res.error){ movementMsg.textContent = res.error; return; }
    movementMsg.textContent = 'Movimiento creado. Nuevo qty: ' + res.newQty;
    await refreshProducts();
    await refreshMovements();
  };
});
