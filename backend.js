/* ==========================================================================
   Backend layer — one interface, two implementations.

   CloudBackend  : WorkBuddy Cloud Service (database + auth + storage).
   DemoBackend   : browser-local stand-in, used only when no environment is
                   configured. It is labelled as demo everywhere it surfaces.

   Both expose the same shape so pages never branch on which one is active:

     backend.mode                     'cloud' | 'demo'
     backend.auth.getSession()        -> { data: session|null, error }
     backend.auth.onChange(fn)        -> unsubscribe
     backend.auth.signUp({email,password,name})
     backend.auth.signIn({email,password})
     backend.auth.signOut()
     backend.auth.changePassword({current,next})
     backend.inquiries.create({...})  -> { data, error }
     backend.inquiries.listMine()
     backend.resources.list()         -> published member documents
     backend.resources.signedUrl(path)
     backend.files.listMine()
     backend.files.upload(file)
     backend.files.remove(path)
     backend.files.download(path)
   ========================================================================== */

(function () {
  'use strict';

  const cfg = window.CLOUD_CONFIG || {};
  const limits = window.APP_LIMITS;

  // The SDK is only needed for cloud mode. If it is missing we fall back to the
  // local demo backend instead of throwing — a missing script must never blank
  // the whole page.
  const hasSdk = Boolean(window.WorkBuddyCloud && window.WorkBuddyCloud.createWorkBuddyCloud);

  // Treat the README placeholders as "not configured". Without this a pasted
  // example such as 'wbpk_<your-key>' passes the prefix test, cloud mode gets
  // selected, and the SDK throws before anything renders.
  const looksLikePlaceholder = (v) => !v || /[<>]|your-endpoint|your-key/i.test(String(v));

  const endpointOk = (() => {
    if (looksLikePlaceholder(cfg.endpoint)) return false;
    try { new URL(cfg.endpoint); return true; } catch (e) { return false; }
  })();

  const keyOk = !looksLikePlaceholder(cfg.publishableKey) && /^wbpk_/.test(cfg.publishableKey);

  const isConfigured = Boolean(endpointOk && keyOk && hasSdk);

  if ((cfg.endpoint || cfg.publishableKey) && !isConfigured) {
    const why = !hasSdk ? 'the cloud SDK script is not loaded'
      : !endpointOk ? 'CLOUD_CONFIG.endpoint is not a valid absolute URL'
      : 'CLOUD_CONFIG.publishableKey is missing or still a placeholder';
    console.warn('[Northwind] Cloud mode is off because ' + why + '. Running in demo mode.');
  }

  /* ---------- shared helpers ---------- */

  function friendlyAuthError(error) {
    if (!error) return 'Something went wrong. Please try again.';
    const kind = error.kind || error.code || '';
    const msg = String(error.message || '');
    if (/already|exists|registered/i.test(msg)) return 'An account with this email already exists. Try signing in instead.';
    if (/invalid|credential|password/i.test(msg) && kind !== 'network') return 'Email or password is incorrect.';
    if (kind === 'network' || /network|fetch/i.test(msg)) return 'Cannot reach the server. Check your connection and try again.';
    if (/backend|unavailable|503|502/i.test(msg)) return 'The service is temporarily unavailable. Please try again shortly.';
    return msg || 'Something went wrong. Please try again.';
  }

  function friendlyDbError(error) {
    if (!error) return 'Something went wrong. Please try again.';
    if (error.code === '23505') return 'That record already exists.';
    if (error.code === '42501') return 'You do not have permission to do that.';
    if (error.code === '42P01') return 'The data store is not set up yet. Please contact the site administrator.';
    if (/network|fetch/i.test(String(error.message))) return 'Cannot reach the server. Check your connection and try again.';
    return error.message || 'Something went wrong. Please try again.';
  }

  /* ---------- Cloud implementation ---------- */

  function createCloudBackend() {
    const cloud = window.WorkBuddyCloud.createWorkBuddyCloud({
      endpoint: cfg.endpoint,
      oauthRelayBaseUrl: cfg.oauthRelayBaseUrl || undefined,
      publishableKey: cfg.publishableKey,
    });

    return {
      mode: 'cloud',

      auth: {
        async getSession() {
          try {
            const { data, error } = await cloud.auth.getSession();
            if (error) return { data: null, error: friendlyAuthError(error) };
            return { data: data || null, error: null };
          } catch (e) {
            return { data: null, error: friendlyAuthError(e) };
          }
        },
        onChange(fn) {
          const off = cloud.auth.onAuthStateChange((event, session) => fn(event, session || null));
          return typeof off === 'function' ? off : () => {};
        },
        async signUp({ email, password, name }) {
          try {
            // Verified signup: request a code, then complete with password.
            const sent = await cloud.auth.sendOtp({ email });
            if (sent.error) return { data: null, error: friendlyAuthError(sent.error), needsVerification: false };
            return {
              data: { verificationId: sent.data.verificationId, isExistingUser: sent.data.isExistingUser, email, password, name },
              error: null,
              needsVerification: true,
            };
          } catch (e) {
            return { data: null, error: friendlyAuthError(e), needsVerification: false };
          }
        },
        async confirmSignUp({ email, password, name, verificationId, isExistingUser, token }) {
          try {
            if (isExistingUser) {
              return { data: null, error: 'This email is already registered. Sign in instead.' };
            }
            const done = await cloud.auth.verifyOtp({ email, verificationId, isExistingUser, token, password });
            if (done.error) return { data: null, error: friendlyAuthError(done.error) };
            if (name && done.data && done.data.user) {
              // Nickname is optional metadata; failure here must not block signup.
              cloud.database.from('profiles').upsert({
                id: done.data.user.id,
                display_name: name,
              }).then(() => {}, () => {});
            }
            return { data: done.data, error: null };
          } catch (e) {
            return { data: null, error: friendlyAuthError(e) };
          }
        },
        async signIn({ email, password }) {
          try {
            const { data, error } = await cloud.auth.signInWithPassword({ email, password });
            if (error) return { data: null, error: friendlyAuthError(error) };
            return { data, error: null };
          } catch (e) {
            return { data: null, error: friendlyAuthError(e) };
          }
        },
        async signOut() {
          try {
            await cloud.auth.signOut();
          } catch (e) { /* signing out locally is still correct */ }
          return { error: null };
        },
        async changePassword({ current, next }) {
          try {
            const { error } = await cloud.auth.resetPasswordForOld({ oldPassword: current, newPassword: next });
            if (error) return { error: friendlyAuthError(error) };
            return { error: null };
          } catch (e) {
            return { error: friendlyAuthError(e) };
          }
        },
        async getProfile(userId) {
          try {
            const { data } = await cloud.database
              .from('profiles')
              .select('id, display_name, company, role, created_at')
              .eq('id', userId)
              .maybeSingle();
            return { data: data || null, error: null };
          } catch (e) {
            return { data: null, error: friendlyDbError(e) };
          }
        },
        async saveProfile(userId, patch) {
          try {
            const { data, error } = await cloud.database
              .from('profiles')
              .upsert({ id: userId, ...patch }, { onConflict: 'id' })
              .select();
            if (error) return { data: null, error: friendlyDbError(error) };
            return { data: (data && data[0]) || null, error: null };
          } catch (e) {
            return { data: null, error: friendlyDbError(e) };
          }
        },
      },

      inquiries: {
        async create(payload) {
          try {
            const { data, error } = await cloud.database
              .from('inquiries')
              .insert(payload)
              .select();
            if (error) return { data: null, error: friendlyDbError(error) };
            return { data: (data && data[0]) || null, error: null };
          } catch (e) {
            return { data: null, error: friendlyDbError(e) };
          }
        },
        async listMine() {
          try {
            const { data, error } = await cloud.database
              .from('inquiries')
              .select('id, name, company, topic, message, status, created_at')
              .order('created_at', { ascending: false })
              .limit(50);
            if (error) return { data: [], error: friendlyDbError(error) };
            return { data: data || [], error: null };
          } catch (e) {
            return { data: [], error: friendlyDbError(e) };
          }
        },
      },

      resources: {
        async list() {
          try {
            const { data, error } = await cloud.database
              .from('member_resources')
              .select('id, title, description, category, storage_path, file_size, file_type, updated_at')
              .order('sort_order', { ascending: true });
            if (error) return { data: [], error: friendlyDbError(error) };
            return { data: data || [], error: null };
          } catch (e) {
            return { data: [], error: friendlyDbError(e) };
          }
        },
        async signedUrl(path, ttl) {
          try {
            const { data, error } = await cloud.storage.createSignedUrl(path, ttl || 600);
            if (error) return { url: null, error: friendlyDbError(error) };
            return { url: data.signedUrl || data.url || data, error: null };
          } catch (e) {
            return { url: null, error: friendlyDbError(e) };
          }
        },
      },

      files: {
        async listMine(userId) {
          try {
            const res = await cloud.storage.list(`users/${userId}`, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
            if (res.error) return { data: [], error: friendlyDbError(res.error) };
            const items = (res.data || []).filter((o) => o.id || o.name).map((o) => ({
              path: o.path || `users/${userId}/${o.name}`,
              name: (o.name || '').split('/').pop(),
              size: o.metadata && (o.metadata.size || o.metadata.contentLength),
              updatedAt: o.updated_at || o.updatedAt,
            }));
            return { data: items, error: null };
          } catch (e) {
            return { data: [], error: friendlyDbError(e) };
          }
        },
        async upload(userId, file) {
          const path = cloud.storage.userPath(userId, `documents/${Date.now()}-${safeName(file.name)}`);
          try {
            const res = await cloud.storage.upload(path, file, { contentType: file.type, upsert: false });
            if (res.error) return { data: null, error: friendlyDbError(res.error) };
            return { data: { path, name: file.name, size: file.size }, error: null };
          } catch (e) {
            return { data: null, error: friendlyDbError(e) };
          }
        },
        async remove(path) {
          try {
            const res = await cloud.storage.remove([path]);
            if (res.error) return { error: friendlyDbError(res.error) };
            return { error: null };
          } catch (e) {
            return { error: friendlyDbError(e) };
          }
        },
        async download(path) {
          try {
            const blob = await cloud.storage.download(path);
            return { data: blob, error: null };
          } catch (e) {
            return { data: null, error: friendlyDbError(e) };
          }
        },
      },
    };
  }

  /* ---------- Demo implementation (no environment configured) ---------- */

  function createDemoBackend() {
    const KEY = 'northwind.demo.v1';
    const listeners = new Set();

    function read() {
      try {
        return JSON.parse(localStorage.getItem(KEY)) || { users: [], session: null, inquiries: [], files: [], resources: [] };
      } catch (e) {
        return { users: [], session: null, inquiries: [], files: [], resources: [] };
      }
    }
    function write(state) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota — ignore */ }
      listeners.forEach((fn) => fn(state.session ? 'SIGNED_IN' : 'SIGNED_OUT', demoSession(state)));
    }
    function demoSession(state) {
      if (!state.session) return null;
      const u = state.users.find((x) => x.id === state.session.userId);
      if (!u) return null;
      return { access_token: 'demo', user: { id: u.id, email: u.email, name: u.name || '' } };
    }
    async function hash(text) {
      const bytes = new TextEncoder().encode(text + '::northwind-demo');
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    const seedResources = [
      { id: 1, title: 'NX-200 installation & commissioning guide', description: 'Full mechanical and electrical install procedure, including torque specifications and acceptance tests.', category: 'Manuals', file_size: 4820000, file_type: 'PDF', sort_order: 1 },
      { id: 2, title: 'NX-200 datasheet', description: 'Load curves, reach envelope, repeatability and utility requirements.', category: 'Datasheets', file_size: 1200000, file_type: 'PDF', sort_order: 2 },
      { id: 3, title: 'Sentinel gateway datasheet', description: 'Protocol support matrix, tag capacity and network topology options.', category: 'Datasheets', file_size: 940000, file_type: 'PDF', sort_order: 3 },
      { id: 4, title: 'Machine safety compliance checklist', description: 'ISO 13849 / IEC 62061 assessment worksheet used on every retrofit.', category: 'Compliance', file_size: 310000, file_type: 'PDF', sort_order: 4 },
      { id: 5, title: 'Preventive maintenance schedule', description: 'Recommended intervals and spare-parts list for a 3-shift operation.', category: 'Manuals', file_size: 720000, file_type: 'PDF', sort_order: 5 },
      { id: 6, title: 'Controls cabinet wiring standard', description: 'Our house standard for labelling, routing and documentation.', category: 'Standards', file_size: 2100000, file_type: 'PDF', sort_order: 6 },
    ];

    return {
      mode: 'demo',
      isDemo: true,

      auth: {
        async getSession() {
          await wait(80);
          return { data: demoSession(read()), error: null };
        },
        onChange(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        async signUp({ email, password, name }) {
          await wait(220);
          const state = read();
          if (state.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
            return { data: null, error: 'An account with this email already exists. Try signing in instead.', needsVerification: false };
          }
          const user = {
            id: 'demo_' + Math.random().toString(36).slice(2, 12),
            email,
            name: name || '',
            passwordHash: await hash(password),
            createdAt: new Date().toISOString(),
          };
          state.users.push(user);
          state.session = { userId: user.id };
          write(state);
          return { data: { user: { id: user.id, email: user.email, name: user.name } }, error: null, needsVerification: false };
        },
        async confirmSignUp() {
          return { data: null, error: 'Not used in demo mode.' };
        },
        async signIn({ email, password }) {
          await wait(220);
          const state = read();
          const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
          if (!user || user.passwordHash !== (await hash(password))) {
            return { data: null, error: 'Email or password is incorrect.' };
          }
          state.session = { userId: user.id };
          write(state);
          return { data: { user: { id: user.id, email: user.email, name: user.name } }, error: null };
        },
        async signOut() {
          const state = read();
          state.session = null;
          write(state);
          return { error: null };
        },
        async changePassword({ current, next }) {
          await wait(200);
          const state = read();
          const s = demoSession(state);
          if (!s) return { error: 'You are not signed in.' };
          const user = state.users.find((u) => u.id === s.user.id);
          if (!user || user.passwordHash !== (await hash(current))) {
            return { error: 'Current password is incorrect.' };
          }
          user.passwordHash = await hash(next);
          write(state);
          return { error: null };
        },
        async getProfile(userId) {
          const state = read();
          const u = state.users.find((x) => x.id === userId);
          if (!u) return { data: null, error: null };
          return { data: { id: u.id, display_name: u.name, company: u.company || '', role: u.role || '', created_at: u.createdAt }, error: null };
        },
        async saveProfile(userId, patch) {
          const state = read();
          const u = state.users.find((x) => x.id === userId);
          if (!u) return { data: null, error: 'Profile not found.' };
          if (patch.display_name !== undefined) u.name = patch.display_name;
          if (patch.company !== undefined) u.company = patch.company;
          if (patch.role !== undefined) u.role = patch.role;
          write(state);
          return { data: { id: u.id, display_name: u.name, company: u.company, role: u.role }, error: null };
        },
      },

      inquiries: {
        async create(payload) {
          await wait(320);
          const state = read();
          const s = demoSession(state);
          const row = {
            id: Date.now(),
            owner_id: s ? s.user.id : null,
            ...payload,
            status: 'new',
            created_at: new Date().toISOString(),
          };
          state.inquiries.unshift(row);
          write(state);
          return { data: row, error: null };
        },
        async listMine() {
          await wait(160);
          const state = read();
          const s = demoSession(state);
          if (!s) return { data: [], error: null };
          return { data: state.inquiries.filter((i) => i.owner_id === s.user.id), error: null };
        },
      },

      resources: {
        async list() {
          await wait(160);
          return { data: seedResources, error: null };
        },
        async signedUrl() {
          return { url: null, error: 'Documents are illustrative in demo mode — connect the cloud backend to download real files.' };
        },
      },

      files: {
        async listMine(userId) {
          await wait(120);
          const state = read();
          return { data: state.files.filter((f) => f.ownerId === userId), error: null };
        },
        async upload(userId, file) {
          await wait(400);
          const state = read();
          const row = {
            path: `users/${userId}/documents/${Date.now()}-${safeName(file.name)}`,
            name: file.name,
            size: file.size,
            ownerId: userId,
            updatedAt: new Date().toISOString(),
          };
          state.files.unshift(row);
          write(state);
          return { data: row, error: null };
        },
        async remove(path) {
          await wait(150);
          const state = read();
          state.files = state.files.filter((f) => f.path !== path);
          write(state);
          return { error: null };
        },
        async download() {
          return { data: null, error: 'Files are stored in this browser in demo mode and cannot be downloaded.' };
        },
      },
    };
  }

  function safeName(name) {
    return String(name || 'file')
      .replace(/[^A-Za-z0-9._-]/g, '_')
      .replace(/_{2,}/g, '_')
      .slice(-80);
  }

  const backend = isConfigured ? createCloudBackend() : createDemoBackend();

  window.NW = window.NW || {};
  window.NW.backend = backend;
  window.NW.isDemo = backend.mode === 'demo';
  window.NW.safeName = safeName;
  window.NW.friendlyDbError = friendlyDbError;
})();
