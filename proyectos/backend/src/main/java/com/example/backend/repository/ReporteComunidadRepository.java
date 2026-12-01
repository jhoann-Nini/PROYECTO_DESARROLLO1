package com.example.backend.repository;

import com.example.backend.entity.EstadoReporte;
import com.example.backend.entity.ReporteComunidad;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Reportes de la comunidad (migración 030). */
public interface ReporteComunidadRepository extends JpaRepository<ReporteComunidad, Long> {

  String ABIERTO = " r.estado IN (com.example.backend.entity.EstadoReporte.PENDIENTE, com.example.backend.entity.EstadoReporte.EN_REVISION) ";

  /** Límite compartido de reportes por hora (LimiteReportesService). */
  long countByUsuarioIdUsuarioAndFechaCreacionAfter(Long idUsuario, LocalDateTime desde);

  @Query("SELECT COUNT(r) > 0 FROM ReporteComunidad r WHERE r.usuario.idUsuario = :idUsuario"
    + " AND r.publicacion.idPublicacion = :id AND" + ABIERTO)
  boolean existeAbiertoDePublicacion(@Param("idUsuario") long idUsuario, @Param("id") long idPublicacion);

  @Query("SELECT COUNT(r) > 0 FROM ReporteComunidad r WHERE r.usuario.idUsuario = :idUsuario"
    + " AND r.respuesta.idRespuesta = :id AND" + ABIERTO)
  boolean existeAbiertoDeRespuesta(@Param("idUsuario") long idUsuario, @Param("id") long idRespuesta);

  /** Contenido reportado que sigue existiendo (ni él ni, si es una respuesta, su hilo están eliminados). */
  String CONTENIDO_VIGENTE = " (p.eliminada = false OR (rc.eliminada = false AND rcp.eliminada = false)) ";

  String CON_CONTENIDO = " FROM ReporteComunidad r LEFT JOIN r.publicacion p LEFT JOIN r.respuesta rc"
    + " LEFT JOIN rc.publicacion rcp ";

  /**
   * Lista del panel con todo lo que muestra en una sola consulta. Los estados abiertos excluyen el contenido
   * eliminado: ya no requieren una decisión (el reporte conserva su estado).
   */
  @Query("SELECT r FROM ReporteComunidad r JOIN FETCH r.usuario LEFT JOIN FETCH r.publicacion p LEFT JOIN FETCH p.autor"
    + " LEFT JOIN FETCH r.respuesta rc LEFT JOIN FETCH rc.autor LEFT JOIN FETCH rc.publicacion rcp"
    + " WHERE r.estado IN :estados AND (:incluirEliminados = true OR" + CONTENIDO_VIGENTE + ")"
    + " ORDER BY r.fechaCreacion ASC")
  List<ReporteComunidad> paraPanel(@Param("estados") Collection<EstadoReporte> estados,
      @Param("incluirEliminados") boolean incluirEliminados);

  /** Contador del panel: los abiertos de contenido vigente, como la lista. */
  @Query("SELECT COUNT(r)" + CON_CONTENIDO + "WHERE" + ABIERTO + "AND" + CONTENIDO_VIGENTE)
  long contarAbiertosVigentes();

  /** Reportes no rechazados por publicación (el umbral de 3), para varias a la vez: [id, cantidad]. */
  @Query("SELECT r.publicacion.idPublicacion, COUNT(r) FROM ReporteComunidad r WHERE r.publicacion.idPublicacion IN :ids"
    + " AND r.estado <> com.example.backend.entity.EstadoReporte.RECHAZADO GROUP BY r.publicacion.idPublicacion")
  List<Object[]> contarActivosDePublicaciones(@Param("ids") Collection<Long> ids);

  @Query("SELECT r.respuesta.idRespuesta, COUNT(r) FROM ReporteComunidad r WHERE r.respuesta.idRespuesta IN :ids"
    + " AND r.estado <> com.example.backend.entity.EstadoReporte.RECHAZADO GROUP BY r.respuesta.idRespuesta")
  List<Object[]> contarActivosDeRespuestas(@Param("ids") Collection<Long> ids);

  /** No sirve para el panel: cuenta también los reportes de contenido eliminado (ver contarAbiertosVigentes). */
  long countByEstadoIn(Collection<EstadoReporte> estados);

  /** Reportes con su contenido y el hilo de ese contenido, para varios a la vez (la lista de notificaciones). */
  @Query("SELECT r FROM ReporteComunidad r LEFT JOIN FETCH r.publicacion LEFT JOIN FETCH r.respuesta rc"
    + " LEFT JOIN FETCH rc.publicacion WHERE r.idReporte IN :ids")
  List<ReporteComunidad> conContenido(@Param("ids") Collection<Long> ids);

  /** Reportes no rechazados de una publicación: los que cuentan para el umbral de 3. */
  @Query("SELECT COUNT(r) FROM ReporteComunidad r WHERE r.publicacion.idPublicacion = :id"
    + " AND r.estado <> com.example.backend.entity.EstadoReporte.RECHAZADO")
  long contarActivosDePublicacion(@Param("id") long idPublicacion);

  @Query("SELECT COUNT(r) FROM ReporteComunidad r WHERE r.respuesta.idRespuesta = :id"
    + " AND r.estado <> com.example.backend.entity.EstadoReporte.RECHAZADO")
  long contarActivosDeRespuesta(@Param("id") long idRespuesta);
}
