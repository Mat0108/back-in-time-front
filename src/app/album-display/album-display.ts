import { Component, input, OnInit } from '@angular/core';

@Component({
  selector: 'app-album-display',
  imports: [],
  templateUrl: './album-display.html',
  styleUrl: './album-display.scss',
})
export class AlbumDisplay  {
  numero = input.required<number>();
  dateDebut = input.required<Date>();
  dateFin = input.required<Date>();
}
