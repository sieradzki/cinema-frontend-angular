import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService, LoginDto } from '../auth.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'cinema-login',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  form = this.fb.nonNullable.group({
    email: [''],
    password: ['']
  });
  error = '';

  submit() {
    this.error = '';
    this.auth.login(this.form.getRawValue() as LoginDto).subscribe({
      error: e => this.error = e.error?.message || 'Login failed'
    });
  }
}
