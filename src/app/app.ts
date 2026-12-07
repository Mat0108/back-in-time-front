import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AlbumDisplay } from './album-display/album-display';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,AlbumDisplay],
  templateUrl: './app.html',
  styleUrl: './app.scss'
  
})
export class App {
  protected readonly title = signal('BackInTime');
  dateDebut = new Date(2018,5)
  dateFin = new Date(2018,11)
  
}
