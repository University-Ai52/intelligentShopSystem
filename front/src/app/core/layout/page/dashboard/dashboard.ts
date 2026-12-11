import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { UserService } from '../../../../services/user.service';
import { IUser } from '../../../../models/iuser';
import { AuthService } from '../../../auth/auth.service';

@Component({
  imports: [RouterLink , RouterModule],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
user = signal<IUser | null>(null); 
  ngOnInit(): void {
    try {
   this.userService.me().then(data =>this.user.set(data) );
  } catch (error) {
    console.error(error);
  }
  }
  userService = inject(UserService);
  auth = inject(AuthService);
  

}
