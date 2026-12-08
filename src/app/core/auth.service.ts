import { Injectable, signal } from '@angular/core';
import { Usuario, nuevoId } from './models';
import { borrar, guardar, leer } from './storage';

interface CuentaLocal extends Usuario { sal: string; hash: string; }

const CUENTAS = 'pl_cuentas';
const SESION = 'pl_sesion';

/**
 * RF1, RF2 y RF3: registro, inicio y cierre de sesión.
 * Las cuentas se guardan en el dispositivo (arquitectura standalone). La contraseña
 * nunca se guarda en claro: se almacena su huella SHA-256 con una sal por cuenta.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly usuario = signal<Usuario | null>(null);
  readonly listo: Promise<void>;

  constructor() {
    this.listo = leer<Usuario | null>(SESION, null).then((u) => this.usuario.set(u));
  }

  async registrar(nombre: string, correo: string, clave: string): Promise<void> {
    correo = correo.trim().toLowerCase();
    const cuentas = await leer<CuentaLocal[]>(CUENTAS, []);
    if (cuentas.some((c) => c.correo === correo)) throw new Error('Ya existe una cuenta con ese correo.');
    const sal = nuevoId();
    const cuenta: CuentaLocal = { uid: nuevoId(), nombre, correo, sal, hash: await this.hash(sal, clave) };
    await guardar(CUENTAS, [...cuentas, cuenta]);
    await this.abrirSesion(cuenta);
  }

  async iniciarSesion(correo: string, clave: string): Promise<void> {
    correo = correo.trim().toLowerCase();
    const cuentas = await leer<CuentaLocal[]>(CUENTAS, []);
    const cuenta = cuentas.find((c) => c.correo === correo);
    if (!cuenta || cuenta.hash !== (await this.hash(cuenta.sal, clave))) {
      throw new Error('El correo o la contraseña no coinciden.');
    }
    await this.abrirSesion(cuenta);
  }

  async cerrarSesion(): Promise<void> {
    await borrar(SESION);
    this.usuario.set(null);
  }

  private async abrirSesion(c: CuentaLocal): Promise<void> {
    const usuario: Usuario = { uid: c.uid, nombre: c.nombre, correo: c.correo };
    await guardar(SESION, usuario);
    this.usuario.set(usuario);
  }

  private async hash(sal: string, clave: string): Promise<string> {
    const datos = new TextEncoder().encode(`${sal}:${clave}`);
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', datos));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
}
