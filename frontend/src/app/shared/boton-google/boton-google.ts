import { AfterViewInit, Component, ElementRef, inject, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { GOOGLE_CLIENT_ID } from '../../core/config/api.config';
import { AuthService } from '../../core/services/auth.service';
import { CuentaSuspendidaService } from '../../core/services/cuenta-suspendida.service';
import { extraerMensajeError } from '../../core/utils/http-error.util';
import { ErrorCampo } from '../error-campo/error-campo';

/// Boton oficial de Google Identity Services para iniciar sesion con Google
/// Si GOOGLE_CLIENT_ID esta vacio no muestra nada, ni la linea o, y el backend responde 400
/// Carga el script de Google una sola vez y al recibir la respuesta delega en
/// AuthService.loginConGoogle. Emite `ingreso` cuando termina bien
@Component({
  selector: 'app-boton-google',
  standalone: true,
  imports: [ErrorCampo],
  template: `
    @if (clientId()) {
      <p class="separador-o"><span>o</span></p>
      <div #boton class="boton-google"></div>
      @if (error()) {
        <app-error-campo campo="google" [mensaje]="error()" />
      }
    }
  `,
  styles: `
    .separador-o {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 20px 0 16px;
      color: var(--color-text-muted);
    }
    .separador-o::before,
    .separador-o::after {
      content: '';
      flex: 1;
      border-top: 1px solid var(--color-border);
    }
    .boton-google {
      display: flex;
      justify-content: center;
      min-height: 44px;
    }
  `,
})
export class BotonGoogle implements AfterViewInit {
  private readonly auth = inject(AuthService);
  private readonly suspendida = inject(CuentaSuspendidaService);
  private readonly host = inject(ElementRef);

  /// Se emite cuando el backend creo la sesion correctamente
  readonly ingreso = output<void>();

  readonly error = signal<string | null>(null);
  readonly clientId = signal(GOOGLE_CLIENT_ID);
  private scriptCargado = false;

  ngAfterViewInit(): void {
    if (this.clientId()) {
      this.cargarScript();
    }
  }

  private cargarScript(): void {
    if (this.scriptCargado) {
      this.inicializar();
      return;
    }

    this.scriptCargado = true;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => this.inicializar();
    script.onerror = () => this.error.set('No se pudo cargar el botón de Google.');
    document.head.appendChild(script);
  }

  private inicializar(): void {
    const contenedor = this.host.nativeElement.querySelector('.boton-google');
    if (!contenedor) {
      return;
    }

    const google = (globalThis as any).google;
    if (!google?.accounts?.id) {
      this.error.set('No se pudo cargar el botón de Google.');
      return;
    }

    google.accounts.id.initialize({
      client_id: this.clientId(),
      callback: (respuesta: any) => this.procesar(respuesta),
    });

    google.accounts.id.renderButton(contenedor, {
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      locale: 'es',
      width: Math.min(contenedor.clientWidth || 400, 400),
    });
  }

  private procesar(respuesta: any): void {
    if (!respuesta?.credential) {
      this.error.set('No se recibió el token de Google.');
      return;
    }

    this.error.set(null);

    this.auth.loginConGoogle(respuesta.credential).subscribe({
      next: () => this.ingreso.emit(),
      error: (err: HttpErrorResponse) => {
        // Cuenta suspendida: la carta de Kaza lo explica, no hace falta el error debajo
        if (this.suspendida.explicarSiCorresponde(err)) return;
        this.error.set(extraerMensajeError(err));
      },
    });
  }
}
