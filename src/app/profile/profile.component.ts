import { Component, inject, OnInit } from '@angular/core';
import { ProfileService } from './profile.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../auth/auth.service';
import { UserProfile } from '../model/interface/userprofile';
import { NgIf } from '@angular/common';

@Component({
  selector: 'cinema-profile',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  success = '';
  error = '';

  private profileSvc = inject(ProfileService);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    userName: [''],
    firstName: [''],
    lastName: ['']
  });

  ngOnInit() {
    this.success = '';
    this.error = '';

    this.profileSvc.getUserProfile().subscribe({
      next: p => {
        this.form.patchValue(p);
      },
      error: e => this.error = e.error?.message || 'Profile failed to load'
    });
  }

  submit() {
    this.success = '';
    this.error = '';

    this.profileSvc.updateUserProfile(this.form.getRawValue() as UserProfile).subscribe({
      next: () => this.success = 'Profile update successful!',
      error: e => this.error = e.error?.message || 'Profile update failed'
    })
  }

}
