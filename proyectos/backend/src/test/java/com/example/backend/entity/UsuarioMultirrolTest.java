package com.example.backend.entity;

import java.util.List;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class UsuarioMultirrolTest {

    @Test
    void tieneRol_noConcedeRolHeredadoCuandoNoHayAsignacionesActivas() {
        Rol administradorHeredado = rol("Administrador");
        Usuario usuario = new Usuario();
        usuario.setRol(administradorHeredado);

        UsuarioRol asignacionRevocada = new UsuarioRol();
        asignacionRevocada.setRol(administradorHeredado);
        asignacionRevocada.setEstado(false);
        usuario.setRoles(List.of(asignacionRevocada));

        assertFalse(usuario.tieneRol("Administrador"));
        assertFalse(usuario.esModeradorOAdmin());
    }

    @Test
    void tieneRol_reconoceUnaAsignacionActiva() {
        Usuario usuario = new Usuario();
        UsuarioRol asignacionActiva = new UsuarioRol();
        asignacionActiva.setRol(rol("Moderador"));
        asignacionActiva.setEstado(true);
        usuario.setRoles(List.of(asignacionActiva));

        assertTrue(usuario.tieneRol("Moderador"));
        assertTrue(usuario.esModeradorOAdmin());
    }

    @Test
    void tieneRol_noUsaElRolHeredadoCuandoLaListaDeAsignacionesEstaVacia() {
        Usuario usuario = new Usuario();
        usuario.setRol(rol("Administrador"));
        usuario.setRoles(List.of());

        assertFalse(usuario.tieneRol("Administrador"));
    }

    @Test
    void tieneRol_esInsensibleAMayusculasPeroNoAceptaNombreNulo() {
        Usuario usuario = new Usuario();
        UsuarioRol asignacionActiva = new UsuarioRol();
        asignacionActiva.setRol(rol("Administrador"));
        asignacionActiva.setEstado(true);
        usuario.setRoles(List.of(asignacionActiva));

        assertTrue(usuario.tieneRol("administrador"));
        assertFalse(usuario.tieneRol(null));
    }

    private Rol rol(String nombre) {
        Rol rol = new Rol();
        rol.setNombre(nombre);
        return rol;
    }
}
