
package com.example.backend.repository;

import com.example.backend.dto.DistribucionPuntuacionResenas;
import com.example.backend.dto.ResenaStats;
import com.example.backend.dto.ValoracionStats;
import com.example.backend.entity.Resena;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ResenaRepository extends JpaRepository<Resena, Long> {

  // Consulta privada: incluye reseñas pendientes.
  List<Resena> findByUsuarioIdUsuario(Long idUsuario);

  // Reseñas activas del autor, también las que el público no ve.
  @EntityGraph(attributePaths = {"producto"})
  @Query("SELECT r FROM Resena r WHERE r.usuario.idUsuario = :idUsuario AND r.estado = true " +
    "ORDER BY r.fechaCreacion DESC, r.idResena DESC")
  List<Resena> findActivasDelAutor(@Param("idUsuario") Long idUsuario);

  // Evita duplicados incluso cuando la reseña está pendiente.
  Optional<Resena> findByUsuarioIdUsuarioAndProductoIdProductoAndEstadoTrue(
    Long idUsuario, Long idProducto);

  // Listado público general: la visibilidad depende del estado, moderación automática y ocultamiento humano.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "ORDER BY r.fechaCreacion DESC")
  List<Resena> findByEstadoTrueOrderByFechaCreacionDesc();

  // Alias conservado por compatibilidad con TEC-97; ya no filtra por el flag histórico de reportes.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "ORDER BY r.fechaCreacion DESC")
  List<Resena> findByEstadoTrueAndOcultaPorReportesFalseOrderByFechaCreacionDesc();

  // Alias conservado por compatibilidad; ya no filtra por el flag histórico de reportes.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "ORDER BY r.fechaCreacion DESC")
  List<Resena> findByEstadoTrueAndOcultaPorReportesFalseAndOcultaPorModeracionFalseOrderByFechaCreacionDesc();

  // Listado público por producto.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.producto.idProducto = :idProducto " +
    "AND r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "ORDER BY r.fechaCreacion DESC")
  List<Resena> findByProductoIdProductoAndEstadoTrueOrderByFechaCreacionDesc(
    @Param("idProducto") Long idProducto);

  // Alias conservado por compatibilidad con TEC-97; ya no filtra por el flag histórico de reportes.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.producto.idProducto = :idProducto " +
    "AND r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "ORDER BY r.fechaCreacion DESC")
  List<Resena> findByProductoIdProductoAndEstadoTrueAndOcultaPorReportesFalseOrderByFechaCreacionDesc(
    @Param("idProducto") Long idProducto);

  // Alias conservado por compatibilidad con origin/main.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.producto.idProducto = :idProducto " +
    "AND r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "ORDER BY r.fechaCreacion DESC")
  List<Resena> findByProductoIdProductoAndEstadoTrueAndOcultaPorReportesFalseAndOcultaPorModeracionFalseOrderByFechaCreacionDesc(
    @Param("idProducto") Long idProducto);

  // Bloqueo pesimista para operaciones de moderación manual.
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT r FROM Resena r JOIN FETCH r.usuario WHERE r.idResena = :idResena")
  Optional<Resena> findByIdForModeration(@Param("idResena") Long idResena);

  // Fase 3: serializa los cambios de etiquetas de una misma reseña.
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT r FROM Resena r WHERE r.idResena = :idResena")
  Optional<Resena> findByIdForUpdate(@Param("idResena") Long idResena);

  // Caso 6, señal de spam: comentarios de las otras reseñas activas del autor.
  @Query("SELECT r.comentario FROM Resena r WHERE r.usuario.idUsuario = :idUsuario " +
    "AND r.estado = true AND r.idResena <> :idResenaExcluida")
  List<String> findComentariosActivosDelAutorExcepto(
    @Param("idUsuario") Long idUsuario,
    @Param("idResenaExcluida") Long idResenaExcluida);

  /**
   * Comentarios de las otras reseñas activas del autor, para detectar el mismo
   * texto en varios productos. {@code idResenaExcluida} es nulo al crear.
   */
  default List<String> comentariosDeOtrasResenasDelAutor(Long idUsuario, Long idResenaExcluida) {
    if (idUsuario == null) {
      return List.of();
    }
    // Los identificadores empiezan en 1: 0 no excluye ninguna reseña.
    return findComentariosActivosDelAutorExcepto(idUsuario, idResenaExcluida != null ? idResenaExcluida : 0L);
  }

  /** Cantidad de reseñas en la cola de revisión automática. */
  @Query("SELECT COUNT(r) FROM Resena r WHERE r.estado = true " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PENDIENTE")
  long countPendientesDeRevision();

  // Cola de revisión: reseñas activas retenidas por el filtro automático,
  // de la más antigua a la más reciente.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.estado = true " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PENDIENTE " +
    "ORDER BY r.fechaCreacion ASC, r.idResena ASC")
  List<Resena> findPendientesDeRevision();

  // Consulta con detalles para operaciones internas.
  @EntityGraph(attributePaths = {"usuario", "producto"})
  @Query("SELECT r FROM Resena r WHERE r.idResena = :idResena")
  Optional<Resena> findByIdConDetalles(@Param("idResena") Long idResena);

  /**
   * Fase 1: reseñas válidas agrupadas por producto y puntuación, con la
   * categoría (para la previa) y la fecha más reciente. Válida = activa,
   * publicada, no oculta, de producto activo y de cuenta no suspendida (D5).
   */
  @Query("SELECT new com.example.backend.dto.DistribucionPuntuacionResenas(" +
    "r.producto.idProducto, r.producto.categoria.idCategoria, r.puntuacion, COUNT(r.idResena), MAX(r.fechaCreacion)) " +
    "FROM Resena r " +
    "WHERE r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "AND r.producto.estado = true " +
    "AND r.usuario.estado = true " +
    "GROUP BY r.producto.idProducto, r.producto.categoria.idCategoria, r.puntuacion")
  List<DistribucionPuntuacionResenas> findDistribucionPuntuacionesValidas();

  // Estadísticas públicas: productos más comentados.
  @Query("SELECT new com.example.backend.dto.ResenaStats(r.producto.idProducto, COUNT(r.idResena)) " +
    "FROM Resena r " +
    "WHERE r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "AND r.usuario.estado = true " +
    "AND r.producto.estado = true " +
    "GROUP BY r.producto.idProducto " +
    "ORDER BY COUNT(r.idResena) DESC, r.producto.idProducto ASC")
  List<ResenaStats> findMasComentadosStats(Pageable pageable);

  // Estadísticas públicas: productos mejor valorados.
  @Query("SELECT new com.example.backend.dto.ValoracionStats(r.producto.idProducto, AVG(r.puntuacion), COUNT(r.idResena)) " +
    "FROM Resena r " +
    "WHERE r.producto.estado = true " +
    "AND r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "AND r.usuario.estado = true " +
    "GROUP BY r.producto.idProducto " +
    "ORDER BY AVG(r.puntuacion) DESC, COUNT(r.idResena) DESC, r.producto.idProducto ASC")
  List<ValoracionStats> findMejorValoradosStats(Pageable pageable);

  // Promedio y cantidad públicos en una sola sentencia: ambos valores comparten
  // el mismo snapshot de la base de datos durante transiciones de moderación.
  @Query("SELECT new com.example.backend.dto.ValoracionPublicaStats(:idProducto, AVG(r.puntuacion), COUNT(r.idResena)) " +
    "FROM Resena r " +
    "WHERE r.producto.idProducto = :idProducto " +
    "AND r.estado = true " +
    "AND r.ocultaPorModeracion = false " +
    "AND r.estadoModeracion = com.example.backend.entity.EstadoModeracion.PUBLICADA " +
    "AND r.usuario.estado = true")
  com.example.backend.dto.ValoracionPublicaStats findStatsPublicasByProducto(
    @Param("idProducto") Long idProducto);

  // Control de límite por hora: cuenta también las reseñas pendientes.
  @Query("SELECT COUNT(r) FROM Resena r " +
    "WHERE r.usuario.idUsuario = :idUsuario " +
    "AND r.fechaCreacion >= :fechaInicio")
  long countNuevasResenasEnVentana(
    @Param("idUsuario") Long idUsuario,
    @Param("fechaInicio") LocalDateTime fechaInicio);
}
