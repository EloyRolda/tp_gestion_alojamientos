import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChatSoporte } from '../../../shared/chat-soporte/chat-soporte';

/// Conversacion de soporte de un usuario, vista por el admin (SCRUM-100): responde
/// y la marca resuelta desde el mismo chat
@Component({
  selector: 'app-soporte-detalle',
  standalone: true,
  imports: [RouterLink, ChatSoporte],
  template: `
    <section class="stack soporte-detalle">
      <a routerLink="/admin/soporte" class="link-volver">&larr; Volver a soporte</a>
      <app-chat-soporte modo="admin" [idConversacion]="idNumero()" />
    </section>
  `,
  styles: `
    .soporte-detalle app-chat-soporte {
      display: block;
      width: 100%;
      max-width: 760px;
      margin-inline: auto;
    }
  `,
})
export class SoporteDetalle {
  readonly id = input.required<string>();
  protected readonly idNumero = computed(() => Number(this.id()));
}
