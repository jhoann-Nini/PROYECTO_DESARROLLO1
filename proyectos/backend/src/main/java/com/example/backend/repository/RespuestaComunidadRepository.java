package com.example.backend.repository;

import com.example.backend.entity.RespuestaComunidad;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Respuestas de la comunidad: un nivel por consulta, en orden de creación. */
public interface RespuestaComunidadRepository extends JpaRepository<RespuestaComunidad, Long> {

  String VISIBLE = " r.eliminada = false AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA"
    + " AND r.ocultaPorModeracion = false AND r.ocultaPorReportes = false ";

  @Query("SELECT r FROM RespuestaComunidad r WHERE r.publicacion.idPublicacion = :idPublicacion AND r.padre IS NULL"
    + " AND (r.fechaCreacion > :fecha OR (r.fechaCreacion = :fecha AND r.idRespuesta > :id))"
    + " ORDER BY r.fechaCreacion ASC, r.idRespuesta ASC")
  List<RespuestaComunidad> directas(@Param("idPublicacion") long idPublicacion,
    @Param("fecha") LocalDateTime fecha, @Param("id") long id, Pageable pagina);

  @Query("SELECT r FROM RespuestaComunidad r WHERE r.publicacion.idPublicacion = :idPublicacion AND r.padre.idRespuesta = :padre"
    + " AND (r.fechaCreacion > :fecha OR (r.fechaCreacion = :fecha AND r.idRespuesta > :id))"
    + " ORDER BY r.fechaCreacion ASC, r.idRespuesta ASC")
  List<RespuestaComunidad> hijas(@Param("idPublicacion") long idPublicacion, @Param("padre") long padre,
    @Param("fecha") LocalDateTime fecha, @Param("id") long id, Pageable pagina);

  /** Respuestas visibles por publicación, para los conteos de las listas. */
  @Query("SELECT r.publicacion.idPublicacion, COUNT(r) FROM RespuestaComunidad r"
    + " WHERE r.publicacion.idPublicacion IN :ids AND" + VISIBLE + "GROUP BY r.publicacion.idPublicacion")
  List<Object[]> contarVisiblesPorPublicacion(@Param("ids") Collection<Long> ids);

  /**
   * Hijas por respuesta, incluidas las no visibles: una hija eliminada
   * conserva su lugar y también se muestra (RN-10).
   */
  @Query("SELECT r.padre.idRespuesta, COUNT(r) FROM RespuestaComunidad r"
    + " WHERE r.padre.idRespuesta IN :ids GROUP BY r.padre.idRespuesta")
  List<Object[]> contarHijasPorRespuesta(@Param("ids") Collection<Long> ids);

  /** Respuestas con su autor y su hilo, para varias a la vez (la lista de notificaciones). */
  @Query("SELECT r FROM RespuestaComunidad r JOIN FETCH r.autor JOIN FETCH r.publicacion WHERE r.idRespuesta IN :ids")
  List<RespuestaComunidad> conAutorYHilo(@Param("ids") Collection<Long> ids);

  /** Cola de revisión: lo retenido por el filtro y no eliminado, con su autor y su hilo (una sola consulta). */
  @Query("SELECT r FROM RespuestaComunidad r JOIN FETCH r.autor JOIN FETCH r.publicacion"
    + " WHERE r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PENDIENTE"
    + " AND r.eliminada = false ORDER BY r.fechaCreacion ASC")
  List<RespuestaComunidad> pendientesDeRevision();

  @Query("SELECT COUNT(r) FROM RespuestaComunidad r WHERE r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PENDIENTE"
    + " AND r.eliminada = false")
  long contarPendientesDeRevision();

  /** Cuota (RN-14): cuenta también las eliminadas. */
  @Query("SELECT COUNT(r) FROM RespuestaComunidad r WHERE r.autor.idUsuario = :idAutor AND r.fechaCreacion >= :desde")
  long contarDelAutorDesde(@Param("idAutor") long idAutor, @Param("desde") LocalDateTime desde);

  /** Señal de ráfaga (fase 4): respuestas del autor entre dos instantes, con id menor que {@code antesDeId}; cuenta las eliminadas. */
  @Query("SELECT COUNT(r) FROM RespuestaComunidad r WHERE r.autor.idUsuario = :idAutor"
    + " AND r.fechaCreacion >= :desde AND r.fechaCreacion <= :hasta AND r.idRespuesta < :antesDeId")
  long contarDelAutorEntre(@Param("idAutor") long idAutor, @Param("desde") LocalDateTime desde,
    @Param("hasta") LocalDateTime hasta, @Param("antesDeId") long antesDeId);

  /** Señal de texto repetido (fase 4): textos del autor en otros hilos, los más recientes primero; incluye los eliminados. */
  @Query("SELECT r.contenido FROM RespuestaComunidad r WHERE r.autor.idUsuario = :idAutor"
    + " AND r.publicacion.idPublicacion <> :idPublicacion AND r.fechaCreacion >= :desde AND r.fechaCreacion <= :hasta"
    + " ORDER BY r.fechaCreacion DESC")
  List<String> contenidosDelAutorFueraDe(@Param("idAutor") long idAutor, @Param("idPublicacion") long idPublicacion,
    @Param("desde") LocalDateTime desde, @Param("hasta") LocalDateTime hasta, Pageable pagina);

  /** Notificaciones (fase 5): autores de respuestas visibles del hilo, sin el actor. */
  @Query("SELECT DISTINCT r.autor.idUsuario FROM RespuestaComunidad r WHERE r.publicacion.idPublicacion = :idPublicacion"
    + " AND r.autor.idUsuario <> :actor AND r.eliminada = FALSE"
    + " AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA"
    + " AND r.ocultaPorModeracion = FALSE AND r.ocultaPorReportes = FALSE")
  List<Long> autoresVisiblesDelHilo(@Param("idPublicacion") long idPublicacion, @Param("actor") long actor);
}
