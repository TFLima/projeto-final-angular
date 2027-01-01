import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';


@Component({
  selector: 'app-erro-campo',
  templateUrl: './erro-campo.component.html',
  styleUrl: './erro-campo.component.css'
})

export class ErroCampoComponent {
  @Input({required: true}) controle!: AbstractControl;
}
