import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UserProfile } from '../model/interface/userprofile';

@Injectable({
  providedIn: 'root'
})
export class ProfileService { // this should be called account zzz
  private apiUrl = '/api/Account';
  private http = inject(HttpClient);

  constructor() { }

  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.apiUrl);
  }

  updateUserProfile(dto: UserProfile) {
    return this.http.put(this.apiUrl, dto);
  }

}
