import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChatSoporte } from '../../shared/chat-soporte/chat-soporte';

/// Pantalla «Soporte» del cliente o anfitrion (SCRUM-100): su conversacion directa
/// con el equipo de AlojaME, para lo que no es de una reserva puntual
@Component({
  selector: 'app-soporte',
  standalone: true,
  imports: [RouterLink, ChatSoporte],
  template: `
    <section class="stack soporte">
      <div class="page-header">
        <div>
          <h1>Soporte</h1>
          <p class="text-muted">
            Escribile directamente al equipo de AlojaME. Para coordinar una estadía, usá los mensajes de la reserva;
            las preguntas frecuentes están en <a routerLink="/ayuda">Ayuda</a>.
          </p>
        </div>
      </div>
      <app-chat-soporte modo="usuario" />
    </section>
  `,
  styles: `
    .soporte app-chat-soporte {
      display: block;
      width: 100%;
      max-width: 760px;
    }
  `,
})
export class Soporte {}
