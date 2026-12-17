package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_usuario")
    private Long idUsuario;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(nullable = false, unique = true, length = 150)
    private String correo;

    @Column(nullable = true)
    private String password;

    @Column(name = "supabase_uid", unique = true, length = 64)
    private String supabaseUid;

    /**
     * Relación heredada conservada por compatibilidad con el esquema anterior.
     * Nunca es fuente de autorización: los permisos efectivos provienen de
     * las asignaciones vigentes en usuario_rol.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_rol", nullable = false)
    private Rol rol;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<UsuarioRol> roles = new ArrayList<>();

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL)
    private List<UsuarioEstablecimiento> establecimientos = new ArrayList<>();

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro = LocalDateTime.now();

    @Column(nullable = false)
    private Boolean estado = true;

    public void agregarRol(UsuarioRol asignacion) {
        if (asignacion == null) {
            return;
        }
        asignacion.setUsuario(this);
        roles.add(asignacion);
    }

    public void agregarEstablecimiento(UsuarioEstablecimiento vinculacion) {
        if (vinculacion == null) {
            return;
        }
        vinculacion.setUsuario(this);
        establecimientos.add(vinculacion);
    }

    /**
     * Comprueba exclusivamente asignaciones multirrol vigentes.
     * El rol heredado (usuario.id_rol) no puede restaurar permisos revocados
     * ni conceder permisos cuando no existe una asignación activa.
     */
    public boolean tieneRol(String nombreRol) {
        if (nombreRol == null || nombreRol.isBlank() || roles == null) {
            return false;
        }
        return roles.stream()
                .filter(asignacion -> Boolean.TRUE.equals(asignacion.getEstado()))
                .map(UsuarioRol::getRol)
                .anyMatch(rolAsignado -> rolAsignado != null
                        && nombreRol.equalsIgnoreCase(rolAsignado.getNombre()));
    }

    public boolean esModeradorOAdmin() {
        return tieneRol("Moderador") || tieneRol("Administrador");
    }

    public Long getIdUsuario() { return idUsuario; }
    public void setIdUsuario(Long idUsuario) { this.idUsuario = idUsuario; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getCorreo() { return correo; }
    public void setCorreo(String correo) { this.correo = correo; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getSupabaseUid() { return supabaseUid; }
    public void setSupabaseUid(String supabaseUid) { this.supabaseUid = supabaseUid; }
    public Rol getRol() { return rol; }
    public void setRol(Rol rol) { this.rol = rol; }
    public List<UsuarioRol> getRoles() { return roles; }
    public void setRoles(List<UsuarioRol> roles) { this.roles = roles; }
    public List<UsuarioEstablecimiento> getEstablecimientos() { return establecimientos; }
    public void setEstablecimientos(List<UsuarioEstablecimiento> establecimientos) { this.establecimientos = establecimientos; }
    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }
    public Boolean getEstado() { return estado; }
    public void setEstado(Boolean estado) { this.estado = estado; }
}
