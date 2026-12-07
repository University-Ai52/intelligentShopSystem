import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '../footer/footer';
// import { RouterOutlet } from '../../../../../node_modules/@angular/router/types/_router_module-chunk';

@Component({
  imports: [RouterOutlet, Footer],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {}
