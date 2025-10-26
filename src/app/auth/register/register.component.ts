import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService, RegisterDto } from '../auth.service';

@Component({
  selector: 'cinema-register',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  form = this.fb.nonNullable.group({
    userName: [''],
    email: [''],
    firstName: [''],
    lastName: [''],
    password: ['']
  });

  success = '';
  error = '';

  submit() {
    this.error = '';
    this.success = '';

    this.auth.register(this.form.getRawValue() as RegisterDto).subscribe({
      next: () => this.success = 'Registration successful! Please log in.',
      error: e => this.error = e.error?.message || 'Registration failed'
    });
  }

}
