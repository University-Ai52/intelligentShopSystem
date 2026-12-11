import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
// import { RouterOutlet } from '../../../../../node_modules/@angular/router/types/_router_module-chunk';

@Component({
  imports: [RouterOutlet],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {}
