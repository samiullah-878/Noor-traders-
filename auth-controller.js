// Authentication decisions are independent of the login screen and job titles.
// Keep the owner list in sync with isOwner() in firestore.rules.
export const OWNER_EMAILS = Object.freeze(['googel6235@gmail.com','hp6235@gmail.com']);

export function normalizePhone(value) {
  let phone = String(value ?? '').trim()
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660));
  // Reject letters instead of silently accepting a password with extra text.
  if (!/^[+\d\s()-]+$/.test(phone)) return '';
  phone = phone.replace(/\D/g, '');
  if (phone.startsWith('0092')) phone = '0' + phone.slice(4);
  else if (phone.startsWith('92') && phone.length === 12) phone = '0' + phone.slice(2);
  if (phone.length === 10 && phone.startsWith('3')) phone = '0' + phone;
  return /^03\d{9}$/.test(phone) ? phone : '';
}

export function isOwnerUser(user) {
  return !!user && !user.isAnonymous &&
    OWNER_EMAILS.includes(String(user.email || '').toLowerCase());
}

function failure(code) {
  return Object.assign(new Error(code), { code });
}

export function parseLogin({ role, username, password, ownerEmail, scope = 'full' }) {
  const name = String(username || '').trim().toLowerCase();
  if (!password) throw failure('login/password-required');
  if (role === 'owner') {
    if (name !== 'admin' && !OWNER_EMAILS.includes(name)) throw failure('login/owner-username');
    if(ownerEmail&&!OWNER_EMAILS.includes(ownerEmail))throw failure('login/owner-username');
    return { role, emails: [ownerEmail || (name === 'admin' ? OWNER_EMAILS[0] : name)], password };
  }
  if (role !== 'staff') throw failure('login/role-required');
  if(name !== 'admin') throw failure('login/staff-credentials');
  if(!['full','purchase','stock','sale','galla','nazar','gaari'].includes(scope))throw failure('login/scope-required');
  return {role,password,scope,phone:normalizePhone(password)};
}

// SDK and account reads are injected so real authentication ordering can be
// regression-tested without touching production users or attendance records.
export function createAuthController({ auth, sdk, accounts, onReset, onSession, onError, cache }) {
  let epoch = 0;
  let pending = false;
  let activeUid = null;
  const check = (ticket, user) => {
    if (ticket !== epoch || auth.currentUser?.uid !== user.uid) throw failure('login/cancelled');
  };
  function reset() {
    activeUid = null;
    optimistic = null;
    onReset();
  }
  // v2.81: ⚡ FORAN KHULNA — pichhla tasdeeq shuda session (isi UID ka) phone par yaad; boot par foran onSession, server ki jaanch
  // (getSession + getAccount) peeche. Jaanch fail = reset + signOut (pehle jaisa). Internet band = yaad wala session chalta rahe.
  // Server rules phir bhi har read/write jaanchte hain — ye sirf screen jaldi dikhane ke liye hai.
  const CK = cache?.key || 'sam-sess-v1';   // v2.105.8: 👑 malik ki tab (mulazim ke phone par) apna alag, sirf us tab ka (sessionStorage) — mulazim ka yaad wala session na mite
  const ls = () => { try { return (cache?.store === 'session' ? globalThis.sessionStorage : globalThis.localStorage) || null; } catch { return null; } };
  let optimistic = null;
  // v2.231.1: 📱 jura hua phone = gumnaam UID. Wo UID sign-out se hamesha ke liye kho jata hai (naya UID = malik ko dobara jorna parta) —
  //   is liye gumnaam user ko KABHI sign out nahi (logout / ghalat password / jaanch fail). Malik ka email login phir bhi asal sign out.
  const out = async () => { const u = auth.currentUser; if (u && !u.isAnonymous) await sdk.signOut(auth); };
  let holding = false;   // v2.231.0: 📱 device jorna — login screen par gumnaam user bina session ke malik ke jorne ka intezar karta hai
  const readCache = uid => { try { const c = JSON.parse(ls()?.getItem(CK) || 'null'); return c && c.uid === uid && Date.now() - (Number(c.at) || 0) < 30 * 864e5 ? c : null; } catch { return null; } };
  const writeCache = s => { try { const a = s.account ? Object.fromEntries(Object.entries(s.account).filter(([k]) => !/hash|salt|pass|pw|secret|key|cred/i.test(k))) : undefined; ls()?.setItem(CK, JSON.stringify({ uid: s.user.uid, role: s.role, scope: s.scope, phone: s.phone, account: a, at: Date.now() })); } catch {} };
  const clearCache = () => { try { ls()?.removeItem(CK); } catch {} };
  function emit(s) {
    writeCache(s);
    const o = optimistic; optimistic = null;
    if (o && o.user?.uid === s.user.uid && o.role === s.role && (o.scope || '') === (s.scope || '')) { Object.assign(o, s, { optimistic: false }); return; }   // wahi session — dobara listeners nahi
    if (o) { activeUid = null; onReset(); }
    onSession(s);
  }
  async function activate(user, ticket, expectedRole, expectedScope) {
    check(ticket, user);
    if (user.isAnonymous) {
      if (expectedRole === 'owner') throw failure('login/owner-required');
      // The UID-bound server record is authoritative. Never restore a phone
      // from localStorage left behind by another staff member on this browser.
      const session = await accounts.getSession(user.uid);
      check(ticket, user);
      const phone = session?.credentialId || normalizePhone(session?.phone);
      if (!phone) throw failure('login/staff-session');
      const account = await accounts.getAccount(phone);
      check(ticket, user);
      if (!account || account.active === false || account.loginEnabled === false) {
        throw failure('login/staff-disabled');
      }
      // v2.99.23: 👥 naam wala mulazim — key ke perms mein kai screens; expectedScope un mein ho to wahi scope (account.scope = pehli)
      const all = Array.isArray(account.perms) ? account.perms : [];
      // v2.231.0: 🎚 device ka access — malik ne is device (session.dp) ko mulazim ki screens mein se kuch hi di hon
      const dp = Array.isArray(session.dp) ? session.dp.filter(x => all.includes(x)) : [];
      if (Array.isArray(session.dp) && session.dp.length && !dp.length) throw failure('login/staff-noscreen');   // v2.619.0: is phone ki har screen hat gayi — pehle poori app khul jati thi
      const perms = dp.length ? dp : all;
      const acct = dp.length ? { ...account, perms: dp, scope: dp.includes(account.scope) ? account.scope : dp[0], last: dp.includes(account.last) ? account.last : dp[0] } : account;
      let scope = acct.scope || 'full';
      if (expectedScope && expectedScope !== scope && perms.includes(expectedScope)) scope = expectedScope;
      else if (!expectedScope && acct.last && perms.includes(acct.last)) scope = acct.last;
      if(!['full','purchase','stock','sale','galla','nazar','gaari'].includes(scope)||(expectedScope&&scope!==expectedScope))throw failure('login/scope-required');
      emit({ role: 'staff', scope, user, phone, account: acct });
    } else {
      if (expectedRole === 'staff' || !isOwnerUser(user)) throw failure('login/owner-required');
      emit({ role: 'owner', user });
    }
    activeUid = user.uid;
  }
  async function restore(user) {
    // Firebase emits an anonymous-user event BEFORE the staff session is saved.
    // Only the explicit login operation may activate that in-progress session.
    if (pending || (user && user.uid === activeUid)) return;
    if (holding) { if (user && user.isAnonymous) return; holding = false; }   // intezar wala gumnaam user: na activate, na sign out
    const ticket = ++epoch;
    reset();
    if (!user) return;
    const c = readCache(user.uid);
    if (c && (c.role === 'owner' ? !user.isAnonymous : user.isAnonymous)) {
      optimistic = { role: c.role, scope: c.scope, phone: c.phone, account: c.account, user, optimistic: true };
      activeUid = user.uid;
      try { onSession(optimistic); } catch {}
    }
    try {
      await activate(user, ticket);
    } catch (error) {
      if (ticket !== epoch) return;
      const off = ['unavailable', 'auth/network-request-failed'].includes(error.code);
      if (off && optimistic) { optimistic = null; return; }   // internet band — yaad wala session chalne do
      clearCache();
      reset();
      const offline = ['unavailable', 'auth/network-request-failed'].includes(error.code);
      if (holding && user.isAnonymous && error.code === 'login/staff-session') return;   // device-join ke intezar mein: yehi gumnaam user rehne do
      if (!offline && auth.currentUser?.uid === user.uid) await out();
      if (user.isAnonymous && error.code === 'login/staff-session') return;   // v2.231.0: session nahi (device abhi jura nahi / malik ne hata diya) = chup-chaap login screen
      onError(error, user.isAnonymous ? 'staff' : 'owner');
    }
  }
  // v2.233.1: 'restored' = pichhle login ki jaanch khatam (session bana ya nahi). App boot par isi ka intezar karti hai — pehle session na bane to 30 s splash par atki rehti thi.
  let restored = false;
  const unsubscribe = sdk.onAuthStateChanged(auth, user => {
    void restore(user).catch(error => onError(error, 'owner')).finally(() => { restored = true; });
  });

  return {
    resume() { activeUid = null; return restore(auth.currentUser); },
    // v2.231.0: 📱 DEVICE JORNA — hold() login screen par gumnaam user banata / rakhta hai (restore use sign out nahi karta);
    //   malik apni app se usi uid ka session banata hai → claim() wahi user activate karta hai (naya sign-in nahi, password / code nahi).
    async hold() {
      if (pending) throw failure('login/busy');
      if (auth.currentUser && !auth.currentUser.isAnonymous) throw failure('login/owner-required');
      if (auth.currentUser && auth.currentUser.uid === activeUid) throw failure('login/busy');
      holding = true;
      try { if (!auth.currentUser) await sdk.signInAnonymously(auth); } catch (e) { holding = false; throw e; }
      return auth.currentUser;
    },
    unhold() { holding = false; },
    remember(s) { writeCache(s); },   // v2.619.0: khuli app mein ijazat badli — agli dafa foran wali copy bhi taza
    idle() { return restored && !pending && !activeUid; },
    async claim() {
      if (pending) throw failure('login/busy');
      const u = auth.currentUser;
      if (!u || !u.isAnonymous) throw failure('login/no-user');
      pending = true;
      const ticket = ++epoch;
      reset();
      try { await activate(u, ticket, 'staff', ''); holding = false; return true; }
      finally { pending = false; }
    },
    async login(input) {
      if (pending) throw failure('login/busy');
      const request = parseLogin(input);
      pending = true;
      const ticket = ++epoch;
      let attemptUser = null;
      reset();
      try {
        // A new staff login must never reuse a previous user's anonymous UID.
        await out();
        if (ticket !== epoch) throw failure('login/cancelled');
        let credential;
        if (request.role === 'owner') {
          for (const email of request.emails) {
            try {
              credential = await sdk.signInWithEmailAndPassword(auth, email, request.password);
              attemptUser = credential.user;
              break;
            } catch (error) {
              if (ticket !== epoch) throw failure('login/cancelled');
              if (!['auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/user-not-found', 'auth/wrong-password'].includes(error.code) ||
                  email === request.emails.at(-1)) throw error;
            }
          }
        } else {
          credential = await sdk.signInAnonymously(auth);
          attemptUser = credential.user;
          check(ticket, credential.user);
          if(accounts.createPasswordSession) await accounts.createPasswordSession(credential.user.uid,request.password,request.phone,request.scope);
          else await accounts.createSession(credential.user.uid, request.phone);
        }
        check(ticket, credential.user);
        await activate(credential.user, ticket, request.role, request.scope);
      } catch (error) {
        if (ticket === epoch) {
          reset();
          await out();
        } else if (attemptUser && auth.currentUser?.uid === attemptUser.uid) {
          // A sign-in promise may finish after Logout. Do not leave it signed in.
          await out();
        }
        throw error;
      } finally {
        pending = false;
      }
    },
    // v2.37: pichhla login ZINDA ho (Firebase ne phone par yaad rakha) to dobara sign-in / hashing / session likhe baghair
    // andar. activate() server ka session + account wahi jaanchta hai jo login karta hai — password badla / band = fail.
    async resume(role, scope) {
      if (pending) throw failure('login/busy');
      const u = auth.currentUser;
      if (!u) throw failure('login/no-user');
      pending = true;
      const ticket = ++epoch;
      reset();
      try { await activate(u, ticket, role, role === 'staff' ? (scope || '') : ''); return true; }
      finally { pending = false; }
    },
    // v2.99.23: 🔗 TICKET LINK se login — password nahi; credentialId (blueStaffKeys/st-…) seedha session mein
    async loginWithCredential(credentialId, scope) {
      if (pending) throw failure('login/busy');
      pending = true;
      const ticket = ++epoch;
      let attemptUser = null;
      reset();
      try {
        await out();
        if (ticket !== epoch) throw failure('login/cancelled');
        const credential = await sdk.signInAnonymously(auth);
        attemptUser = credential.user;
        check(ticket, credential.user);
        await accounts.createSessionWithCredential(credential.user.uid, credentialId);
        check(ticket, credential.user);
        await activate(credential.user, ticket, 'staff', scope || '');
      } catch (error) {
        if (ticket === epoch) { reset(); await out(); }
        else if (attemptUser && auth.currentUser?.uid === attemptUser.uid) await out();
        throw error;
      } finally { pending = false; }
    },
    // v2.105.7: 🔑 MALIK KA PAKKA CODE — getToken(anonymous user) shop PC (owner-login.js, admin key) se custom token (ntOwner) laye;
    //   poore dauran pending = restore() anonymous user ko sign out NAHI karta. Phir wahi malik ka uid / email (activate owner).
    async loginWithTokenFrom(getToken) {
      if (pending) throw failure('login/busy');
      pending = true;
      const ticket = ++epoch;
      let attemptUser = null;
      reset();
      try {
        if (auth.currentUser && !auth.currentUser.isAnonymous) await out();
        if (!auth.currentUser) await sdk.signInAnonymously(auth);
        const token = await getToken(auth.currentUser);
        if (ticket !== epoch) throw failure('login/cancelled');
        await sdk.signOut(auth);
        const credential = await sdk.signInWithCustomToken(auth, token);
        attemptUser = credential.user;
        check(ticket, credential.user);
        await activate(credential.user, ticket, 'owner');
      } catch (error) {
        if (ticket === epoch) { reset(); await out(); }
        else if (attemptUser && auth.currentUser?.uid === attemptUser.uid) await out();
        throw error;
      } finally { pending = false; }
    },
    // v2.105.8: 👑 MULAZIM KI TAB MEIN MALIK — mulazim ki tab ne shop PC se token le liya (cloud.ownerTokenFromCode), reload ke baad alag Firebase app
    //   (sirf is tab, sessionStorage) is token se seedha malik. Mulazim ka apna login (doosri app, localStorage) bilkul nahi hilta.
    async loginWithToken(token) {
      if (pending) throw failure('login/busy');
      if (!token) throw failure('owner/notoken');
      pending = true;
      const ticket = ++epoch;
      let attemptUser = null;
      reset();
      try {
        await out();
        const credential = await sdk.signInWithCustomToken(auth, token);
        attemptUser = credential.user;
        check(ticket, credential.user);
        await activate(credential.user, ticket, 'owner');
      } catch (error) {
        if (ticket === epoch) { reset(); await out(); }
        else if (attemptUser && auth.currentUser?.uid === attemptUser.uid) await out();
        throw error;
      } finally { pending = false; }
    },
    // v2.88: SCREEN BADALNA bina logout/login — wahi anonymous user, server par session ki credentialId badal kar (rules 2.29
    // nayi key active check karti hain = password ki jaanch), phir activate() se naya scope. Login screen nahi aati.
    async switchScope(credentialId, scope) {
      if (pending) throw failure('login/busy');
      const u = auth.currentUser;
      if (!u || !u.isAnonymous || !accounts.updateSession) throw failure('login/staff-session');
      pending = true;
      const ticket = ++epoch;
      try {
        await accounts.updateSession(u.uid, credentialId);   // ghalat password = permission-denied, session wahi rehta hai
        reset(); activeUid = null;
        try { await activate(u, ticket, 'staff', scope); }
        catch (e) { activeUid = null; void restore(u).catch(() => {}); throw e; }
        return true;
      } finally { pending = false; }
    },
    async logout() {
      clearCache();
      ++epoch;
      reset();
      await out();
    },
    async changePassword(currentPassword, newPassword) {
      const user = auth.currentUser;
      if (!isOwnerUser(user)) throw failure('login/owner-required');
      if (!currentPassword) throw failure('login/password-required');
      if (newPassword.length < 6) throw failure('auth/weak-password');
      const ticket = epoch;
      const credential = sdk.EmailAuthProvider.credential(user.email, currentPassword);
      await sdk.reauthenticateWithCredential(user, credential);
      check(ticket, user);
      await sdk.updatePassword(user, newPassword);
      check(ticket, user);
    },
    dispose() { ++epoch; unsubscribe(); reset(); }
  };
}

export function loginErrorMessage(error, role = 'owner') {
  switch (error.code) {
    case 'staff/bad': case 'staff/lock': case 'staff/time': case 'staff/off': return error.message;   // v2.221.0: 👥 shop PC ka jawab (owner-login v2.0) — Roman Urdu, seedha
    case 'login/scope-required': return 'Full App / Sirf Purchase / Sirf Stock / Sirf Sale durust select karein aur us ka password likhein.';
    case 'login/staff-config-read': return 'S1: Mulazim login settings par ijazat nahi. Nayi firestore.rules note-traders-khata-7ccc1 project mein publish karein.';
    case 'login/staff-session-create': return 'S2: Password match nahi hua ya session rule publish nahi hui. Malik Settings mein Password check karein.';
    case 'login/staff-session-read': return 'S3: Mulazim session parhne ki ijazat nahi. Nayi firestore.rules publish karein.';
    case 'login/staff-account-read': return 'S4: Mulazim account ki ijazat nahi ya password badal chuka hai. Dobara login karein.';
    case 'login/staff-not-configured': return 'S0: Malik pehle Settings mein Mulazim password Save karein.';
    case 'login/owner-username': return 'مالک کے لیے یوزر نیم admin درج کریں۔';
    case 'login/staff-credentials': return 'یوزر نیم admin اور مالک کا مقرر کردہ پاس ورڈ درج کریں۔';
    case 'login/password-required': return 'پاس ورڈ درج کریں۔';
    case 'login/staff-disabled': return 'اسٹاف اکاؤنٹ موجود نہیں یا مالک نے اس کا لاگ اِن بند کیا ہے۔';
    case 'login/staff-noscreen': return '📵 Is phone par koi screen chalu nahi. Malik se kahein: Settings, Mulazim, is phone ke ✏️ mein screen chalu karein. Phir app dobara kholein.';
    case 'login/staff-session': return 'پچھلا اسٹاف سیشن مکمل نہیں۔ دوبارہ لاگ اِن کریں۔';
    case 'login/owner-required': return 'اس اکاؤنٹ کو مالک کے پینل کی اجازت نہیں ہے۔';
    case 'login/busy': return 'لاگ اِن کی جانچ ہو رہی ہے، ایک لمحہ انتظار کریں۔';
    case 'login/cancelled': return 'اکاؤنٹ تبدیل ہو گیا ہے۔ دوبارہ لاگ اِن کریں۔';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'مالک کا پاس ورڈ درست نہیں، یا مالک کا اکاؤنٹ ابھی ترتیب نہیں دیا گیا۔';
    case 'auth/operation-not-allowed': return role === 'staff'
      ? 'اسٹاف لاگ اِن کی سروس بند ہے۔ Firebase میں Anonymous sign-in فعال کرنا ضروری ہے۔'
      : 'مالک کی لاگ اِن سروس بند ہے۔ Firebase میں Email/Password sign-in فعال کرنا ضروری ہے۔';
    case 'auth/user-disabled': return 'یہ اکاؤنٹ بند ہے۔ مالک سے رابطہ کریں۔';
    case 'auth/too-many-requests': return 'کوششیں زیادہ ہو گئی ہیں۔ کچھ دیر بعد دوبارہ کوشش کریں۔';
    case 'auth/network-request-failed':
    case 'unavailable': return 'انٹرنیٹ کنکشن چیک کرکے دوبارہ کوشش کریں۔';
    case 'permission-denied': return 'اکاؤنٹ یا اس کی اجازت کی تصدیق نہیں ہوئی۔ مالک سے اکاؤنٹ کی حالت اور نئی Firestore Rules چیک کروائیں۔';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements': return 'نیا پاس ورڈ کم از کم 6 حروف کا ہو اور اکاؤنٹ کی پاس ورڈ شرائط پوری کرے۔';
    case 'auth/requires-recent-login': return 'دوبارہ لاگ اِن کرکے پاس ورڈ تبدیل کریں۔';
    default: return 'لاگ اِن مکمل نہیں ہوا۔ انٹرنیٹ اور اکاؤنٹ کی ترتیب چیک کریں۔';
  }
}
