import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule, FormBuilder, Validators,
  AbstractControl, ValidationErrors, FormGroup
} from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  submitting = false;
  backendError: string | null = null;
  redirectTo: string | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      username: [
        '',
        [Validators.required, (c: AbstractControl) => this.usernamePolicyValidator(c)]
      ],
      password: [
        '',
        [Validators.required, (c: AbstractControl) => this.passwordPolicyValidator(c)]
      ],
      remember: [true],
    });

    // Optional: prefill for demo
    this.form.patchValue({
      username: 'genius@capgemini.com',
      password: 'Notsogenioius@420',
    });
  }

  ngOnInit() {
    this.redirectTo = this.route.snapshot.queryParamMap.get('redirectTo');
    if (this.auth.isAuthenticated()) {
      console.log('[Login] Already authenticated → redirect to', this.redirectTo || '/');
      this.router.navigateByUrl(this.redirectTo || '/');
    }
  }

  private usernamePolicyValidator(ctrl: AbstractControl): ValidationErrors | null {
    const msg = this.auth.validateUsername(String(ctrl.value ?? ''));
    return msg ? { policy: msg } : null;
  }

  private passwordPolicyValidator(ctrl: AbstractControl): ValidationErrors | null {
    const msg = this.auth.validatePassword(String(ctrl.value ?? ''));
    return msg ? { policy: msg } : null;
  }

  async onSubmit() {
    this.backendError = null;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      console.log('[Login] Form invalid', this.form.errors, this.form.value);
      return;
    }
    this.submitting = true;
    try {
      const { username, password, remember } = this.form.getRawValue() as {
        username: string; password: string; remember: boolean;
      };
      console.log('[Login] Attempt with', { username, remember });
      const res = this.auth.login(username, password, remember);
      if (!res.ok) {
        this.backendError = res.error;
        console.log('[Login] Failed:', res.error);
        return;
      }
      const target = this.redirectTo || '/';
      console.log('[Login] Success → navigating to', target);
      await this.router.navigateByUrl(target);
    } finally {
      this.submitting = false;
    }
  }
}
