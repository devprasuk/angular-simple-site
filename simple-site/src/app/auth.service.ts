import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authedSig = signal<boolean>(false);
  private usernameSig = signal<string | null>(null);

  isAuthenticated = computed(() => this.authedSig());
  username = computed(() => this.usernameSig());

  constructor() {
    try {
      const raw = localStorage.getItem('auth');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.username) {
          this.authedSig.set(true);
          this.usernameSig.set(parsed.username);
          // console.log('[Auth] Restored session for', parsed.username);
        }
      }
    } catch { /* ignore */ }
  }

  // Allow email-like usernames; require starting with a letter
  private usernameRegex = /^[A-Za-z][A-Za-z0-9._@]{2,63}$/;
  private passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])(?!.*\s).{8,64}$/;

  validateUsername(username: string): string | null {
    const u = (username ?? '').trim();   // ← trim here
    if (!u) return 'Username is required';
    if (!this.usernameRegex.test(u)) {
      return 'Username must start with a letter and be 3–64 chars (letters, numbers, . _ - @).';
    }
    return null;
  }

  validatePassword(password: string): string | null {
    const p = (password ?? '').trim();   // ← trim here
    if (!p) return 'Password is required';
    if (!this.passwordRegex.test(p)) {
      return 'Password must be 8–64 chars and include upper, lower, number, special (!@#$%^&*), no spaces.';
    }
    return null;
  }

  // Hardcoded credentials
  private readonly allowedUser = 'genius@capgemini.com';
  private readonly allowedPass = 'Notsogenioius@420';

  login(username: string, password: string, remember = true): { ok: true } | { ok: false; error: string } {
    // Normalize inputs
    const u = (username ?? '').trim();
    const p = (password ?? '').trim();

    // Validate against policy
    const uErr = this.validateUsername(u);
    if (uErr) return { ok: false, error: uErr };
    const pErr = this.validatePassword(p);
    if (pErr) return { ok: false, error: pErr };

    // Enforce hardcoded creds
    if (u !== this.allowedUser || p !== this.allowedPass) {
      return { ok: false, error: 'Invalid username or password.' };
    }

    // Success
    this.authedSig.set(true);
    this.usernameSig.set(u);

    if (remember) {
      localStorage.setItem('auth', JSON.stringify({ username: u, ts: Date.now() }));
    } else {
      localStorage.removeItem('auth');
    }
    return { ok: true };
  }

  logout() {
    this.authedSig.set(false);
    this.usernameSig.set(null);
    localStorage.removeItem('auth');
  }
}
