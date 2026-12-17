package com.example.backend.repository;

import com.example.backend.entity.ResenaModeracionAuditoria;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ResenaModeracionAuditoriaRepository
        extends JpaRepository<ResenaModeracionAuditoria, Long> {

    @EntityGraph(attributePaths = {"moderador"})
    List<ResenaModeracionAuditoria> findByResenaIdResenaOrderByFechaEventoDescIdAuditoriaDesc(Long idResena);

    /** Decisiones con su reseña y producto, para armar los avisos de una página en una consulta. */
    @Query("SELECT a FROM ResenaModeracionAuditoria a JOIN FETCH a.resena r JOIN FETCH r.producto WHERE a.idAuditoria IN :ids")
    List<ResenaModeracionAuditoria> conResenaYProducto(@Param("ids") java.util.Collection<Long> ids);

    /**
     * Caso 6, reincidencia: fechas de las faltas del autor desde {@code desde}.
     * Falta = RECHAZAR, u OCULTAR sin un RESTAURAR posterior en la misma
     * reseña, sin una apelación ACEPTADA (migración 026). Incluye reseñas eliminadas por su autor.
     */
    @Query("""
        SELECT a.fechaEvento FROM ResenaModeracionAuditoria a
        WHERE a.resena.usuario.idUsuario = :idUsuario
          AND a.fechaEvento >= :desde
          AND (a.accion = 'RECHAZAR'
               OR (a.accion = 'OCULTAR' AND NOT EXISTS (
                   SELECT b.idAuditoria FROM ResenaModeracionAuditoria b
                   WHERE b.resena = a.resena AND b.accion = 'RESTAURAR'
                     AND (b.fechaEvento > a.fechaEvento
                          OR (b.fechaEvento = a.fechaEvento AND b.idAuditoria > a.idAuditoria)))))
          AND NOT EXISTS (
              SELECT ap.idApelacion FROM Apelacion ap
              WHERE ap.decision = a AND ap.estado = com.example.backend.entity.EstadoApelacion.ACEPTADA)
        ORDER BY a.fechaEvento DESC
        """)
    List<LocalDateTime> findFechasFaltasDelAutorDesde(
        @Param("idUsuario") Long idUsuario, @Param("desde") LocalDateTime desde);

    /**
     * Cuentas activas con al menos {@code minimo} faltas desde {@code desde},
     * con el mismo criterio de falta que {@link #findFechasFaltasDelAutorDesde}.
     */
    @Query("""
        SELECT new com.example.backend.dto.CuentaReincidenteResponse(
            u.idUsuario, u.nombre, u.correo, COUNT(a), MAX(a.fechaEvento))
        FROM ResenaModeracionAuditoria a JOIN a.resena r JOIN r.usuario u
        WHERE u.estado = true
          AND a.fechaEvento >= :desde
          AND (a.accion = 'RECHAZAR'
               OR (a.accion = 'OCULTAR' AND NOT EXISTS (
                   SELECT b.idAuditoria FROM ResenaModeracionAuditoria b
                   WHERE b.resena = a.resena AND b.accion = 'RESTAURAR'
                     AND (b.fechaEvento > a.fechaEvento
                          OR (b.fechaEvento = a.fechaEvento AND b.idAuditoria > a.idAuditoria)))))
          AND NOT EXISTS (
              SELECT ap.idApelacion FROM Apelacion ap
              WHERE ap.decision = a AND ap.estado = com.example.backend.entity.EstadoApelacion.ACEPTADA)
        GROUP BY u.idUsuario, u.nombre, u.correo
        HAVING COUNT(a) >= :minimo
        ORDER BY COUNT(a) DESC, MAX(a.fechaEvento) DESC
        """)
    List<com.example.backend.dto.CuentaReincidenteResponse> findCuentasReincidentes(
        @Param("desde") LocalDateTime desde, @Param("minimo") long minimo);

    /** Caso 6, apelaciones: decisiones RECHAZAR u OCULTAR de una reseña, de la más reciente a la más antigua. */
    @Query("""
        SELECT a FROM ResenaModeracionAuditoria a
        WHERE a.resena.idResena = :idResena AND a.accion IN ('RECHAZAR', 'OCULTAR')
        ORDER BY a.fechaEvento DESC, a.idAuditoria DESC
        """)
    List<ResenaModeracionAuditoria> findDecisionesApelablesDeResena(@Param("idResena") Long idResena);

    /** Caso 6, apelaciones: decisiones RECHAZAR u OCULTAR sobre reseñas activas del autor desde {@code desde}. */
    @Query("""
        SELECT a FROM ResenaModeracionAuditoria a
        JOIN FETCH a.resena r JOIN FETCH r.producto
        WHERE r.usuario.idUsuario = :idUsuario AND r.estado = true
          AND a.accion IN ('RECHAZAR', 'OCULTAR') AND a.fechaEvento >= :desde
        ORDER BY a.fechaEvento DESC, a.idAuditoria DESC
        """)
    List<ResenaModeracionAuditoria> findDecisionesDelAutorDesde(
        @Param("idUsuario") Long idUsuario, @Param("desde") LocalDateTime desde);
}
