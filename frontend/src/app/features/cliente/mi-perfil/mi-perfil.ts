import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { UsuarioService, UsuarioModificar, AliasCobroInfo } from '../../../core/services/usuario.service';
import { extraerMensajeError } from '../../../core/utils/http-error.util';
import { ErroresCampo, enfocarPrimerError, erroresDelBackend, hayErrores, sinError, validar, CAMPOS_CUENTA, reglasCuenta } from '../../../core/utils/validacion.util';
import { ErrorCampo } from '../../../shared/error-campo/error-campo';
import { Esqueleto } from '../../../shared/esqueleto/esqueleto';
import { AvisoService } from '../../../core/services/aviso.service';
import { Avatar } from '../../../shared/avatar/avatar';

interface FormPerfil {
  nombre: string;
  apellido: string;
  usuarioLogin: string;
  email: string;
  telefono: string;
  password: string;
}

const FORM_VACIO: FormPerfil = {
  nombre: '',
  apellido: '',
  usuarioLogin: '',
  email: '',
  telefono: '',
  password: '',
};

/// SCRUM-28 / RF04, RF05. Ver y editar los datos personales del usuario logueado
/// (cualquier rol). La contraseña queda en blanco a proposito (nunca se
/// precarga): si se deja vacia, no se manda en el PUT (UsuarioModificarDTO
/// acepta todos los campos opcionales, solo pisa lo que venga no-nulo).
/// Para ANFITRION suma el alias de cobro (CBU/CVU/alias) con el flujo de
/// 2 pasos validar->confirmar que ya existia en el backend.
@Component({
  selector: 'app-mi-perfil',
  standalone: true,
  imports: [FormsModule, Esqueleto, ErrorCampo, Avatar],
  templateUrl: './mi-perfil.html',
  styleUrl: './mi-perfil.css',
})
export class MiPerfil {
  private readonly auth = inject(AuthService);
  private readonly aviso = inject(AvisoService);
  private readonly usuarioService = inject(UsuarioService);

  readonly usuario = this.auth.usuario;
  readonly nombreCompleto = computed(() => {
    const u = this.usuario();
    return u ? `${u.nombre} ${u.apellido}` : '';
  });

  readonly form = signal<FormPerfil>({ ...FORM_VACIO });
  readonly cargando = signal(true);
  /// Las cuentas creadas con Google arrancan con un telefono provisorio sin-tel-
  readonly telefonoPendiente = signal(false);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  /// Error de cada campo, debajo del campo (ver validacion.util.ts).
  readonly errores = signal<ErroresCampo>({});
  /// Para no cambiar la contraseña por una con un error de tipeo (y quedar afuera).
  readonly repetirPassword = signal('');
  readonly exito = signal(false);

  readonly subiendoFoto = signal(false);
  readonly quitandoFoto = signal(false);
  readonly fotoError = signal<string | null>(null);

  readonly rol = this.auth.rol;
  readonly aliasCobroActual = signal<string | null>(null);
  readonly aliasCobroValor = signal('');
  readonly aliasCobroInfo = signal<AliasCobroInfo | null>(null);
  readonly aliasCobroPaso = signal<'ingresar' | 'confirmar'>('ingresar');
  readonly aliasCobroCargando = signal(false);
  readonly aliasCobroError = signal<string | null>(null);
  readonly aliasCobroExito = signal(false);

  constructor() {
    this.auth.refrescarPerfil().subscribe({
      next: (u) => {
        const provisorio = u.telefono?.startsWith('sin-tel-') ?? false;
        this.telefonoPendiente.set(provisorio);
        this.form.set({
          nombre: u.nombre,
          apellido: u.apellido,
          usuarioLogin: u.usuarioLogin,
          email: u.email,
          telefono: provisorio ? '' : u.telefono,
          password: '',
        });
        this.aliasCobroActual.set(u.aliasCobro);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(extraerMensajeError(err));
        this.cargando.set(false);
      },
    });
  }

  actualizarCampo<K extends keyof FormPerfil>(campo: K, valor: FormPerfil[K]): void {
    this.form.update((actual) => ({ ...actual, [campo]: valor }));
    this.errores.update((e) => sinError(e, campo));
  }

  actualizarRepetirPassword(valor: string): void {
    this.repetirPassword.set(valor);
    this.errores.update((e) => sinError(e, 'password2'));
  }

  onArchivoSeleccionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';

    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      this.fotoError.set('El archivo debe ser una imagen (jpg, png, webp, etc).');
      return;
    }

    this.fotoError.set(null);
    this.subiendoFoto.set(true);

    this.usuarioService.subirFoto(archivo).subscribe({
      next: () => {
        this.subiendoFoto.set(false);
        this.aviso.mostrar('Foto actualizada');
        this.auth.refrescarPerfil().subscribe();
      },
      error: (err) => {
        this.subiendoFoto.set(false);
        this.fotoError.set(extraerMensajeError(err));
      },
    });
  }

  quitarFoto(): void {
    this.fotoError.set(null);
    this.quitandoFoto.set(true);

    this.usuarioService.quitarFoto().subscribe({
      next: () => {
        this.quitandoFoto.set(false);
        this.aviso.mostrar('Foto quitada');
        this.auth.refrescarPerfil().subscribe();
      },
      error: (err) => {
        this.quitandoFoto.set(false);
        this.fotoError.set(extraerMensajeError(err));
      },
    });
  }

  guardar(): void {
    this.error.set(null);
    this.exito.set(false);
    const errores = validar(this.form(), reglasCuenta(false));
    if (this.form().password && this.form().password !== this.repetirPassword()) {
      errores['password2'] = 'Las dos contraseñas no coinciden.';
    }
    this.errores.set(errores);
    if (hayErrores(errores)) {
      enfocarPrimerError(errores);
      return;
    }
    this.guardando.set(true);

    const actual = this.form();
    const dto: UsuarioModificar = {
      nombre: actual.nombre,
      apellido: actual.apellido,
      usuarioLogin: actual.usuarioLogin,
      email: actual.email,
      telefono: actual.telefono,
    };
    if (actual.password.trim().length > 0) {
      dto.password = actual.password;
    }

    this.usuarioService.actualizar(dto).subscribe({
      next: () => {
        this.guardando.set(false);
        this.exito.set(true);
        this.telefonoPendiente.set(false);
        this.aviso.mostrar('Cambios guardados');
        this.actualizarCampo('password', '');
        this.repetirPassword.set('');
        this.auth.refrescarPerfil().subscribe();
      },
      error: (err) => {
        this.guardando.set(false);
        const { porCampo, general } = erroresDelBackend(err, CAMPOS_CUENTA);
        this.errores.set(porCampo);
        this.error.set(general);
        enfocarPrimerError(porCampo);
      },
    });
  }

  actualizarAliasCobroValor(valor: string): void {
    this.aliasCobroValor.set(valor);
    this.aliasCobroError.set(null);
  }

  /// Paso 1: valida el alias/CBU/CVU contra el backend sin guardar nada todavia.
  validarAliasCobro(): void {
    this.aliasCobroError.set(null);
    this.aliasCobroExito.set(false);
    this.aliasCobroCargando.set(true);

    this.usuarioService.validarAliasCobro(this.aliasCobroValor()).subscribe({
      next: (info) => {
        this.aliasCobroCargando.set(false);
        this.aliasCobroInfo.set(info);
        if (info.valido) {
          this.aliasCobroPaso.set('confirmar');
        } else {
          this.aliasCobroError.set(info.mensaje || 'No es un alias, CBU o CVU válido. Revisá que esté bien escrito.');
        }
      },
      error: (err) => {
        this.aliasCobroCargando.set(false);
        this.aliasCobroError.set(extraerMensajeError(err));
      },
    });
  }

  /// Paso 2: recien aca se persiste en el usuario logueado.
  confirmarAliasCobro(): void {
    this.aliasCobroError.set(null);
    this.aliasCobroCargando.set(true);

    this.usuarioService.confirmarAliasCobro(this.aliasCobroValor()).subscribe({
      next: () => {
        this.aliasCobroCargando.set(false);
        this.aliasCobroExito.set(true);
        this.aviso.mostrar('Alias de cobro guardado');
        this.aliasCobroActual.set(this.aliasCobroValor());
        this.aliasCobroPaso.set('ingresar');
        this.aliasCobroValor.set('');
        this.aliasCobroInfo.set(null);
      },
      error: (err) => {
        this.aliasCobroCargando.set(false);
        this.aliasCobroError.set(extraerMensajeError(err));
      },
    });
  }

  cancelarAliasCobro(): void {
    this.aliasCobroPaso.set('ingresar');
    this.aliasCobroInfo.set(null);
    this.aliasCobroError.set(null);
  }
}
