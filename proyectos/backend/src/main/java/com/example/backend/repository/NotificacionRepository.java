package com.example.backend.repository;

import com.example.backend.entity.Notificacion;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Notificaciones de la comunidad (migración 032). */
public interface NotificacionRepository extends JpaRepository<Notificacion, Long> {

  /** Las claves sin agrupar se generan una vez por destinatario, leídas o no (decisión 3). */
  boolean existsByIdDestinatarioAndClaveDeduplicacion(Long idDestinatario, String claveDeduplicacion);

  Optional<Notificacion> findByIdDestinatarioAndClaveDeduplicacionAndLeidaFalse(Long idDestinatario,
    String claveDeduplicacion);

  /**
   * PostgreSQL: inserta si no hay una sin leer con la misma clave. El destino
   * del ON CONFLICT es el índice parcial uq_notificacion_sin_leer, y debe
   * escribirse WHERE NOT leida. No vacía el contexto de persistencia: la
   * acción que notifica sigue usando sus entidades después (por ejemplo,
   * aplicar una decisión tras resolver un reporte).
   */
  @Modifying(flushAutomatically = true)
  @Query(value = "INSERT INTO notificacion (id_destinatario, tipo, id_publicacion, id_respuesta, id_reporte, id_actor,"
    + " cantidad, leida, fecha, clave_deduplicacion)"
    + " VALUES (:dest, :tipo, :pub, :resp, :rep, :actor, 1, FALSE, :fecha, :clave)"
    + " ON CONFLICT (id_destinatario, clave_deduplicacion) WHERE NOT leida DO NOTHING", nativeQuery = true)
  int registrarSinAgrupar(@Param("dest") long destinatario, @Param("tipo") String tipo, @Param("pub") Long publicacion,
    @Param("resp") Long respuesta, @Param("rep") Long reporte, @Param("actor") Long actor,
    @Param("fecha") LocalDateTime fecha, @Param("clave") String clave);

  /** PostgreSQL: aviso de una reseña revisada (migración 040); no hace nada si ya hay uno sin leer de esa decisión. */
  @Modifying(flushAutomatically = true)
  @Query(value = "INSERT INTO notificacion (id_destinatario, tipo, id_auditoria_resena, cantidad, leida, fecha,"
    + " clave_deduplicacion) VALUES (:dest, 'RESENA_REVISADA', :auditoria, 1, FALSE, :fecha, :clave)"
    + " ON CONFLICT (id_destinatario, clave_deduplicacion) WHERE NOT leida DO NOTHING", nativeQuery = true)
  int registrarResenaRevisada(@Param("dest") long destinatario, @Param("auditoria") long auditoria,
    @Param("fecha") LocalDateTime fecha, @Param("clave") String clave);

  /** PostgreSQL: agrupa sobre la fila sin leer (suma uno y guarda el último actor) o crea una nueva. Sin vaciar el contexto. */
  @Modifying(flushAutomatically = true)
  @Query(value = "INSERT INTO notificacion (id_destinatario, tipo, id_publicacion, id_respuesta, id_reporte, id_actor,"
    + " cantidad, leida, fecha, clave_deduplicacion)"
    + " VALUES (:dest, :tipo, :pub, :resp, NULL, :actor, 1, FALSE, :fecha, :clave)"
    + " ON CONFLICT (id_destinatario, clave_deduplicacion) WHERE NOT leida"
    + " DO UPDATE SET cantidad = notificacion.cantidad + 1, id_actor = EXCLUDED.id_actor", nativeQuery = true)
  int registrarAgrupada(@Param("dest") long destinatario, @Param("tipo") String tipo, @Param("pub") Long publicacion,
    @Param("resp") Long respuesta, @Param("actor") long actor, @Param("fecha") LocalDateTime fecha,
    @Param("clave") String clave);

  /** Página de un orden descendente por (fecha, id), con cursor. */
  @Query("SELECT n FROM Notificacion n WHERE n.idDestinatario = :dest"
    + " AND (n.fecha < :fecha OR (n.fecha = :fecha AND n.idNotificacion < :id))"
    + " ORDER BY n.fecha DESC, n.idNotificacion DESC")
  List<Notificacion> pagina(@Param("dest") long destinatario, @Param("fecha") LocalDateTime fecha,
    @Param("id") long id, Pageable pagina);

  long countByIdDestinatarioAndLeidaFalse(Long idDestinatario);

  @Modifying(flushAutomatically = true, clearAutomatically = true)
  @Query("UPDATE Notificacion n SET n.leida = TRUE, n.fechaLectura = :ahora"
    + " WHERE n.idNotificacion = :id AND n.idDestinatario = :dest AND n.leida = FALSE")
  int marcarLeida(@Param("id") long id, @Param("dest") long destinatario, @Param("ahora") LocalDateTime ahora);

  @Modifying(flushAutomatically = true, clearAutomatically = true)
  @Query("UPDATE Notificacion n SET n.leida = TRUE, n.fechaLectura = :ahora"
    + " WHERE n.idDestinatario = :dest AND n.leida = FALSE")
  int marcarTodasLeidas(@Param("dest") long destinatario, @Param("ahora") LocalDateTime ahora);

  boolean existsByIdNotificacionAndIdDestinatario(Long idNotificacion, Long idDestinatario);
}
