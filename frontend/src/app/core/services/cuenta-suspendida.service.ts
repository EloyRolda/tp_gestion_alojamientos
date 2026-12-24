import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfirmacionService } from './confirmacion.service';
import { AvisoService } from './aviso.service';

/// Correo donde se reciben las apelaciones de cuentas suspendidas
export const CORREO_APELACIONES = 'alojame@apelaciones.com';

/// Explica con la carta de Kaza que la cuenta esta suspendida, en lugar de
/// mostrar el error rojo del formulario. Lo usan el login con contrasena y el
/// boton de Google: el backend responde 403 con el texto de la suspension
@Injectable({ providedIn: 'root' })
export class CuentaSuspendidaService {
  private readonly confirmacion = inject(ConfirmacionService);
  private readonly aviso = inject(AvisoService);

  /// Devuelve true si el error era de cuenta suspendida (y ya se mostro la carta)
  explicarSiCorresponde(err: unknown): boolean {
    if (!(err instanceof HttpErrorResponse) || err.status !== 403 || typeof err.error !== 'string') {
      return false;
    }
    const texto = err.error.trim();
    if (!texto.startsWith('Tu cuenta está suspendida')) {
      return false;
    }
    void this.mostrar(texto);
    return true;
  }

  private async mostrar(texto: string): Promise<void> {
    // El backend arma el texto como cabecera con el motivo y despues el detalle
    const [cabecera, detalle] = texto.split(' Detalle: ');
    const motivo = cabecera.includes(':') ? cabecera.slice(cabecera.indexOf(':') + 1).trim() : '';
    const mensaje: string[] = [];
    if (motivo) mensaje.push(`Motivo: ${motivo}`);
    if (detalle) mensaje.push(`Detalle: ${detalle.trim()}`);
    mensaje.push('Mientras la cuenta esté suspendida no vas a poder ingresar, reservar ni publicar.');

    const copiar = await this.confirmacion.pedir({
      titulo: 'Tu cuenta está suspendida',
      mensaje,
      nota: `Si creés que es un error, para apelaciones escribí a ${CORREO_APELACIONES} desde el correo de tu cuenta.`,
      aceptar: 'Copiar correo',
      cancelar: 'Entendido',
    });
    if (!copiar) return;
    try {
      await navigator.clipboard.writeText(CORREO_APELACIONES);
      this.aviso.mostrar('Correo copiado', [`Pegalo en tu programa de correo: ${CORREO_APELACIONES}`]);
    } catch {
      this.aviso.mostrar('Escribinos a este correo', [CORREO_APELACIONES]);
    }
  }
}
